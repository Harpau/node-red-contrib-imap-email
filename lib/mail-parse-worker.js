"use strict";

// Worker thread entry point. Parses one message at a time for
// lib/mail-parser-host.js, which enforces the time and memory limits by
// terminating this thread. Nothing here may be required from the Node-RED
// thread.

const { parentPort } = require("node:worker_threads");
const { PassThrough } = require("node:stream");
const { parseMailStream } = require("./mail-parse");

let current = null;

// Always copy into a buffer of the exact size that this message owns alone:
// a parsed Buffer can be a view into Node's shared pool, which must never be
// transferred, and a view would otherwise be cloned with its whole pool.
function ownedBytes(buffer, transfer) {
  const bytes = new Uint8Array(buffer.byteLength);
  bytes.set(buffer);
  transfer.push(bytes.buffer);
  return bytes;
}

function serializeMail(mail) {
  const transfer = [];
  const result = { ...mail };

  if (Array.isArray(mail.attachments)) {
    result.attachments = mail.attachments.map((attachment) => {
      const copy = { ...attachment };
      if (typeof copy.release === "function") {
        copy.release = null;
      }
      if (Buffer.isBuffer(copy.content)) {
        copy.content = ownedBytes(copy.content, transfer);
      }
      return copy;
    });
  }

  return { result, transfer };
}

function describeError(err) {
  return {
    message: String(err && err.message ? err.message : err),
    code: err && typeof err.code === "string" ? err.code : undefined
  };
}

function start(message) {
  const id = message.id;
  const options = message.options || {};
  const input = new PassThrough();

  if (current) {
    current.input.destroy();
  }
  current = { id, input };

  parseMailStream(input, { includeAttachments: !!options.includeAttachments })
    .then((mail) => {
      const { result, transfer } = serializeMail(mail);
      parentPort.postMessage({ type: "result", id, mail: result }, transfer);
    })
    .catch((err) => {
      parentPort.postMessage({ type: "error", id, error: describeError(err) });
    })
    .finally(() => {
      if (current && current.id === id) {
        current = null;
      }
    });
}

function onMessage(message) {
  if (!message || typeof message !== "object") {
    return;
  }

  if (message.type === "start") {
    start(message);
    return;
  }

  if (!current || current.id !== message.id) {
    return;
  }

  if (message.type === "chunk") {
    const data = message.data;
    current.input.write(Buffer.from(data.buffer, data.byteOffset, data.byteLength));
  } else if (message.type === "end") {
    current.input.end();
  }
}

// parentPort is null when this file is loaded outside a worker thread.
if (parentPort) {
  parentPort.on("message", onMessage);
  // The parser is loaded and messages queued during start-up are processed
  // from here on. The host starts the parse time limit only after this.
  parentPort.postMessage({ type: "ready" });
}
