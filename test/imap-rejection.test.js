"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { createObservedClient, runCommand, commandFailure } = require("../lib/imap-rejection");

function observed() {
  let logger;
  const client = createObservedClient((value) => { logger = value; return {}; });
  const refuse = (responseText, responseStatus = "NO") => logger.warn({
    err: Object.assign(new Error("Command failed"), { responseStatus, responseText, serverResponseCode: "LIMIT", response: "raw line" })
  });
  return { client, logger, refuse };
}

test("returns the first rejection of the running command, without other log data", async () => {
  const { client, logger, refuse } = observed();
  const { result, rejection } = await runCommand(client, async () => {
    logger.warn({ msg: "Dropped flags the mailbox does not accept" });
    logger.warn({ err: new Error("not a server answer") });
    refuse("bye", "BYE");
    refuse("first", "BAD");
    refuse("second");
    return false;
  });
  assert.equal(result, false);
  assert.deepEqual(rejection, { responseStatus: "BAD", responseText: "first", serverResponseCode: "LIMIT" });
});

test("ignores answers outside a command and forgets them afterwards", async () => {
  const { client, refuse } = observed();
  refuse("sign-in answer with account details");
  assert.equal((await runCommand(client, async () => false)).rejection, null);
  await assert.rejects(runCommand(client, async () => { refuse("of a command that throws"); throw new Error("lost"); }), /lost/);
  refuse("between two commands");
  assert.equal((await runCommand(client, async () => true)).rejection, null);
});

test("a client without an observer still runs its commands", async () => {
  assert.deepEqual(await runCommand({}, async () => "done"), { result: "done", rejection: null });
  assert.equal(commandFailure("ACK move failed for 7", null).message, "ACK move failed for 7");
});
