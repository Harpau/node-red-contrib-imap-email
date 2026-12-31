"use strict";

// The edit dialogs: which entries they reject, which they only comment on, and
// whether both match what the runtime does with the same settings.

const assert = require("node:assert/strict");
const test = require("node:test");
const { normalizeAckAction } = require("../lib/imap-ack-actions");
const {
  editorFiles,
  readFields,
  openDialog,
  loadEditorDefinitions,
  invalidProperties
} = require("./helpers/editor-definitions");

const nodeFiles = {
  "imap-email account": "../nodes/imap-email-account.js",
  "imap-email in": "../nodes/imap-email-in.js",
  "imap-email ack": "../nodes/imap-email-ack.js"
};

function editorNode(type, properties = {}) {
  const definition = loadEditorDefinitions(editorFiles[type])[type];
  const defaults = Object.entries(definition.defaults).map(([name, spec]) => [name, spec.value]);
  return { id: "node-1", type, ...Object.fromEntries(defaults), account: "account-1", host: "imap.example.test", ...properties };
}

function runtimeNode(type, config) {
  let Constructor;
  const account = {
    id: "account-1",
    host: "imap.example.test",
    getUsername: () => "user@example.test",
    createClient() { throw new Error("no connection expected"); },
    requestConnectionCheck: () => () => {}
  };
  require(nodeFiles[type])({
    nodes: {
      createNode(node) {
        Object.assign(node, { id: "node-1", on() {}, status() {}, error() {}, warn() {} });
      },
      getNode: () => account,
      registerType(name, constructor) { Constructor = constructor; }
    }
  });
  return new Constructor(config);
}

function numberFields(type) {
  return [...readFields(editorFiles[type])].filter(([, field]) => field.attrs.type === "number");
}

for (const type of Object.keys(editorFiles)) {
  test(`the ${type} dialog has one field for every setting`, () => {
    const definition = loadEditorDefinitions(editorFiles[type])[type];
    const settings = [...Object.keys(definition.defaults), ...Object.keys(definition.credentials || {})];
    assert.deepEqual([...readFields(editorFiles[type]).keys()].sort(), settings.sort());
  });

  test(`the ranges in the ${type} dialog are the ranges of the runtime`, () => {
    for (const [name, { attrs }] of numberFields(type)) {
      const used = (value) => runtimeNode(type, editorNode(type, { [name]: value }))[name];
      const min = Number(attrs["data-min"]);
      assert.ok(Number.isInteger(min), `${name} needs a data-min attribute`);
      assert.equal(used(min), min, `${name}: the minimum itself is allowed`);
      assert.equal(used(min - 1), min, `${name}: minimum`);

      if (attrs["data-max"] === undefined) {
        assert.equal(used(Number.MAX_SAFE_INTEGER), Number.MAX_SAFE_INTEGER, `${name}: the dialog states no maximum`);
      } else {
        const max = Number(attrs["data-max"]);
        assert.equal(used(max), max, `${name}: the maximum itself is allowed`);
        assert.equal(used(max + 1), max, `${name}: maximum`);
      }
    }
  });

  test(`the ${type} dialog comments on a number outside its range and leaves the node valid`, () => {
    for (const [name, { attrs }] of numberFields(type)) {
      const min = Number(attrs["data-min"]);
      const node = editorNode(type, { [name]: min - 1 });
      const dialog = openDialog(type, node);

      assert.match(dialog.hint(name), new RegExp(`^Allowed: ${min} (to|or more).* The node uses ${min}\\.$`));
      assert.deepEqual(dialog.errors(), {});
      assert.deepEqual(invalidProperties(dialog.definition, node), []);

      dialog.set(name, String(min));
      assert.equal(dialog.hint(name), "", `${name}: the hint goes away with an allowed number`);
      if (attrs["data-max"] !== undefined) {
        dialog.set(name, String(Number(attrs["data-max"]) + 1));
        assert.equal(dialog.hint(name), `Allowed: ${min} to ${attrs["data-max"]}. The node uses ${attrs["data-max"]}.`);
      }
      dialog.set(name, "");
      assert.equal(dialog.hint(name), "");
    }
  });

  test(`the ${type} dialog shows and keeps an environment variable in a number field`, () => {
    for (const [name, { attrs, details }] of numberFields(type)) {
      for (const reference of ["${IMAP_LIMIT}", "$(IMAP_LIMIT)"]) {
        const node = editorNode(type, { [name]: reference });
        const dialog = openDialog(type, node);

        assert.equal(dialog.entry(name), reference, `${name}: closing the dialog must not change the setting`);
        assert.equal(dialog.hint(name), "", `${name}: the dialog does not know the number`);
        assert.deepEqual(dialog.errors(), {});
        assert.deepEqual(invalidProperties(dialog.definition, node), []);
        if (details) {
          assert.equal(dialog.sectionIsOpen(name), false, `${name}: nothing to correct`);
        }

        dialog.set(name, String(Number(attrs["data-min"]) - 1));
        assert.match(dialog.hint(name), /^Allowed: /, `${name}: a number in place of the variable is checked again`);
      }
    }
  });

  test(`the ${type} dialog keeps number fields for numbers and blank settings`, () => {
    for (const [name, { attrs }] of numberFields(type)) {
      for (const value of [Number(attrs["data-min"]), "1500", "", "  ", undefined, null]) {
        const dialog = openDialog(type, editorNode(type, { [name]: value }));
        assert.equal(dialog.fields.get(name).attrs.type, "number", `${name}: ${value}`);
      }
    }
  });
}

test("a number field shows a stored value that the browser does not accept as a number", () => {
  const cases = [
    ["soon", { errors: ["flushMs"], hint: "" }],
    ["Infinity", { errors: [], hint: "" }],
    ["0x10", { errors: [], hint: "" }],
    ["0x0", { errors: [], hint: "Allowed: 1 to 60000. The node uses 1." }],
    [" 70000 ", { errors: [], hint: "Allowed: 1 to 60000. The node uses 60000." }]
  ];
  for (const [value, expected] of cases) {
    const node = editorNode("imap-email ack", { flushMs: value });
    const dialog = openDialog("imap-email ack", node);
    assert.equal(dialog.entry("flushMs"), value);
    assert.deepEqual(Object.keys(dialog.errors()), expected.errors, value);
    assert.equal(dialog.hint("flushMs"), expected.hint, value);

    const [, used] = expected.hint.match(/uses (\d+)/) || [];
    if (used) {
      assert.equal(runtimeNode("imap-email ack", node).flushMs, Number(used), `${value}: the hint names the number of the runtime`);
    }
  }
});

test("a closed section opens when one of its fields needs attention", () => {
  const cases = [
    ["imap-email in", "maxUidPerCommand"],
    ["imap-email ack", "flushMs"],
    ["imap-email account", "socketTimeout"]
  ];
  for (const [type, name] of cases) {
    assert.equal(openDialog(type, editorNode(type)).sectionIsOpen(name), false, `${type}: closed with defaults`);
    assert.equal(openDialog(type, editorNode(type, { [name]: 99999999 })).sectionIsOpen(name), true, `${type}: out of range`);
    for (const value of ["", undefined, "soon"]) {
      assert.equal(openDialog(type, editorNode(type, { [name]: value })).sectionIsOpen(name), true, `${type}: ${value}`);
    }
  }
});

test("a node saved by an earlier version does not open the limits for its missing settings", () => {
  const node = editorNode("imap-email in");
  delete node.parseTimeoutMs;
  delete node.parseMemoryMb;
  assert.equal(openDialog("imap-email in", node).sectionIsOpen("parseTimeoutMs"), false);
});

test("imap-email ack requires a target folder for move and copy only", () => {
  const definition = loadEditorDefinitions(editorFiles["imap-email ack"])["imap-email ack"];
  for (const actionMode of ["delete", "move", "copy", "flag", "message", undefined]) {
    for (const targetMailbox of ["", " ", undefined, "Archive", "${FOLDER}"]) {
      const needed = ["move", "copy"].includes(actionMode) && !String(targetMailbox || "").trim();
      const node = editorNode("imap-email ack", { actionMode, targetMailbox });
      assert.deepEqual(invalidProperties(definition, node), needed ? ["targetMailbox"] : [], `${actionMode} ${targetMailbox}`);
    }
  }
});

test("imap-email ack rejects exactly the flag settings that the runtime rejects", () => {
  const definition = loadEditorDefinitions(editorFiles["imap-email ack"])["imap-email ack"];
  const lists = [
    "", "$Processed", "\\Draft $Processed", "draft, Seen", "\\seen", "\\\\Seen", "\\Recent", "recent", "\\*", "*",
    "\\Custom", "a(b", "a]b", "a%b", 'a"b', "a\\b", "ümlaut", " , ", "$A,$B\n$C", "$todo", "$Todo"
  ];
  let rejected = 0;
  for (const actionMode of ["flag", "move", "delete"]) {
    for (const seenAction of ["ignore", "set", "clear"]) {
      for (const flagAdd of lists) {
        for (const flagRemove of lists) {
          const settings = { actionMode, seenAction, flagAdd, flagRemove, targetMailbox: "Archive" };
          const runtime = runtimeNode("imap-email ack", editorNode("imap-email ack", settings));
          const invalid = invalidProperties(definition, editorNode("imap-email ack", settings));
          assert.equal(invalid.length > 0, Boolean(runtime.configError), JSON.stringify({ settings, invalid }));
          rejected += invalid.length > 0 ? 1 : 0;
        }
      }
    }
  }
  assert.ok(rejected > 100);
  assert.throws(() => normalizeAckAction({ action: "flag", flagAdd: "$A", flagRemove: "$a" }), /Conflicting/);
});

test("the imap-email ack dialog checks what it shows, not what is stored", () => {
  const dialog = openDialog("imap-email ack", editorNode("imap-email ack"));
  assert.deepEqual(dialog.errors(), {});

  dialog.set("actionMode", "move");
  assert.deepEqual(dialog.errors(), { targetMailbox: "Target folder: required for move and copy" });
  assert.equal(dialog.visible.get(".form-row-target-mailbox"), true);

  dialog.set("targetMailbox", "Archive");
  dialog.set("seenAction", "set");
  dialog.set("flagRemove", "\\Seen");
  assert.deepEqual(dialog.errors(), { flagRemove: "Flags to clear: \\Seen is both set and cleared" });

  dialog.set("flagRemove", "a(b");
  assert.deepEqual(dialog.errors(), { flagRemove: "Flags to clear: a(b is not a valid flag" });

  dialog.set("actionMode", "delete");
  assert.deepEqual(dialog.errors(), {}, "delete ignores the target folder and the flags");
});

test("an open imap-email ack dialog does not affect the check of other nodes", () => {
  const edited = editorNode("imap-email ack");
  const dialog = openDialog("imap-email ack", edited);
  dialog.set("actionMode", "move");

  const other = editorNode("imap-email ack", { id: "node-2" });
  assert.deepEqual(invalidProperties(dialog.definition, other), []);
  assert.deepEqual(invalidProperties(dialog.definition, edited), ["targetMailbox"]);

  dialog.definition.oneditcancel.call(edited);
  assert.deepEqual(invalidProperties(dialog.definition, edited), [], "after closing, the stored values count again");
});
