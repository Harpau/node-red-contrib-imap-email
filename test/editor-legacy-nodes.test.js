"use strict";

// A flow keeps the node properties that the editor of the installed version
// wrote. After an upgrade those nodes lack every setting that was added later,
// and Node-RED does not fill in editor defaults for them. Such nodes must stay
// valid in the editor and run with the documented defaults.

const assert = require("node:assert/strict");
const test = require("node:test");

// The three package nodes of the example flow as version 1.1.1 shipped it.
const legacyNodes = require("./fixtures/nodes-saved-by-1.1.1.json");

const {
  editorFiles,
  createJquery,
  loadEditorDefinitions,
  invalidProperties
} = require("./helpers/editor-definitions");

function legacyNode(type) {
  const node = legacyNodes.find((candidate) => candidate.type === type);
  assert.ok(node, `fixture must contain a ${type} node`);
  return structuredClone(node);
}

test("the legacy fixture really lacks the settings that were added after 1.1.1", () => {
  const input = legacyNode("imap-email in");
  assert.equal(Object.hasOwn(input, "parseTimeoutMs"), false);
  assert.equal(Object.hasOwn(input, "parseMemoryMb"), false);
  assert.equal(Object.hasOwn(legacyNode("imap-email account"), "allowUnencrypted"), false);
});

for (const [type, file] of Object.entries(editorFiles)) {
  test(`a ${type} node saved by 1.1.1 is valid in the current editor`, () => {
    const definition = loadEditorDefinitions(file)[type];
    assert.ok(definition, `${file} must register ${type}`);

    assert.deepEqual(invalidProperties(definition, legacyNode(type)), []);
  });
}

test("settings added to imap-email in accept a missing or blank value but no other non-number", () => {
  const definition = loadEditorDefinitions(editorFiles["imap-email in"])["imap-email in"];

  for (const property of ["parseTimeoutMs", "parseMemoryMb"]) {
    for (const value of [undefined, null, ""]) {
      const node = { ...legacyNode("imap-email in"), [property]: value };
      assert.deepEqual(invalidProperties(definition, node), [], `${property} = ${JSON.stringify(value)} must be valid`);
    }
    for (const value of ["30000", 256, "${PARSE_LIMIT}"]) {
      const node = { ...legacyNode("imap-email in"), [property]: value };
      assert.deepEqual(invalidProperties(definition, node), [], `${property} = ${JSON.stringify(value)} must be valid`);
    }
    const node = { ...legacyNode("imap-email in"), [property]: "soon" };
    assert.deepEqual(invalidProperties(definition, node), [property]);
  }
});

test("the edit dialog of a legacy imap-email in node shows the defaults of the added settings", () => {
  const $ = createJquery();
  const definition = loadEditorDefinitions(editorFiles["imap-email in"], $)["imap-email in"];
  const node = { ...legacyNode("imap-email in"), _def: definition };

  definition.oneditprepare.call(node);

  assert.equal(String($.values.get("#node-input-parseTimeoutMs")), "30000");
  assert.equal(String($.values.get("#node-input-parseMemoryMb")), "256");
});

test("the edit dialog keeps stored values of the added settings", () => {
  const $ = createJquery();
  const definition = loadEditorDefinitions(editorFiles["imap-email in"], $)["imap-email in"];
  const node = { ...legacyNode("imap-email in"), parseTimeoutMs: "5000", parseMemoryMb: "512", _def: definition };

  definition.oneditprepare.call(node);

  assert.equal($.values.has("#node-input-parseTimeoutMs"), false, "a stored value must not be replaced");
  assert.equal($.values.has("#node-input-parseMemoryMb"), false, "a stored value must not be replaced");
});

function createRuntimeInputNode(config) {
  let Constructor;
  const account = {
    createClient() {},
    getUsername: () => "fixture-user",
    requestConnectionCheck: () => ({ cancel() {} })
  };
  const RED = {
    nodes: {
      createNode(node) {
        node.handlers = {};
        node.on = (event, handler) => { node.handlers[event] = handler; };
        node.status = () => {};
        node.error = () => {};
        node.warn = () => {};
        node.log = () => {};
        node.send = () => {};
        node.context = () => ({ get() {}, set() {} });
      },
      registerType(type, constructor) { Constructor = constructor; },
      getNode: () => account
    },
    util: { cloneMessage: (message) => message }
  };
  require("../nodes/imap-email-in.js")(RED, {
    createMailParserHost: () => ({ parse: async () => ({}), abort() {} })
  });
  return new Constructor(config);
}

test("a legacy imap-email in node runs with the documented defaults", (t) => {
  const node = createRuntimeInputNode(legacyNode("imap-email in"));
  t.after(() => node.handlers.close && node.handlers.close(() => {}));

  assert.equal(node.parseTimeoutMs, 30000);
  assert.equal(node.parseMemoryMb, 256);
  assert.equal(node.maxMessageBytes, 0, "a stored Max bytes of 0 stays unlimited");
});

test("blank settings of imap-email in mean the default, not the lowest allowed value", (t) => {
  const node = createRuntimeInputNode({
    ...legacyNode("imap-email in"),
    parseTimeoutMs: "",
    parseMemoryMb: "",
    maxMessageBytes: "",
    batchSize: " "
  });
  t.after(() => node.handlers.close && node.handlers.close(() => {}));

  assert.equal(node.parseTimeoutMs, 30000);
  assert.equal(node.parseMemoryMb, 256);
  assert.equal(node.maxMessageBytes, 50 * 1024 * 1024, "a blank Max bytes must not mean unlimited");
  assert.equal(node.batchSize, 50);
});
