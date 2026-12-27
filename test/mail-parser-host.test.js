"use strict";

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { EventEmitter, once } = require("node:events");
const path = require("node:path");
const { PassThrough, Readable } = require("node:stream");
const test = require("node:test");
const { Worker } = require("node:worker_threads");
const {
  TOO_LARGE_CODE,
  PARSE_TIMEOUT_CODE,
  PARSE_MEMORY_CODE,
  PARSE_FAILED_CODE,
  buildTooLargeError,
  isTooLargeError,
  createMailParserHost
} = require("../lib/mail-parser-host");

const WORKER_FILE = path.join(__dirname, "..", "lib", "mail-parse-worker.js");

const PLAIN = [
  "Subject: Plain fixture",
  "Message-ID: <plain@example.test>",
  "From: Sender <sender@example.test>",
  "To: receiver@example.test",
  "Date: Tue, 15 Sep 2026 10:00:00 +0000",
  "",
  "Body"
].join("\r\n");

const WITH_ATTACHMENT = [
  "Subject: Attachment fixture",
  "From: sender@example.test",
  "MIME-Version: 1.0",
  'Content-Type: multipart/mixed; boundary="fixture-boundary"',
  "",
  "--fixture-boundary",
  "Content-Type: text/plain; charset=utf-8",
  "",
  "Body",
  "--fixture-boundary",
  'Content-Type: application/octet-stream; name="data.bin"',
  'Content-Disposition: attachment; filename="data.bin"',
  "Content-Transfer-Encoding: base64",
  "",
  Buffer.from("attachment-body").toString("base64"),
  "--fixture-boundary--",
  ""
].join("\r\n");

// Synthetic regression inputs. Both are valid enough for the parser to accept
// and are the reason parsing runs outside the Node-RED thread.
const NEVER_ENDING = [
  "From: sender@example.test",
  "Subject: Never ending",
  "MIME-Version: 1.0",
  'Content-Type: multipart/mixed; boundary="b"',
  "",
  "--b",
  "Content-Type: message/rfc822",
  "Content-Disposition: inline",
  "",
  "--b--",
  ""
].join("\r\n");

function expensiveHtml(kilobytes) {
  const depth = 900;
  const open = "<blockquote>".repeat(depth);
  const close = "</blockquote>".repeat(depth);
  const fill = Math.max(0, kilobytes * 1024 - open.length - close.length);
  return [
    "From: sender@example.test",
    "Subject: Expensive",
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=utf-8",
    "",
    open + "a<br>".repeat(Math.floor(fill / 5)) + close,
    ""
  ].join("\r\n");
}

function sourceOf(raw) {
  return Readable.from([Buffer.from(raw)]);
}

function createHost(t, config) {
  const host = createMailParserHost(config);
  t.after(() => host.abort());
  return host;
}

// Reports the longest stretch for which this thread could not run a timer.
function watchEventLoop() {
  let longest = 0;
  let last = Date.now();
  const timer = setInterval(() => {
    const now = Date.now();
    longest = Math.max(longest, now - last - 10);
    last = now;
  }, 10);
  // A failing assertion must not leave a timer that keeps the test process alive.
  timer.unref();
  return () => {
    clearInterval(timer);
    return longest;
  };
}

test("parser host returns the fields the input node reads", async (t) => {
  const host = createHost(t);
  const mail = await host.parse(sourceOf(PLAIN));

  assert.equal(mail.subject, "Plain fixture");
  assert.equal(mail.messageId, "<plain@example.test>");
  assert.equal(mail.text, "Body");
  assert.equal(mail.from.text, '"Sender" <sender@example.test>');
  assert.equal(mail.to.text, "receiver@example.test");
  assert.ok(mail.date instanceof Date);
  assert.equal(mail.date.toISOString(), "2026-09-15T10:00:00.000Z");
  assert.ok(mail.headers instanceof Map);
  assert.equal(mail.headers.get("subject"), "Plain fixture");
  assert.equal(Object.hasOwn(mail, "attachments"), false);
  assert.equal(Object.hasOwn(mail, "raw"), false);
});

test("parser host returns attachments as Buffers only when requested", async (t) => {
  const host = createHost(t);

  const without = await host.parse(sourceOf(WITH_ATTACHMENT));
  assert.equal(Object.hasOwn(without, "attachments"), false);
  assert.equal(without.text, "Body");

  const mail = await host.parse(sourceOf(WITH_ATTACHMENT), { includeAttachments: true });
  assert.equal(mail.attachments.length, 1);
  const attachment = mail.attachments[0];
  assert.ok(Buffer.isBuffer(attachment.content));
  assert.equal(attachment.content.toString(), "attachment-body");
  assert.equal(attachment.filename, "data.bin");
  assert.equal(attachment.size, 15);
  assert.equal(attachment.release, null);
  assert.ok(attachment.headers instanceof Map);
});

test("parser host keeps the exact raw source only when requested", async (t) => {
  const host = createHost(t);
  const chunks = [Buffer.from(PLAIN.slice(0, 20)), Buffer.from(PLAIN.slice(20))];
  const mail = await host.parse(Readable.from(chunks), { emitRaw: true });

  assert.ok(Buffer.isBuffer(mail.raw));
  assert.equal(mail.raw.toString(), PLAIN);
  assert.equal(mail.subject, "Plain fixture");
});

test("parser host is not affected by a chunk that is a view into a larger buffer", async (t) => {
  const host = createHost(t);
  const padded = Buffer.concat([Buffer.alloc(4096, 0x58), Buffer.from(PLAIN), Buffer.alloc(4096, 0x58)]);
  const view = padded.subarray(4096, 4096 + Buffer.byteLength(PLAIN));
  const mail = await host.parse(Readable.from([view]), { emitRaw: true });

  assert.equal(mail.subject, "Plain fixture");
  assert.equal(mail.raw.toString(), PLAIN);
  assert.equal(padded.length, 8192 + Buffer.byteLength(PLAIN), "the caller's buffer must stay usable");
});

test("parser host aborts a stream that exceeds the byte limit", async (t) => {
  const host = createHost(t);
  const source = sourceOf(PLAIN.repeat(10));

  await assert.rejects(host.parse(source, { maxMessageBytes: 20 }), (err) => {
    assert.equal(err.code, TOO_LARGE_CODE);
    assert.equal(isTooLargeError(err), true);
    return true;
  });
  assert.equal(source.destroyed, true);
  assert.equal(isTooLargeError(buildTooLargeError(1)), true);
  assert.equal(isTooLargeError(new Error("other")), false);

  const next = await host.parse(sourceOf(PLAIN), { maxMessageBytes: 1024 });
  assert.equal(next.subject, "Plain fixture");
});

test("parser host passes a source error through unchanged", async (t) => {
  const host = createHost(t);
  const source = new PassThrough();
  const failure = Object.assign(new Error("Connection not available"), { code: "NoConnection" });
  const pending = host.parse(source);
  source.write("Subject: partial\r\n");
  setImmediate(() => source.destroy(failure));

  await assert.rejects(pending, (err) => err === failure);
});

test("parser host fails a source that closes before its end", async (t) => {
  const host = createHost(t);
  const source = new PassThrough();
  const pending = host.parse(source);
  source.write("Subject: partial\r\n");
  setImmediate(() => source.destroy());

  await assert.rejects(pending, { code: PARSE_FAILED_CODE });
});

test("parser host tracks the source stream only while it parses", async (t) => {
  const host = createHost(t);
  const tracked = new Set();
  const source = sourceOf(PLAIN);
  const pending = host.parse(source, {
    onStream: (stream) => tracked.add(stream),
    onDone: (stream) => tracked.delete(stream)
  });

  assert.equal(tracked.has(source), true);
  await pending;
  assert.equal(tracked.size, 0);
});

test("parser host abort rejects the running parse with the given error", async (t) => {
  const host = createHost(t);
  const source = new PassThrough();
  const pending = host.parse(source);
  const reason = Object.assign(new Error("closing"), { code: "IMAP_EMAIL_IN_CLOSE" });
  source.write("Subject: partial\r\n");
  host.abort(reason);

  await assert.rejects(pending, (err) => err === reason);
  assert.equal(source.destroyed, true);
  assert.doesNotThrow(() => host.abort());
});

// The two regression inputs depend on parser behaviour that an upstream release
// may fix. Either outcome is fine; what must hold is that the parse settles
// within its limit and never blocks this thread.
async function settle(host, raw) {
  const stopWatching = watchEventLoop();
  const started = Date.now();
  const outcome = await host.parse(sourceOf(raw)).then(() => "parsed", (err) => err.code);
  return { outcome, elapsed: Date.now() - started, blocked: stopWatching() };
}

test("a message whose parsing never ends cannot stall the parser host", async (t) => {
  // The limit also applies to the follow-up parse, which starts a new worker.
  const host = createHost(t, { timeoutMs: 2000 });
  const { outcome, elapsed, blocked } = await settle(host, NEVER_ENDING);

  assert.ok(["parsed", PARSE_TIMEOUT_CODE].includes(outcome), `unexpected outcome ${outcome}`);
  assert.ok(elapsed < 15000, `parse must settle near its limit (${elapsed} ms)`);
  assert.ok(blocked < 1000, `this thread must stay responsive (${blocked} ms blocked)`);

  const next = await host.parse(sourceOf(PLAIN));
  assert.equal(next.subject, "Plain fixture");
});

test("an expensive message cannot block the thread that owns the parser host", async (t) => {
  const host = createHost(t, { timeoutMs: 2000 });
  const { outcome, elapsed, blocked } = await settle(host, expensiveHtml(64));

  assert.ok(["parsed", PARSE_TIMEOUT_CODE, PARSE_MEMORY_CODE].includes(outcome), `unexpected outcome ${outcome}`);
  assert.ok(elapsed < 15000, `parse must settle near its limit (${elapsed} ms)`);
  assert.ok(blocked < 1000, `this thread must stay responsive (${blocked} ms blocked)`);

  const next = await host.parse(sourceOf(PLAIN));
  assert.equal(next.subject, "Plain fixture");
});

// Stands in for the parser thread. Like the real one it reports "ready" once
// it has started and works on queued messages only from then on. readyAfterMs
// delays that report; null means the worker never becomes ready.
function scriptedWorker(onEnd, { readyAfterMs = 0 } = {}) {
  const worker = new EventEmitter();
  let ready = false;
  let queuedEnd = null;
  let startTimer = null;
  const answer = (message) => {
    if (onEnd) {
      setImmediate(() => onEnd(worker, message));
    }
  };
  worker.terminated = 0;
  worker.postMessage = (message) => {
    if (message.type !== "end") {
      return;
    }
    if (ready) {
      answer(message);
    } else {
      queuedEnd = message;
    }
  };
  worker.terminate = () => {
    worker.terminated += 1;
    clearTimeout(startTimer);
    return Promise.resolve(0);
  };
  worker.unref = () => {};
  if (readyAfterMs !== null) {
    startTimer = setTimeout(() => {
      ready = true;
      worker.emit("message", { type: "ready" });
      if (queuedEnd) {
        answer(queuedEnd);
        queuedEnd = null;
      }
    }, readyAfterMs);
  }
  return worker;
}

test("parser host terminates a worker that never answers", async (t) => {
  const workers = [];
  const host = createHost(t, {
    timeoutMs: 100,
    createWorker: () => {
      const worker = scriptedWorker(null);
      workers.push(worker);
      return worker;
    }
  });
  const source = sourceOf(PLAIN);
  const started = Date.now();

  await assert.rejects(host.parse(source), (err) => {
    assert.equal(err.code, PARSE_TIMEOUT_CODE);
    assert.match(err.message, /time limit of 100 ms/);
    return true;
  });
  assert.ok(Date.now() - started >= 90);
  assert.equal(workers.length, 1);
  assert.equal(workers[0].terminated, 1);

  await assert.rejects(host.parse(sourceOf(PLAIN)), { code: PARSE_TIMEOUT_CODE });
  assert.equal(workers.length, 2, "a timed-out worker must be replaced");
});

test("parser host terminates a worker that is busy and keeps this thread responsive", async (t) => {
  const spinning = [
    "const { parentPort } = require('node:worker_threads');",
    "parentPort.on('message', (message) => { if (message.type === 'end') { for (;;) {} } });",
    "parentPort.postMessage({ type: 'ready' });"
  ].join("");
  const host = createHost(t, {
    timeoutMs: 300,
    createWorker: () => new Worker(spinning, { eval: true })
  });
  const stopWatching = watchEventLoop();

  await assert.rejects(host.parse(sourceOf(PLAIN)), { code: PARSE_TIMEOUT_CODE });
  const blocked = stopWatching();
  assert.ok(blocked < 1000, `this thread must stay responsive (${blocked} ms blocked)`);
});

test("parser host does not start the deadline before the download has ended", async (t) => {
  const host = createHost(t, {
    timeoutMs: 60,
    createWorker: () => scriptedWorker((worker, message) => {
      worker.emit("message", { type: "result", id: message.id, mail: { subject: "late" } });
    })
  });
  const source = new PassThrough();
  const pending = host.parse(source);

  source.write(PLAIN.slice(0, 30));
  await new Promise((resolve) => setTimeout(resolve, 250));
  source.end(PLAIN.slice(30));

  assert.equal((await pending).subject, "late");
});

test("parser host does not start the deadline before the worker is ready", async (t) => {
  const host = createHost(t, {
    timeoutMs: 60,
    createWorker: () => scriptedWorker((worker, message) => {
      worker.emit("message", { type: "result", id: message.id, mail: { subject: "slow start" } });
    }, { readyAfterMs: 250 })
  });
  const started = Date.now();

  // The download ends at once, the worker needs four times the parse limit to start.
  const mail = await host.parse(sourceOf(PLAIN));
  assert.equal(mail.subject, "slow start");
  assert.ok(Date.now() - started >= 240, "the parse must have waited for the worker");
});

test("parser host does not charge a slow start of the real parser worker to the message", async (t) => {
  // The real worker behind a start-up that takes longer than the parse limit.
  const slowStart = [
    "const end = Date.now() + 1200; while (Date.now() < end) {}",
    `require(${JSON.stringify(WORKER_FILE)});`
  ].join("");
  const host = createHost(t, {
    timeoutMs: 800,
    createWorker: ({ memoryMb }) => new Worker(slowStart, {
      eval: true,
      resourceLimits: { maxOldGenerationSizeMb: memoryMb }
    })
  });
  const started = Date.now();

  const mail = await host.parse(sourceOf(PLAIN));
  assert.equal(mail.subject, "Plain fixture");
  assert.ok(Date.now() - started >= 1100, "the worker must have started slowly");
});

test("the parser worker reports that it is ready before it answers", async (t) => {
  const worker = new Worker(WORKER_FILE);
  t.after(() => worker.terminate());

  const [first] = await once(worker, "message");
  assert.deepEqual(first, { type: "ready" });
});

test("parser host limits the start of a worker that never becomes ready", async (t) => {
  const workers = [];
  const host = createHost(t, {
    // A parse limit far below the start limit: it must not be the one that fires.
    timeoutMs: 20,
    startTimeoutMs: 150,
    createWorker: () => {
      const worker = workers.length === 0
        ? scriptedWorker(null, { readyAfterMs: null })
        : scriptedWorker((self, message) => {
          self.emit("message", { type: "result", id: message.id, mail: { subject: "replacement" } });
        });
      workers.push(worker);
      return worker;
    }
  });
  const source = sourceOf(PLAIN);
  const started = Date.now();

  await assert.rejects(host.parse(source), (err) => {
    assert.equal(err.code, PARSE_FAILED_CODE);
    assert.match(err.message, /did not start within 150 ms/);
    return true;
  });
  assert.ok(Date.now() - started >= 140);
  assert.equal(workers[0].terminated, 1);
  assert.equal(source.destroyed, true);

  const next = await host.parse(sourceOf(PLAIN));
  assert.equal(next.subject, "replacement");
  assert.equal(workers.length, 2, "a worker that did not start must be replaced");
});

test("parser host applies the start limit while the message is still downloading", async (t) => {
  const host = createHost(t, {
    startTimeoutMs: 100,
    createWorker: () => scriptedWorker(null, { readyAfterMs: null })
  });
  const source = new PassThrough();
  const pending = host.parse(source);
  source.write("Subject: partial\r\n");

  await assert.rejects(pending, (err) => {
    assert.equal(err.code, PARSE_FAILED_CODE);
    assert.match(err.message, /did not start within 100 ms/);
    return true;
  });
  assert.equal(source.destroyed, true);
});

test("parser host ends the start limit once the worker is ready", async (t) => {
  const workers = [];
  const host = createHost(t, {
    startTimeoutMs: 50,
    timeoutMs: 5000,
    createWorker: () => {
      // Ready at once, but each answer takes four times the start limit.
      const worker = scriptedWorker((self, message) => {
        setTimeout(() => {
          self.emit("message", { type: "result", id: message.id, mail: { subject: "slow answer" } });
        }, 200);
      });
      workers.push(worker);
      return worker;
    }
  });

  assert.equal((await host.parse(sourceOf(PLAIN))).subject, "slow answer");
  assert.equal((await host.parse(sourceOf(PLAIN))).subject, "slow answer");
  assert.equal(workers.length, 1, "the started worker is reused");
  assert.equal(workers[0].terminated, 0);
});

test("parser host reports a worker that exceeds its heap limit", async (t) => {
  // A real worker with a small heap that allocates without bound, in place of
  // the parser worker: this pins the Node.js mechanism the limit relies on.
  const greedy = "const keep = []; setInterval(() => { for (let i = 0; i < 200; i += 1) keep.push('x'.repeat(1024) + keep.length); }, 1);";
  const host = createHost(t, {
    memoryMb: 16,
    timeoutMs: 20000,
    createWorker: ({ memoryMb }) => new Worker(greedy, {
      eval: true,
      resourceLimits: { maxOldGenerationSizeMb: memoryMb }
    })
  });

  await assert.rejects(host.parse(sourceOf(PLAIN)), (err) => {
    assert.equal(err.code, PARSE_MEMORY_CODE);
    assert.match(err.message, /memory limit of 16 MB/);
    return true;
  });
});

test("parser host applies the configured heap limit to the parser worker", async (t) => {
  const seen = [];
  const host = createHost(t, {
    memoryMb: 128,
    createWorker: (options) => {
      seen.push(options);
      return new Worker(path.join(__dirname, "..", "lib", "mail-parse-worker.js"), {
        resourceLimits: { maxOldGenerationSizeMb: options.memoryMb }
      });
    }
  });

  await host.parse(sourceOf(PLAIN));
  await host.parse(sourceOf(PLAIN));
  assert.deepEqual(seen, [{ memoryMb: 128 }], "one worker serves consecutive messages");
});

test("parser host reports a worker that stops or fails unexpectedly", async (t) => {
  const exiting = createHost(t, { createWorker: () => scriptedWorker((worker) => worker.emit("exit", 1)) });
  await assert.rejects(exiting.parse(sourceOf(PLAIN)), (err) => {
    assert.equal(err.code, PARSE_FAILED_CODE);
    assert.match(err.message, /exit code 1/);
    return true;
  });

  const failing = createHost(t, {
    createWorker: () => scriptedWorker((worker) => worker.emit("error", new Error("worker broke")))
  });
  await assert.rejects(failing.parse(sourceOf(PLAIN)), (err) => {
    assert.equal(err.code, PARSE_FAILED_CODE);
    assert.match(err.message, /worker broke/);
    return true;
  });

  const unavailable = createHost(t, { createWorker: () => { throw new Error("no threads"); } });
  await assert.rejects(unavailable.parse(sourceOf(PLAIN)), { code: PARSE_FAILED_CODE });
});

test("parser host reports parser errors from the worker and recovers", async (t) => {
  let created = 0;
  const host = createHost(t, {
    createWorker: () => {
      created += 1;
      return scriptedWorker((worker, message) => worker.emit("message", {
        type: "error", id: message.id, error: { message: "bad structure", code: "FIXTURE_PARSE" }
      }));
    }
  });

  await assert.rejects(host.parse(sourceOf(PLAIN)), { message: "bad structure", code: "FIXTURE_PARSE" });
  await assert.rejects(host.parse(sourceOf(PLAIN)), { code: "FIXTURE_PARSE" });
  assert.equal(created, 2, "a failed parse must not reuse its worker");
});

test("parser host refuses a second parse while one is running", async (t) => {
  const host = createHost(t);
  const source = new PassThrough();
  const first = host.parse(source);

  await assert.rejects(host.parse(sourceOf(PLAIN)), { code: PARSE_FAILED_CODE });
  source.end(PLAIN);
  assert.equal((await first).subject, "Plain fixture");
});

test("the Node-RED thread does not load the mail parser", () => {
  const script = [
    "require(process.argv[1]);",
    "const loaded = Object.keys(require.cache).some((file) => /[\\\\/]node_modules[\\\\/]mailparser[\\\\/]/.test(file));",
    "process.stdout.write(String(loaded));"
  ].join("");
  const output = execFileSync(process.execPath, ["-e", script, path.join(__dirname, "..", "nodes", "imap-email-in.js")], {
    encoding: "utf8"
  });

  assert.equal(output, "false", "nodes/imap-email-in.js must not require mailparser outside the worker");
});
