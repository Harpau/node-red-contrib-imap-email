"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");

const registerAccount = require("../nodes/imap-email-account");
const { connectionErrorStatus } = require("../lib/imap-connection-check");
const { startImapServer } = require("./helpers/imap-server");

function createAccount(config = {}) {
  let Account;
  registerAccount({ nodes: {
    createNode(node) {
      node.on = () => {};
      node.warn = () => {};
    },
    registerType(type, constructor) { Account = constructor; }
  } });
  const account = new Account({
    host: "imap.example.test", connectionTimeout: 1500, greetingTimeout: 1500, socketTimeout: 1500, ...config
  });
  account.credentials = { username: "fixture-user", password: "fixture-password" };
  return account;
}

test("account requires STARTTLS without implicit TLS unless unencrypted connections are allowed", () => {
  const implicitTls = createAccount({ secure: true }).createClient();
  assert.equal(implicitTls.options.secure, true);
  assert.equal(Object.hasOwn(implicitTls.options, "doSTARTTLS"), false);

  // Implicit TLS never combines with the STARTTLS requirement, whatever else is stored.
  const implicitTlsAllowed = createAccount({ secure: true, allowUnencrypted: true }).createClient();
  assert.equal(Object.hasOwn(implicitTlsAllowed.options, "doSTARTTLS"), false);

  const upgraded = createAccount({ secure: false }).createClient();
  assert.equal(upgraded.options.secure, false);
  assert.equal(upgraded.options.doSTARTTLS, true);

  // A flow stored before the setting existed has no allowUnencrypted value.
  const stored = createAccount({ secure: "false" });
  assert.equal(stored.allowUnencrypted, false);
  assert.equal(stored.createClient().options.doSTARTTLS, true);

  const probe = createAccount({ secure: false }).createClient({ verifyOnly: true });
  assert.equal(probe.options.doSTARTTLS, true, "the startup check must apply the same transport policy");

  const optedOut = createAccount({ secure: false, allowUnencrypted: true }).createClient();
  assert.equal(optedOut.options.secure, false);
  assert.equal(Object.hasOwn(optedOut.options, "doSTARTTLS"), false);
});

test("account sends no credentials when the server offers no STARTTLS", async (t) => {
  // The loopback fixture speaks cleartext IMAP and does not advertise STARTTLS,
  // which is also what a client sees after an attacker removed the capability.
  const server = await startImapServer();
  t.after(() => server.close());

  const client = createAccount({ host: server.host, port: server.port, secure: false })
    .createClient({ onError() {} });
  t.after(() => client.close());

  await assert.rejects(client.connect(), (err) => {
    assert.equal(err.tlsFailed, true);
    assert.deepEqual(connectionErrorStatus(err), { fill: "red", shape: "ring", text: "TLS connection error" });
    return true;
  });

  assert.equal(server.connections, 1);
  assert.deepEqual(server.authAttempts, []);
  for (const command of server.commands) {
    assert.ok(!["LOGIN", "AUTHENTICATE"].includes(command.operation), `must not send ${command.operation}`);
  }
});

test("account connects unencrypted only after the explicit opt-in", async (t) => {
  const server = await startImapServer();
  t.after(() => server.close());

  const client = createAccount({ host: server.host, port: server.port, secure: false, allowUnencrypted: true })
    .createClient({ onError() {} });
  t.after(() => client.close());

  await client.connect();
  assert.equal(client.authenticated, true);
  assert.equal(server.authAttempts.length, 1);
  assert.equal(server.authAttempts[0].accepted, true);
  await client.logout();
});
