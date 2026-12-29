"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const { editorFiles, loadEditorDefinitions, invalidProperties } = require("./helpers/editor-definitions");
const { normalizeAckAction, normalizeAckActionFromMessage } = require("../lib/imap-ack-actions");

const examplesDir = path.resolve(__dirname, "..", "examples");
const exampleFiles = fs.readdirSync(examplesDir).filter((file) => file.endsWith(".json")).sort();
const packageTypes = Object.keys(editorFiles);
const legacyTypes = ["imap queue account", "imap queue in", "imap queue ack", "imap queue nack", "imap-queue-in"];

function readExample(file) {
  return JSON.parse(fs.readFileSync(path.join(examplesDir, file), "utf8"));
}

test("the examples folder holds the documented flows", () => {
  assert.deepEqual(exampleFiles, [
    "basic-at-least-once-flow.json",
    "delete-after-processing-flow.json",
    "dynamic-ack-action-flow.json",
    "move-with-error-folder-flow.json"
  ]);
});

for (const file of exampleFiles) {
  test(`${file} is importable and contains no credentials`, () => {
    const flow = readExample(file);
    const text = fs.readFileSync(path.join(examplesDir, file), "utf8");

    assert.equal(Array.isArray(flow), true);
    for (const type of packageTypes) {
      assert.equal(flow.some((node) => node.type === type), true, `${file} must contain a ${type} node`);
    }
    for (const type of legacyTypes) {
      assert.equal(flow.some((node) => node.type === type), false);
    }
    assert.equal(text.includes("imap queue"), false);
    assert.equal(text.includes("imap-queue"), false);
    assert.equal(flow.some((node) => Object.hasOwn(node, "credentials")), false);
    assert.equal(flow.some((node) => Object.hasOwn(node, "actionProperty")), false);

    const account = flow.filter((node) => node.type === "imap-email account");
    assert.equal(account.length, 1);
    assert.equal(account[0].name, "Example IMAP account");
    assert.equal(account[0].host, "imap.example.test");
    assert.equal(account[0].secure, true);
    assert.equal(account[0].tlsRejectUnauthorized, true);
  });

  test(`${file} is wired consistently`, () => {
    const flow = readExample(file);
    const ids = flow.map((node) => node.id);
    const tabs = flow.filter((node) => node.type === "tab");

    assert.equal(new Set(ids).size, ids.length, "node ids must be unique");
    assert.equal(tabs.length, 1);
    for (const node of flow) {
      assert.match(node.id, /^[0-9a-f]{16}$/);
      if (node.type !== "tab" && node.type !== "imap-email account") {
        assert.equal(node.z, tabs[0].id, `${node.name} must sit on the example tab`);
      }
      for (const target of (node.wires || []).flat()) {
        assert.equal(ids.includes(target), true, `${node.name} is wired to a missing node`);
      }
      if (node.account !== undefined) {
        assert.equal(flow.find((candidate) => candidate.id === node.account).type, "imap-email account");
      }
      if (Array.isArray(node.scope)) {
        assert.equal(node.scope.every((id) => ids.includes(id)), true, `${node.name} watches a missing node`);
      }
    }
    assert.equal(flow.find((node) => node.type === "imap-email in").wires.length, 3);
    for (const ack of flow.filter((node) => node.type === "imap-email ack")) {
      assert.equal(ack.wires.length, 3);
    }
  });

  test(`${file} does nothing until it is enabled and triggered`, () => {
    const flow = readExample(file);

    assert.equal(flow.filter((node) => node.type === "tab").every((tab) => tab.disabled === true), true);
    assert.equal(flow.find((node) => node.type === "tab").info.includes("disabled"), true);
    for (const inject of flow.filter((node) => node.type === "inject")) {
      assert.equal(inject.once, false);
      assert.equal(inject.repeat, "");
      assert.equal(inject.crontab, "");
    }
    for (const input of flow.filter((node) => node.type === "imap-email in")) {
      assert.equal(input.expungeDeletedFront, false);
      assert.equal(input.deletedSelection, "exclude");
    }
  });

  test(`${file} uses nodes as the current editor saves them`, () => {
    const flow = readExample(file);

    for (const [type, editorFile] of Object.entries(editorFiles)) {
      const definition = loadEditorDefinitions(editorFile)[type];
      for (const node of flow.filter((candidate) => candidate.type === type)) {
        assert.deepEqual(invalidProperties(definition, node), [], `${node.name} must be valid in the editor`);
        for (const property of Object.keys(definition.defaults)) {
          // Settings that an account saved before 1.1.2 does not have.
          if (type === "imap-email account" && property === "allowUnencrypted") {
            continue;
          }
          assert.equal(Object.hasOwn(node, property), true, `${node.name} must store ${property}`);
        }
      }
    }
  });

  test(`${file} configures valid ACK actions`, () => {
    const flow = readExample(file);

    for (const ack of flow.filter((node) => node.type === "imap-email ack")) {
      if (ack.actionMode === "message") {
        continue;
      }
      const plan = normalizeAckAction({
        action: ack.actionMode,
        targetMailbox: ack.targetMailbox,
        seenAction: ack.actionMode === "delete" ? undefined : ack.seenAction,
        answeredAction: ack.actionMode === "delete" ? undefined : ack.answeredAction,
        flaggedAction: ack.actionMode === "delete" ? undefined : ack.flaggedAction,
        flagAdd: ack.actionMode === "delete" ? undefined : ack.flagAdd,
        flagRemove: ack.actionMode === "delete" ? undefined : ack.flagRemove
      });
      assert.equal(plan.action, ack.actionMode);
    }
  });

  test(`${file} is written in English and never shows the ACK token`, () => {
    const flow = readExample(file);

    for (const node of flow) {
      for (const text of [node.name, node.label, node.info, node.func]) {
        if (typeof text === "string") {
          assert.equal(/[^\x00-\x7f]/.test(text), false, `${node.id} must use plain ASCII text`);
          assert.equal(/\b(Verarbeitung|Nachricht|duerfen|hier kommt)\b/i.test(text), false, `${node.id} must be English`);
        }
      }
      if (node.type === "debug") {
        assert.notEqual(node.targetType, "full", `${node.name} must not print the whole message`);
        assert.notEqual(node.complete, "true", `${node.name} must not print the whole message`);
        assert.equal(["error", "payload", "imapAck"].includes(node.complete), true, `${node.name} shows msg.${node.complete}`);
      }
    }
  });
}

test("the basic example is non-destructive", () => {
  const flow = readExample("basic-at-least-once-flow.json");
  const input = flow.find((node) => node.type === "imap-email in");
  const ack = flow.find((node) => node.type === "imap-email ack");

  assert.equal(input.seenSelection, "exclude");
  assert.equal(ack.actionMode, "flag");
  assert.equal(ack.seenAction, "set");
});

test("the delete example deletes only through the ACK node", () => {
  const flow = readExample("delete-after-processing-flow.json");
  const acks = flow.filter((node) => node.type === "imap-email ack");

  assert.equal(acks.length, 1);
  assert.equal(acks[0].actionMode, "delete");
  assert.match(flow.find((node) => node.type === "tab").info, /permanent/);
});

test("the error folder example routes failed messages with a token to the error folder", () => {
  const flow = readExample("move-with-error-folder-flow.json");
  const byName = (name) => flow.find((node) => node.name === name);
  const input = flow.find((node) => node.type === "imap-email in");
  const failed = byName("ACK move to Failed");
  const processed = byName("ACK move to Processed");
  const hasToken = byName("has ACK token?");
  const catchNode = flow.find((node) => node.type === "catch");
  const processing = flow.find((node) => node.type === "function");

  assert.equal(processed.actionMode, "move");
  assert.equal(processed.targetMailbox, "Processed");
  assert.equal(failed.actionMode, "move");
  assert.equal(failed.targetMailbox, "Failed");

  assert.deepEqual(input.wires[0], [processing.id]);
  assert.deepEqual(processing.wires, [[processed.id]]);
  assert.deepEqual(input.wires[1], [hasToken.id]);
  assert.equal(hasToken.property, "imap.ackToken");
  assert.deepEqual(hasToken.rules, [{ t: "nnull" }, { t: "else" }]);
  assert.deepEqual(hasToken.wires[0], [failed.id]);
  assert.equal(flow.find((node) => node.id === hasToken.wires[1][0]).type, "debug");
  assert.deepEqual(catchNode.scope, [processing.id]);
  assert.deepEqual(catchNode.wires, [[failed.id]]);
});

test("the dynamic example sets ACK actions the ACK node accepts", () => {
  const flow = readExample("dynamic-ack-action-flow.json");
  const decide = flow.find((node) => node.type === "function");
  const ack = flow.find((node) => node.type === "imap-email ack");
  const run = new Function("msg", "node", decide.func);

  assert.equal(ack.actionMode, "message");

  const invoice = run({ topic: "Invoice 2026-12", imap: {} }, {});
  assert.deepEqual(normalizeAckActionFromMessage(invoice), {
    action: "move",
    disposition: "move",
    targetMailbox: "Invoices",
    flags: { add: ["\\Seen"], remove: [] }
  });

  const other = run({ topic: "Hello", imap: {} }, {});
  assert.deepEqual(normalizeAckActionFromMessage(other), {
    action: "flag",
    disposition: "keep",
    targetMailbox: "",
    flags: { add: ["\\Seen"], remove: [] }
  });

  assert.equal(normalizeAckActionFromMessage(run({ imap: {} }, {})).action, "flag");
});
