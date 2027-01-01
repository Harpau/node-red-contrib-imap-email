"use strict";

// Runs the repository's synthetic IMAP peer as its own process, so that an
// unmodified Node-RED can connect to it over TCP. One listener is cleartext, the
// other uses TLS with a self-signed certificate. A loopback HTTP endpoint seeds
// mail, injects server refusals and shows the mailbox as the server sees it.
//
// Started by verify.js: node fixture.js <run directory>
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "../../../..");
const { startImapServer } = require(path.join(repoRoot, "test/helpers/imap-server.js"));

const runDir = process.argv[2];
if (!runDir) {
  console.error("usage: node fixture.js <run directory>");
  process.exit(2);
}

function buildSource({ subject, body = "Synthetic body.", bytes = 0, attachment }) {
  const head = [
    "From: Ada Example <ada@example.test>",
    "To: Receiver <receiver@example.test>",
    `Subject: ${subject}`,
    `Message-ID: <${Math.random().toString(36).slice(2)}@example.test>`,
    `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`,
    "MIME-Version: 1.0"
  ];
  const text = bytes > body.length ? body + `\r\n${"x".repeat(70)}`.repeat(Math.ceil((bytes - body.length) / 72)) : body;
  const lines = attachment
    ? [...head, 'Content-Type: multipart/mixed; boundary="b1"', "",
      "--b1", "Content-Type: text/plain; charset=utf-8", "", text,
      "--b1", `Content-Type: application/octet-stream; name="${attachment}"`,
      "Content-Transfer-Encoding: base64", `Content-Disposition: attachment; filename="${attachment}"`, "",
      Buffer.from(`content of ${attachment}`).toString("base64"), "--b1--", ""]
    : [...head, "Content-Type: text/plain; charset=utf-8", "", text, ""];
  return Buffer.from(lines.join("\r\n"));
}

function subjectOf(source) {
  return /^Subject: (.*?)\r?$/m.exec(source.toString("utf8", 0, 2000))?.[1] || "";
}

// The peer derives UIDNEXT from the highest UID that still exists. Counting here
// keeps a UID from being assigned twice after the newest message was deleted.
const lastUid = new Map();

function append(server, { mailbox = "INBOX", subject, count = 1, flags = [], ...rest }) {
  if (!subject) throw new Error("subject is required");
  if (!server.mailboxes.has(mailbox)) server.mailboxes.set(mailbox, []);
  const messages = server.mailboxes.get(mailbox);
  const uids = [];
  for (let index = 0; index < count; index += 1) {
    const uid = Math.max(lastUid.get(messages) || 0, ...messages.slice(-1).map((message) => message.uid)) + 1;
    lastUid.set(messages, uid);
    const numbered = count > 1 ? `${subject} ${index + 1}` : subject;
    messages.push({ uid, source: buildSource({ subject: numbered, ...rest }), flags: new Set(flags) });
    uids.push(uid);
  }
  return { mailbox, count: uids.length, firstUid: uids[0], lastUid: uids.at(-1) };
}

function view(server) {
  return Object.fromEntries([...server.mailboxes].map(([name, messages]) => [name, messages.map((message) => ({
    uid: message.uid, subject: subjectOf(message.source), flags: [...message.flags], bytes: message.source.length
  }))]));
}

(async () => {
  const servers = {
    plain: await startImapServer({ messages: [] }),
    tls: await startImapServer({ messages: [], tls: true })
  };
  const routes = {
    "GET /health": () => ({ ok: true, pid: process.pid, runDir, ports: { plain: servers.plain.port, tls: servers.tls.port } }),
    "GET /mailboxes": (server) => view(server),
    "GET /commands": (server) => ({
      connections: server.connections, open: server.activeSockets.size,
      logins: server.authAttempts, commands: server.commands
    }),
    "POST /append": (server, body) => append(server, body),
    "POST /fail": (server, { operation, status = "NO", text = "Synthetic refusal" }) => {
      if (!operation) throw new Error("operation is required, for example \"UID MOVE\"");
      server.options.failOperations[operation.toUpperCase()] = { status, text };
      return { failing: Object.keys(server.options.failOperations) };
    },
    "POST /heal": (server) => { server.options.failOperations = {}; return { failing: [] }; }
  };
  const control = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    const reply = (code, value) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(value)); };
    try {
      const route = routes[`${req.method} ${url.pathname}`];
      const server = servers[url.searchParams.get("server") || "plain"];
      if (!route || !server) return reply(404, { error: "unknown route or server" });
      let text = "";
      for await (const chunk of req) text += chunk;
      return reply(200, await route(server, text ? JSON.parse(text) : {}));
    } catch (error) {
      return reply(400, { error: error.message });
    }
  });
  control.listen(0, "127.0.0.1", () => {
    // Written last and renamed into place: its presence means "ready".
    const file = path.join(runDir, "fixture.json");
    fs.writeFileSync(`${file}.tmp`, JSON.stringify({
      controlPort: control.address().port, plainPort: servers.plain.port, tlsPort: servers.tls.port
    }));
    fs.renameSync(`${file}.tmp`, file);
  });
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
