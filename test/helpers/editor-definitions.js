"use strict";

// The editor side of the package nodes, loaded the way the Node-RED editor
// does: the script blocks of the node HTML files run against a minimal RED
// and jQuery, and the registered definitions are returned.

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..", "..");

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

module.exports = {
  editorFiles,
  createJquery,
  loadEditorDefinitions,
  invalidProperties
};
