"use strict";

// A flow keeps the node properties that the editor of the installed version
// wrote. After an upgrade those nodes lack every setting that was added later,
// and Node-RED does not fill in editor defaults for them. Such nodes must stay
// valid in the editor and run with the documented defaults.

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
// The three package nodes of the example flow as version 1.1.1 shipped it.
const legacyNodes = require("./fixtures/nodes-saved-by-1.1.1.json");

// RED.validators.number as the Node-RED 4.1 and 5.0 editors implement it.
function numberValidator(blankAllowed) {
  return function (v, opt) {
    if (blankAllowed && (v === "" || v === undefined)) {
      return true;
    }
    if (v !== "") {
      if (/^NaN$|^[+-]?[0-9]*\.?[0-9]*([eE][-+]?[0-9]+)?$|^[+-]?(0b|0B)[01]+$|^[+-]?(0o|0O)[0-7]+$|^[+-]?(0x|0X)[0-9a-fA-F]+$/.test(v)) {
        return true;
      }
      if (/^\${[^}]+}$/.test(v)) {
        return true;
      }
    }
    if (!isNaN(v)) {
      return true;
    }
    return opt ? "invalid number" : false;
  };
}

function createJquery() {
  const values = new Map();
  const $ = (selector) => ({
    on() { return this; },
    toggle() { return this; },
    prop() { return false; },
    val(value) {
      if (arguments.length === 0) {
        return values.get(selector);
      }
      values.set(selector, value);
      return this;
    }
  });
  $.values = values;
  return $;
}

function loadEditorDefinitions(file, $ = createJquery()) {
  const html = fs.readFileSync(path.join(root, "nodes", file), "utf8");
  const definitions = {};
  const RED = {
    _: (key) => key,
    nodes: { registerType(type, definition) { definitions[type] = definition; } },
    validators: {
      number: numberValidator,
      regex: (re) => (v) => re.test(v),
      typedInput: () => () => true
    }
  };
  const scripts = [...html.matchAll(/<script type="text\/javascript">([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length > 0, `${file} must contain its editor script`);
  for (const script of scripts) {
    vm.runInNewContext(script[1], { RED, $ });
  }
  return definitions;
}

// The rules of validateNodeProperty in the Node-RED editor: a required
// property must not be the empty string, and a validator sees the stored
// value as it is, which is undefined for a property the flow does not have.
function invalidProperties(definition, node) {
  const invalid = [];
  for (const [property, spec] of Object.entries(definition.defaults)) {
    const value = node[property];
    let valid = true;
    if (spec.required) {
      valid = value !== "";
    }
    if (valid && typeof spec.validate === "function") {
      if (spec.required === false && value === "") {
        continue;
      }
      const result = spec.validate.call(node, value, {});
      valid = typeof result !== "string" && !Array.isArray(result) && Boolean(result);
    }
    if (!valid) {
      invalid.push(property);
    }
  }
  return invalid;
}

const editorFiles = {
  "imap-email account": "imap-email-account.html",
  "imap-email in": "imap-email-in.html",
  "imap-email ack": "imap-email-ack.html"
};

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
