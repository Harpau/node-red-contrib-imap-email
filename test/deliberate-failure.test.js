"use strict";

// Deliberate failure for a throwaway pull request. Never merge this file.
// It fails on Node.js 24 only, so exactly one matrix job turns red and the
// aggregate job `Required checks` has to block the pull request.
const assert = require("node:assert/strict");
const test = require("node:test");

test("deliberate failure on Node.js 24 to verify the Required checks job", () => {
  const major = Number(process.versions.node.split(".")[0]);
  assert.notEqual(major, 24, "deliberate failure: this pull request must stay blocked");
});
