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

function readNodeHtml(file) {
  return fs.readFileSync(path.join(root, "nodes", file), "utf8");
}

// The fields of an edit dialog with their attributes, and the section that can
// be closed when they are in one.
function readFields(file) {
  const [, template] = readNodeHtml(file).match(/<script type="text\/html" data-template-name="[^"]+">([\s\S]*?)<\/script>/);
  const fields = new Map();
  let details = null;
  for (const [tag, name, attributes] of template.matchAll(/<(\/?[a-z0-9]+)([^>]*)>/g)) {
    if (name === "details") {
      details = { open: / open\b/.test(tag) };
    } else if (name === "/details") {
      details = null;
    } else if (name === "input" || name === "select") {
      const attrs = Object.fromEntries([...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map((match) => [match[1], match[2]]));
      fields.set(attrs.id.replace(/^node-(?:config-)?input-/, ""), { attrs, details, value: "", handlers: [], hint: null });
    }
  }
  return fields;
}

// The part of jQuery that the edit dialogs use. Without fields it only records
// the values that the dialog sets.
function createJquery(fields = new Map()) {
  const values = new Map();
  const visible = new Map();
  const byId = new Map([...fields.values()].map((field) => [`#${field.attrs.id}`, field]));

  const $ = (selector) => {
    const field = byId.get(selector) || (selector.startsWith("<") ? { attrs: {}, text: "", handlers: [] } : undefined);
    return {
      length: field ? 1 : 0,
      on(events, handler) {
        if (field) field.handlers.push(handler);
        return this;
      },
      toggle(shown) {
        if (field) field.visible = shown;
        else visible.set(selector, shown);
        return this;
      },
      prop() { return false; },
      is() { return Boolean(field && field.value); },
      attr(name) { return field && field.attrs[name]; },
      insertAfter(target) {
        target.field.hint = field;
        return this;
      },
      closest() {
        return { prop(name, value) { if (field.details) field.details[name] = value; } };
      },
      text(value) {
        field.text = value;
        return this;
      },
      val(value) {
        if (arguments.length === 0) {
          return field ? field.value : values.get(selector);
        }
        values.set(selector, value);
        if (field) field.value = String(value);
        return this;
      },
      field
    };
  };
  $.values = values;
  $.visible = visible;
  return $;
}

function loadEditorDefinitions(file, $ = createJquery()) {
  const html = readNodeHtml(file);
  const definitions = {};
  const RED = {
    _: (key) => key,
    nodes: {
      registerType(type, definition) { definitions[type] = definition; },
      getType(type) { return definitions[type] || loadEditorDefinitions(editorFiles[type], $)[type]; }
    },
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

// Opens the edit dialog of a node the way the editor does: it fills the fields
// from the stored properties, calls oneditprepare and validates what the fields
// contain, with the node still having its stored properties.
function openDialog(type, node) {
  const fields = readFields(editorFiles[type]);
  const $ = createJquery(fields);
  const definition = loadEditorDefinitions(editorFiles[type], $)[type];
  node._def = definition;

  for (const [name, field] of fields) {
    const value = node[name];
    // A browser drops text that is not a number from a number field.
    const dropped = field.attrs.type === "number" && Number.isNaN(Number(value));
    field.value = field.attrs.type === "checkbox" ? value : dropped ? "" : String(value ?? "");
  }
  definition.oneditprepare.call(node);

  return {
    definition,
    fields,
    visible: $.visible,
    set(name, value) {
      fields.get(name).value = value;
      fields.get(name).handlers.forEach((handler) => handler());
    },
    hint(name) {
      const { hint } = fields.get(name);
      return hint && hint.visible ? hint.text : "";
    },
    sectionIsOpen(name) {
      return fields.get(name).details.open;
    },
    errors() {
      const errors = {};
      for (const [name, spec] of Object.entries(definition.defaults)) {
        const result = spec.validate ? spec.validate.call(node, fields.get(name).value, {}) : true;
        if (result !== true) errors[name] = result;
      }
      return errors;
    }
  };
}

const editorFiles = {
  "imap-email account": "imap-email-account.html",
  "imap-email in": "imap-email-in.html",
  "imap-email ack": "imap-email-ack.html"
};

module.exports = {
  editorFiles,
  createJquery,
  readFields,
  openDialog,
  loadEditorDefinitions,
  invalidProperties
};
