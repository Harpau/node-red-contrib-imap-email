"use strict";

// Runs Mailparser in a worker thread on behalf of the Node-RED thread.
//
// Message content is untrusted. Parsing it in the Node-RED thread lets one
// message stall the node or block the whole runtime, so the parser gets its
// own thread with a deadline and a heap limit, and is terminated when either
// is exceeded. The deadline starts once the download has ended and the thread
// has reported that it is ready: transfer time depends on the network and
// thread start-up on the machine, neither on the message. Start-up has its
// own limit, so a thread that never becomes ready cannot stall a parse.

const path = require("node:path");
const { Worker } = require("node:worker_threads");

const WORKER_FILE = path.join(__dirname, "mail-parse-worker.js");
const TOO_LARGE_CODE = "IMAP_EMAIL_MESSAGE_TOO_LARGE";
const PARSE_TIMEOUT_CODE = "IMAP_EMAIL_PARSE_TIMEOUT";
const PARSE_MEMORY_CODE = "IMAP_EMAIL_PARSE_MEMORY";
const PARSE_FAILED_CODE = "IMAP_EMAIL_PARSE_FAILED";
const DEFAULT_PARSE_TIMEOUT_MS = 30000;
const DEFAULT_PARSE_MEMORY_MB = 256;
const DEFAULT_START_TIMEOUT_MS = 30000;
const DEFAULT_IDLE_MS = 30000;

function codedError(message, code) {
  const err = new Error(message);
  err.code = code;
  return err;
}

function buildTooLargeError(limit) {
  return codedError(`IMAP message exceeds maxMessageBytes (${limit})`, TOO_LARGE_CODE);
}

function isTooLargeError(err) {
  return !!(err && err.code === TOO_LARGE_CODE);
}

function positiveNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function spawnWorker({ memoryMb }) {
  return new Worker(WORKER_FILE, {
    resourceLimits: { maxOldGenerationSizeMb: memoryMb }
  });
}

function destroyQuietly(stream, err) {
  try {
    if (stream && typeof stream.destroy === "function" && !stream.destroyed) {
      stream.destroy(err);
    }
  } catch (ignored) {
    // ignore
  }
}

function reviveMail(mail) {
  if (mail && Array.isArray(mail.attachments)) {
    for (const attachment of mail.attachments) {
      const content = attachment && attachment.content;
      if (content instanceof Uint8Array && !Buffer.isBuffer(content)) {
        attachment.content = Buffer.from(content.buffer, content.byteOffset, content.byteLength);
      }
    }
  }
  return mail;
}

function createMailParserHost(config = {}) {
  const timeoutMs = positiveNumber(config.timeoutMs, DEFAULT_PARSE_TIMEOUT_MS);
  const memoryMb = positiveNumber(config.memoryMb, DEFAULT_PARSE_MEMORY_MB);
  const startTimeoutMs = positiveNumber(config.startTimeoutMs, DEFAULT_START_TIMEOUT_MS);
  const idleMs = positiveNumber(config.idleMs, DEFAULT_IDLE_MS);
  const spawn = typeof config.createWorker === "function" ? config.createWorker : spawnWorker;
  let worker = null;
  // Both describe the current worker: whether it has reported in, and the
  // timer that bounds its start-up until then.
  let workerReady = false;
  let startTimer = null;
  let job = null;
  let idleTimer = null;
  let sequence = 0;

  function clearIdle() {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
  }

  function clearStart() {
    if (startTimer) {
      clearTimeout(startTimer);
      startTimer = null;
    }
  }

  function forgetWorker() {
    worker = null;
    workerReady = false;
    clearIdle();
    clearStart();
  }

  function disposeWorker() {
    const stale = worker;
    forgetWorker();
    if (!stale) {
      return;
    }
    // The listeners stay attached: a terminating worker can still emit
    // 'error', which must not become an uncaught exception.
    try {
      Promise.resolve(stale.terminate()).catch(() => {});
    } catch (ignored) {
      // ignore
    }
  }

  function armIdle() {
    clearIdle();
    idleTimer = setTimeout(disposeWorker, idleMs);
    if (typeof idleTimer.unref === "function") {
      idleTimer.unref();
    }
  }

  function workerError(err) {
    if (err && err.code === "ERR_WORKER_OUT_OF_MEMORY") {
      return codedError(`Mail parsing exceeded the memory limit of ${memoryMb} MB`, PARSE_MEMORY_CODE);
    }
    return codedError(`Mail parser failed: ${err && err.message ? err.message : err}`, PARSE_FAILED_CODE);
  }

  function ensureWorker() {
    if (worker) {
      return worker;
    }

    const created = spawn({ memoryMb });
    created.on("message", (message) => {
      // The worker posts "ready" once it has loaded. Any message proves that
      // it runs, so a result that overtakes "ready" counts as well.
      if (worker === created && !workerReady) {
        workerReady = true;
        clearStart();
        if (job && job.worker === created) {
          job.onReady();
        }
      }
      if (job && job.worker === created) {
        job.onMessage(message);
      }
    });
    created.on("error", (err) => {
      if (worker === created) {
        forgetWorker();
      }
      if (job && job.worker === created) {
        job.fail(workerError(err));
      }
    });
    created.on("exit", (code) => {
      if (worker === created) {
        forgetWorker();
      }
      if (job && job.worker === created) {
        job.fail(codedError(`Mail parser stopped unexpectedly (exit code ${code})`, PARSE_FAILED_CODE));
      }
    });
    // An idle parser must not keep the process alive.
    if (typeof created.unref === "function") {
      created.unref();
    }

    worker = created;
    workerReady = false;
    // Start-up is not charged to the message, so it needs its own limit: a
    // thread that never reports in would otherwise leave the parse pending.
    startTimer = setTimeout(() => {
      startTimer = null;
      if (worker !== created || workerReady) {
        return;
      }
      const err = codedError(`Mail parser thread did not start within ${startTimeoutMs} ms`, PARSE_FAILED_CODE);
      if (job && job.worker === created) {
        job.fail(err);
      } else {
        disposeWorker();
      }
    }, startTimeoutMs);
    return created;
  }

  function parse(source, options = {}) {
    return new Promise((resolve, reject) => {
      if (job) {
        reject(codedError("Mail parser is already parsing a message", PARSE_FAILED_CODE));
        return;
      }

      const id = ++sequence;
      const limit = Math.max(0, Number(options.maxMessageBytes) || 0);
      const collectRaw = !!options.emitRaw;
      const track = typeof options.onStream === "function" ? options.onStream : null;
      const untrack = typeof options.onDone === "function" ? options.onDone : null;
      const rawChunks = [];
      let bytes = 0;
      let ended = false;
      let settled = false;
      let deadline = null;
      let current = null;

      function release() {
        if (deadline) {
          clearTimeout(deadline);
          deadline = null;
        }
        // The 'error' listener stays: destroying the source below, or a late
        // failure of an already finished stream, must not go unhandled.
        source.removeListener("data", onData);
        source.removeListener("end", onEnd);
        source.removeListener("close", onClose);
        if (untrack) {
          untrack(source);
        }
        if (job === current) {
          job = null;
        }
      }

      function succeed(mail) {
        if (settled) {
          return;
        }
        settled = true;
        release();
        armIdle();
        resolve(mail);
      }

      function fail(err) {
        if (settled) {
          return;
        }
        settled = true;
        release();
        // The worker may be stuck in this message or hold a partial one.
        disposeWorker();
        destroyQuietly(source, err);
        reject(err);
      }

      function post(message, transfer) {
        try {
          current.worker.postMessage(message, transfer);
        } catch (err) {
          fail(workerError(err));
        }
      }

      function onData(chunk) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        bytes += buffer.length;

        if (limit > 0 && bytes > limit) {
          fail(buildTooLargeError(limit));
          return;
        }

        if (collectRaw) {
          rawChunks.push(buffer);
        }

        // Transfer an exact copy: the chunk can be a view into a larger buffer
        // that the IMAP client still owns.
        const copy = new Uint8Array(buffer.length);
        copy.set(buffer);
        post({ type: "chunk", id, data: copy }, [copy.buffer]);
      }

      // The time limit covers parsing only. It starts when the whole message
      // has been handed over and the thread is ready to work on it, whichever
      // comes last.
      function armDeadline() {
        if (settled || deadline || !ended || !workerReady) {
          return;
        }
        deadline = setTimeout(() => {
          fail(codedError(`Mail parsing exceeded the time limit of ${timeoutMs} ms`, PARSE_TIMEOUT_CODE));
        }, timeoutMs);
      }

      function onEnd() {
        if (settled || ended) {
          return;
        }
        ended = true;
        post({ type: "end", id });
        armDeadline();
      }

      function onClose() {
        if (!ended) {
          fail(codedError("IMAP message stream closed before the message was complete", PARSE_FAILED_CODE));
        }
      }

      function onError(err) {
        fail(err || codedError("IMAP message stream failed", PARSE_FAILED_CODE));
      }

      function onMessage(message) {
        if (!message || message.id !== id) {
          return;
        }
        if (message.type === "result") {
          const mail = reviveMail(message.mail || {});
          if (collectRaw) {
            mail.raw = Buffer.concat(rawChunks, bytes);
          }
          succeed(mail);
        } else if (message.type === "error") {
          const reported = message.error || {};
          fail(codedError(reported.message || "Mail parsing failed", reported.code || PARSE_FAILED_CODE));
        }
      }

      let created;
      try {
        created = ensureWorker();
      } catch (err) {
        reject(workerError(err));
        return;
      }

      current = { id, worker: created, onMessage, onReady: armDeadline, fail };
      job = current;
      clearIdle();
      if (track) {
        track(source);
      }

      source.on("error", onError);
      if (source.destroyed && !source.readableEnded) {
        fail(codedError("IMAP message stream is not readable", PARSE_FAILED_CODE));
        return;
      }

      post({ type: "start", id, options: { includeAttachments: !!options.includeAttachments } });
      if (settled) {
        return;
      }

      if (source.readableEnded) {
        onEnd();
        return;
      }

      source.once("end", onEnd);
      source.once("close", onClose);
      source.on("data", onData);
    });
  }

  // Fails the running parse with err and stops the worker. Used when the
  // owning node closes.
  function abort(err) {
    if (job) {
      job.fail(err || codedError("Mail parsing was aborted", PARSE_FAILED_CODE));
    } else {
      disposeWorker();
    }
  }

  return { parse, abort };
}

module.exports = {
  TOO_LARGE_CODE,
  PARSE_TIMEOUT_CODE,
  PARSE_MEMORY_CODE,
  PARSE_FAILED_CODE,
  DEFAULT_PARSE_TIMEOUT_MS,
  DEFAULT_PARSE_MEMORY_MB,
  DEFAULT_START_TIMEOUT_MS,
  buildTooLargeError,
  isTooLargeError,
  createMailParserHost
};
