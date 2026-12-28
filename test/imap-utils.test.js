"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { parseBoolean, parseNumber, parseInteger, headersToObject, ensureMailbox } = require("../lib/imap-utils");

test("parseBoolean trims and normalizes string values", () => {
  assert.equal(parseBoolean(" false ", true), false);
  assert.equal(parseBoolean(" OFF ", true), false);
  assert.equal(parseBoolean(" ", true), true);
});

test("parseBoolean keeps existing boolean and known string behavior", () => {
  assert.equal(parseBoolean(true, false), true);
  assert.equal(parseBoolean(false, true), false);
  assert.equal(parseBoolean("false", true), false);
  assert.equal(parseBoolean("0", true), false);
  assert.equal(parseBoolean("no", true), false);
  assert.equal(parseBoolean("nein", true), false);
  assert.equal(parseBoolean("off", true), false);
  assert.equal(parseBoolean("yes", false), true);
  assert.equal(parseBoolean("", true), true);
  assert.equal(parseBoolean(null, true), true);
  assert.equal(parseBoolean(undefined, true), true);
});

test("headersToObject returns a null-prototype object with normal headers", () => {
  const headers = headersToObject(new Map([
    ["subject", "Hello"],
    ["message-id", "<message-1@example.test>"]
  ]));

  assert.equal(Object.getPrototypeOf(headers), null);
  assert.equal(headers.subject, "Hello");
  assert.equal(headers["message-id"], "<message-1@example.test>");
  assert.deepEqual(Object.keys(headers), ["subject", "message-id"]);
});

test("headersToObject neutralizes prototype pollution header names", () => {
  const headers = headersToObject([
    ["__proto__", { polluted: true }],
    ["constructor", "evil-constructor"],
    ["Prototype", "evil-prototype"],
    ["x-imap-email-header-__proto__", "existing"]
  ]);

  assert.equal(Object.getPrototypeOf(headers), null);
  assert.equal(headers.__proto__, undefined);
  assert.equal(headers.constructor, undefined);
  assert.equal(headers.prototype, undefined);
  assert.equal({}.polluted, undefined);
  assert.deepEqual(headers["x-imap-email-header-__proto__"], { polluted: true });
  assert.equal(headers["x-imap-email-header-constructor"], "evil-constructor");
  assert.equal(headers["x-imap-email-header-Prototype"], "evil-prototype");
  assert.equal(headers["x-imap-email-header-__proto__-2"], "existing");
});

test("parseNumber uses the fallback for a missing or blank value", () => {
  for (const value of [undefined, null, "", " ", "\t"]) {
    assert.equal(parseNumber(value, 30000, 1000, 600000), 30000, `value ${JSON.stringify(value)}`);
  }
  assert.equal(parseNumber("soon", 30000, 1000, 600000), 30000);
  assert.equal(parseInteger("", 256, 64, 4096), 256);
});

test("parseNumber keeps explicit numbers, including zero, within the limits", () => {
  assert.equal(parseNumber("0", 52428800, 0, Number.MAX_SAFE_INTEGER), 0);
  assert.equal(parseNumber(0, 52428800, 0, Number.MAX_SAFE_INTEGER), 0);
  assert.equal(parseNumber(" 5000 ", 30000, 1000, 600000), 5000);
  assert.equal(parseNumber("10", 30000, 1000, 600000), 1000);
  assert.equal(parseNumber("9999999", 30000, 1000, 600000), 600000);
  assert.equal(parseInteger("12.7", 50, 1, 5000), 12);
});

function clientRejectingCreate(error) {
  const calls = [];
  return {
    calls,
    async mailboxCreate(path) {
      calls.push(path);
      throw error;
    }
  };
}

test("ensureMailbox accepts a target folder the server reports as existing", async () => {
  // The shape ImapFlow gives a CREATE the server rejected without the
  // ALREADYEXISTS response code: the reason is only in responseText.
  const viaServerText = clientRejectingCreate(Object.assign(new Error("Command failed"), {
    responseStatus: "NO",
    responseText: "Mailbox already exists"
  }));
  await ensureMailbox(viaServerText, "Archive");
  assert.deepEqual(viaServerText.calls, ["Archive"]);

  const viaMessage = clientRejectingCreate(new Error("Mailbox exists"));
  await ensureMailbox(viaMessage, "Archive");
  assert.deepEqual(viaMessage.calls, ["Archive"]);
});

test("ensureMailbox still fails when the folder cannot be created", async () => {
  const denied = Object.assign(new Error("Command failed"), {
    responseStatus: "NO",
    responseText: "[NOPERM] Permission denied"
  });
  await assert.rejects(ensureMailbox(clientRejectingCreate(denied), "Archive"), (err) => err === denied);
  await assert.rejects(
    ensureMailbox(clientRejectingCreate(Object.assign(new Error("Command failed"), { responseText: { text: "exists" } })), "Archive"),
    /Command failed/
  );

  const untouched = clientRejectingCreate(new Error("unused"));
  await ensureMailbox(untouched, "");
  assert.deepEqual(untouched.calls, []);
});
