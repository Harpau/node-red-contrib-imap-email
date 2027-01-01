"use strict";

// The flow every recipe starts from. One fetch node feeds five ACK nodes; the
// subject of a mail selects the ACK node, so one trigger exercises all actions.
// A mail whose subject matches no route is never acknowledged.
//
// The "record" nodes append each message to messages.jsonl in the run directory.
// They use only core Node-RED nodes and sit on wires beside the package's nodes.
const ACCOUNT_ID = "verify-account";

function baselineFlow({ host, port, messagesFile }) {
  const z = "verify-tab";
  const node = (id, type, name, x, y, rest) => ({ id, z, type, name, x, y, wires: [], ...rest });
  const debug = (id, name, x, y, complete) => node(id, "debug", name, x, y, {
    active: true, tosidebar: true, console: false, tostatus: false, complete, targetType: "msg",
    statusVal: "", statusType: "auto"
  });
  const record = (kind, x, y) => node(`verify-record-${kind}`, "function", `record ${kind}`, x, y, {
    func: `return { payload: JSON.stringify({ at: new Date().toISOString(), kind: ${JSON.stringify(kind)}, msg }) };`,
    outputs: 1, timeout: 0, noerr: 0, initialize: "", finalize: "", libs: [], wires: [["verify-file"]]
  });
  const ack = (action, y, rest) => node(`verify-ack-${action}`, "imap-email ack", `ACK ${action}`, 660, y, {
    account: ACCOUNT_ID, actionMode: action, targetMailbox: "", seenAction: "ignore", answeredAction: "ignore",
    flaggedAction: "ignore", flagAdd: "", flagRemove: "", batchSize: "100", flushMs: "200", maxUidPerCommand: "500",
    maxBatchesPerFlush: "20", diagnostics: "stats",
    wires: [["verify-debug-ack-ok", "verify-record-ack-ok"], ["verify-debug-ack-error", "verify-record-ack-error"], ["verify-record-ack-stats"]],
    ...rest
  });

  return [
    { id: z, type: "tab", label: "Verify", disabled: false, info: "" },
    {
      id: ACCOUNT_ID, type: "imap-email account", name: "Fixture account", host, port: String(port),
      secure: false, allowUnencrypted: true, tlsRejectUnauthorized: true,
      connectionTimeout: "5000", greetingTimeout: "5000", socketTimeout: "10000",
      credentials: { username: "fixture-user", password: "fixture-password", accessToken: "" }
    },
    node("verify-inject", "inject", "fetch now", 120, 60, {
      props: [{ p: "payload" }], repeat: "", crontab: "", once: false, onceDelay: 0.1, topic: "", payload: "",
      payloadType: "date", wires: [["verify-in"]]
    }),
    node("verify-in", "imap-email in", "INBOX in", 120, 140, {
      account: ACCOUNT_ID, mailbox: "INBOX", batchSize: "50", frontWindowSize: "500", maxInflight: "500",
      retryAfterMs: "1800000", scanTimeLimitMs: "10000", maxUidPerCommand: "500", deletedSelection: "exclude",
      seenSelection: "exclude", answeredSelection: "ignore", flaggedSelection: "ignore", expungeDeletedFront: false,
      expungeDeletedFrontLimit: "200", maxMessageBytes: "100000", downloadChunkSize: "65536", parseTimeoutMs: "30000",
      parseMemoryMb: "256", includeAttachments: true, emitRaw: false, diagnostics: "stats",
      wires: [
        ["verify-route", "verify-debug-mail", "verify-record-mail"],
        ["verify-debug-error", "verify-record-error"],
        ["verify-debug-stats", "verify-record-stats"]
      ]
    }),
    node("verify-route", "switch", "route by subject", 400, 60, {
      property: "topic", propertyType: "msg", checkall: "false", repair: false, outputs: 5,
      rules: ["flag", "move", "copy", "delete", "dynamic"].map((v) => ({ t: "cont", v: `${v} me`, vt: "str" })),
      wires: [["verify-ack-flag"], ["verify-ack-move"], ["verify-ack-copy"], ["verify-ack-delete"], ["verify-decide"]]
    }),
    node("verify-decide", "change", "decide action", 400, 300, {
      rules: [{
        t: "set", p: "imap.ackAction", pt: "msg", tot: "json",
        to: JSON.stringify({ action: "move", targetMailbox: "Dynamic", flags: { seen: "set", add: ["$Processed"] } })
      }],
      action: "", property: "", from: "", to: "", reg: false, wires: [["verify-ack-message"]]
    }),
    ack("flag", 60, { seenAction: "set" }),
    ack("move", 120, { targetMailbox: "Processed" }),
    ack("copy", 180, { targetMailbox: "Copies", seenAction: "set" }),
    ack("delete", 240),
    ack("message", 300),
    debug("verify-debug-mail", "mail", 390, 120, "email"),
    debug("verify-debug-error", "fetch errors", 410, 160, "error"),
    debug("verify-debug-stats", "fetch stats", 410, 200, "payload"),
    debug("verify-debug-ack-ok", "ack ok", 900, 80, "imapAck"),
    debug("verify-debug-ack-error", "ack error", 900, 140, "imapAck"),
    record("mail", 390, 360),
    record("error", 390, 400),
    record("stats", 390, 440),
    record("ack-ok", 900, 220),
    record("ack-error", 900, 260),
    record("ack-stats", 900, 300),
    node("verify-file", "file", "messages.jsonl", 900, 400, {
      filename: messagesFile, filenameType: "str", appendNewline: true, createDir: false, overwriteFile: "false", encoding: "none"
    })
  ];
}

module.exports = { baselineFlow, ACCOUNT_ID };
