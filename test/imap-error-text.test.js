"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const {
  describeImapError,
  imapStatusText,
  imapErrorDetails,
  toDescribedError,
  formatImapError
} = require("../lib/imap-connection");
const diagnostics = require("../lib/diagnostics");
const { buildImapAckError } = require("../lib/imap-ack-actions");

// The shape ImapFlow gives a command the server rejected.
function commandError(properties = {}) {
  return Object.assign(new Error("Command failed"), {
    responseStatus: "NO",
    responseText: "Mailbox doesn't exist: Archive",
    ...properties
  });
}

test("a rejected command is described with the server's answer", () => {
  assert.equal(describeImapError(commandError()), "Command failed: NO Mailbox doesn't exist: Archive");
  assert.equal(
    describeImapError(commandError({ responseStatus: "BAD", responseText: "Invalid mailbox name" })),
    "Command failed: BAD Invalid mailbox name"
  );
});

test("errors without server text keep their message", () => {
  assert.equal(describeImapError(new Error("invalid fetch query")), "invalid fetch query");
  assert.equal(describeImapError(commandError({ responseText: "" })), "Command failed");
  assert.equal(describeImapError(commandError({ responseText: "   " })), "Command failed");
  assert.equal(describeImapError(commandError({ responseText: { text: "object" } })), "Command failed");
  assert.equal(describeImapError(null), "Unknown IMAP client error");
  assert.equal(describeImapError("plain text"), "plain text");
});

test("an unknown response status is not repeated", () => {
  assert.equal(
    describeImapError(commandError({ responseStatus: "WHATEVER\r\nX" })),
    "Command failed: Mailbox doesn't exist: Archive"
  );
});

test("server text stays on one line and is bounded", () => {
  const multiline = describeImapError(commandError({ responseText: "first\r\nsecond\tthird\u0000\u001b[31m end" }));
  assert.equal(multiline, "Command failed: NO first second third [31m end");
  assert.equal(/[\u0000-\u001f\u007f-\u009f]/.test(multiline), false);

  const long = describeImapError(commandError({ responseText: "x".repeat(5000) }));
  assert.equal(long, `Command failed: NO ${"x".repeat(200)}...`);

  const status = imapStatusText(commandError({ responseText: "y".repeat(5000) }));
  assert.equal(status, `Command failed: NO ${"y".repeat(80)}...`);
});

test("an authentication failure stays a fixed category without server text", () => {
  const err = commandError({
    authenticationFailed: true,
    serverResponseCode: "AUTHENTICATIONFAILED",
    responseText: "Invalid credentials for secret-user at private-host"
  });

  assert.equal(describeImapError(err), "Authentication failed (AUTHENTICATIONFAILED)");
  assert.equal(imapStatusText(err), "Authentication failed (AUTHENTICATIONFAILED)");
  assert.deepEqual(imapErrorDetails(err), {
    responseStatus: "NO",
    serverResponseCode: "AUTHENTICATIONFAILED",
    authenticationFailed: true
  });

  const withoutCode = commandError({ authenticationFailed: true, serverResponseCode: "not a code\r\n" });
  assert.equal(describeImapError(withoutCode), "Authentication failed");
  assert.equal(imapErrorDetails(withoutCode).serverResponseCode, undefined);
});

test("error details carry the server's answer as separate fields", () => {
  assert.deepEqual(imapErrorDetails(commandError({ serverResponseCode: "NONEXISTENT" })), {
    responseStatus: "NO",
    serverResponseCode: "NONEXISTENT",
    responseText: "Mailbox doesn't exist: Archive"
  });
  assert.deepEqual(imapErrorDetails(new Error("plain")), {});
  assert.deepEqual(imapErrorDetails(null), {});
});

test("an error for node.error keeps its identity unless there is something to add", () => {
  const plain = new Error("invalid fetch query");
  assert.equal(toDescribedError(plain), plain);
  assert.equal(toDescribedError("text"), "text");

  const err = commandError({ code: "MissingTag" });
  const described = toDescribedError(err);
  assert.notEqual(described, err);
  assert.equal(described instanceof Error, true);
  assert.equal(described.message, "Command failed: NO Mailbox doesn't exist: Archive");
  assert.equal(described.code, "MissingTag");
  assert.equal(described.stack, err.stack);
  assert.equal(described.cause, err);
  assert.equal(err.message, "Command failed");
});

test("warnings append the error code to the described message", () => {
  assert.equal(
    formatImapError(commandError({ code: "MissingTag" })),
    "Command failed: NO Mailbox doesn't exist: Archive (MissingTag)"
  );
  assert.equal(formatImapError(Object.assign(new Error("read ECONNRESET"), { code: "ECONNRESET" })), "read ECONNRESET (ECONNRESET)");
  assert.equal(formatImapError(null), "Unknown IMAP client error");
});

test("error objects on output 2 describe the failure and expose the server's answer", () => {
  const object = diagnostics.errorToObject(commandError({ code: "MissingTag", serverResponseCode: "NONEXISTENT" }));

  assert.equal(object.message, "Command failed: NO Mailbox doesn't exist: Archive");
  assert.equal(object.code, "MissingTag");
  assert.equal(object.responseStatus, "NO");
  assert.equal(object.responseText, "Mailbox doesn't exist: Archive");
  assert.equal(object.serverResponseCode, "NONEXISTENT");
  assert.equal(typeof object.stack, "string");

  const plain = diagnostics.errorToObject(new Error("plain failure"));
  assert.deepEqual(Object.keys(plain), ["message", "code", "stack"]);
  assert.equal(plain.message, "plain failure");
  assert.equal(diagnostics.errorToObject("text").message, "text");
});

test("ACK error results describe the failure", () => {
  const result = buildImapAckError({
    token: { uid: 7, uidValidity: "uidv-1", mailbox: "INBOX" },
    plan: { action: "move", disposition: "move", targetMailbox: "Archive", flags: { add: [], remove: [] } },
    range: "7",
    error: commandError({ responseText: "[OVERQUOTA] Quota exceeded" })
  });

  assert.equal(result.ok, false);
  assert.equal(result.error, "Command failed: NO [OVERQUOTA] Quota exceeded");
  assert.equal(buildImapAckError({ error: new Error("delete failed") }).error, "delete failed");
  assert.equal(buildImapAckError({ error: "text" }).error, "text");
});
