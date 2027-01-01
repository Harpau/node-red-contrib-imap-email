"use strict";

// ImapFlow returns false when the server rejects STORE, COPY, MOVE or EXPUNGE.
// It hands the server's answer only to the logger of the client. This logger
// takes that one thing, and only while a command observed by runCommand() is
// running: no protocol traffic, nothing from sign-in, and nothing is kept.
const REJECTED_STATUSES = new Set(["NO", "BAD"]);
const observers = new WeakMap();

// create(logger) must return the client that was created with this logger.
function createObservedClient(create) {
  const observer = { running: false, rejection: null };
  const client = create({
    warn(entry) {
      const err = entry && entry.err;
      if (observer.running && !observer.rejection && err && REJECTED_STATUSES.has(err.responseStatus)) {
        const { responseStatus, responseText, serverResponseCode } = err;
        observer.rejection = { responseStatus, responseText, serverResponseCode };
      }
    },
    // ImapFlow writes these two levels to the console when they are missing. It
    // needs no other level, and does not serialize traffic for a missing one.
    error() {},
    fatal() {}
  });
  observers.set(client, observer);
  return client;
}

// Runs one command of a client that the caller uses exclusively. Returns its
// result and the first rejection, or null when the server rejected nothing.
async function runCommand(client, command) {
  const observer = observers.get(client);
  if (!observer) {
    return { result: await command(), rejection: null };
  }

  observer.running = true;
  try {
    const result = await command();
    return { result, rejection: observer.rejection };
  } finally {
    observer.running = false;
    observer.rejection = null;
  }
}

// The properties are the ones of an ImapFlow command error, so the message is
// described, cleaned and bounded in the same place (describeImapError).
function commandFailure(message, rejection) {
  return Object.assign(new Error(message), rejection);
}

module.exports = { createObservedClient, runCommand, commandFailure };
