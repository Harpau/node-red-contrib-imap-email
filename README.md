# @compeso/node-red-contrib-imap-email

[![npm version](https://img.shields.io/npm/v/@compeso/node-red-contrib-imap-email.svg)](https://www.npmjs.com/package/@compeso/node-red-contrib-imap-email)
[![license](https://img.shields.io/npm/l/@compeso/node-red-contrib-imap-email.svg)](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/LICENSE)

Node-RED nodes that turn an IMAP mailbox into a reliable source of work for a
flow. A mail stays in the mailbox until your flow confirms that it was
processed, so a crash, a restart or a failed step never loses a message.

## Features

- **No lost mail:** at-least-once delivery. A message is only deleted, moved,
  copied or flagged when your flow sends it to the ACK node.
- **Made for large mailboxes:** every trigger reads a bounded window. The node
  never searches or loads the whole mailbox.
- **You decide what happens afterwards:** `delete`, `move`, `copy`, `flag`, or
  an action chosen per message.
- **Safe with hostile mail:** message content is parsed in a separate worker
  thread with size, time and memory limits. A message that breaks a limit goes
  to an error output with everything needed to move it aside.
- **Encrypted by default:** TLS or mandatory STARTTLS. An unencrypted
  connection needs an explicit option.
- **Readable diagnostics:** connection check on start, node status, error
  messages that include the server's answer, and optional stats on a third
  output.

## Requirements

- Node.js `>=22.0.0`
- Node-RED `>=4.0.0`

Node-RED 5.x can require a stricter Node.js patch level than this package
declares. Check the Node-RED runtime requirement when upgrading Node-RED itself.

## Installation

In the Node-RED editor: menu, **Manage palette**, tab **Install**, search for
`@compeso/node-red-contrib-imap-email` and press **install**.

Or from the npm registry:

```bash
cd ~/.node-red
npm install @compeso/node-red-contrib-imap-email
```

Restart Node-RED after an installation from the command line.

## Quick Start

1. In the editor choose menu, **Import**, **Examples**,
   `@compeso/node-red-contrib-imap-email`, and import
   **basic-at-least-once-flow**.
2. Open the `imap email account` config node and enter host, username and
   password.
3. Enable the imported tab, deploy, and press the button of the Inject node.

The example reads unseen mail from `INBOX` and marks each processed message as
seen. Nothing is deleted. Every example tab is disabled when imported and its
Inject node does not run on its own.

The shape of every flow is the same:

```text
Inject / scheduler / HTTP trigger
  -> imap email in
      -> your processing
          -> imap email ack
```

`imap email in` never polls by itself. Give the Inject node a repeat interval,
for example 60 seconds, to fetch regularly. Only wire a message to
`imap email ack` after all processing that must succeed has actually succeeded.

### Examples

| Example | What it shows |
| --- | --- |
| [basic-at-least-once-flow](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/examples/basic-at-least-once-flow.json) | Read unseen mail and mark it as seen. Safe starting point. |
| [delete-after-processing-flow](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/examples/delete-after-processing-flow.json) | Delete each message once it was processed. |
| [move-with-error-folder-flow](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/examples/move-with-error-folder-flow.json) | Move processed mail to one folder and failed mail to another, including mail that could not be parsed. |
| [dynamic-ack-action-flow](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/examples/dynamic-ack-action-flow.json) | Let a Function node decide per message what the ACK node does. |

## Nodes

```text
Flow type           Palette label        Purpose
imap-email account  imap email account   shared IMAP account configuration
imap-email in       imap email in        externally triggered bounded cursor-window fetch
imap-email ack      imap email ack       batched acknowledgement and UID actions
```

The palette labels use spaces; the types stored in a flow use the
`imap-email ...` prefix. Every setting is described in the help sidebar of the
editor.

### imap email account

Host, port, TLS, certificate verification and the credentials. Username,
password and access token are stored as Node-RED credentials, not in the flow.
See [Connection Security](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/README.md#connection-security)
for TLS, STARTTLS and the `Unencrypted` option.

### imap email in

Each input message starts one bounded fetch cycle.

```text
Mailbox          mailbox to read, usually INBOX
Batch size       maximum messages emitted per trigger
Max inflight     maximum emitted but not-yet-ACKed messages tracked in memory
Retry after ms   time after which an un-ACKed message may be emitted again
Attachments      include attachments in msg.email.attachments
Raw source       include the complete message in msg.raw
Diagnostics      off | stats | debug
```

The section `Limits` of the edit dialog is closed at first. Its defaults suit
most mailboxes:

```text
Front window     maximum messages inspected per bounded window
Scan time ms     initial cursor-window soft time budget; 0 means exactly one cursor window
UIDs/command     maximum UID count per IMAP command chunk
Max bytes        maximum RFC822 bytes per message, default 50 MB, 0 means unlimited
Chunk bytes      streamed IMAP download chunk size
Parse time ms    time limit for parsing one message, default 30000
Parse memory MB  heap limit of the parser thread, default 256
```

A number outside its allowed range is replaced by the nearest allowed number;
the dialog shows which one is used.

Every number setting of the three nodes can also contain an environment
variable, for example `${BATCH_SIZE}`, from an imported flow or an edited flow
file. The dialog shows and keeps it. Node-RED inserts the value when the node
starts; the allowed range then applies without a hint in the dialog. If the
variable is not set or not a number, the default is used.

Selection settings:

```text
Deleted   Any | Only with flag | Only without flag
Seen      Any | Only with flag | Only without flag
Answered  Any | Only with flag | Only without flag
Flagged   Any | Only with flag | Only without flag
```

The defaults are `Deleted = Only without flag` and all other flags set to
`Any`. Nested mailboxes use the hierarchy delimiter of the server, usually `/`
or `.`, for example `Archive/2026` or `INBOX.Archive`.

`Expunge window` permanently removes messages that another mail program has
already marked as deleted. It is a destructive setting; switch it off unless
you want that.

### imap email ack

Completes a message. Several differently configured ACK nodes can be used in
one flow.

```text
delete       delete the mail by UID and complete it; requires IMAP UIDPLUS
move         optionally update flags, move the mail and complete it; requires native IMAP MOVE
copy         copy the mail to a target folder, then optionally update source flags
flag         set or clear flags, keep the mail and complete it
set by msg.imap.ackAction
             read action, target folder and flags from the message
```

The ack node can set or clear `\Seen`, `\Answered`, `\Flagged`, other IMAP
system flags such as `\Draft`, and custom keywords such as `$Processed` in
`flag`, `move` and `copy` mode. With `move`, flags are updated on the source
message before it is moved. With `copy`, the message is copied first and the
configured ACK flag changes are then applied only to the source message. They
are not applied to the target copy, though the IMAP server may copy flags that
already existed on the source message. Use `delete` to delete mail; setting
`\Deleted` as a raw flag is an advanced flag operation and does not replace the
delete action.

The target folder of `move` and `copy` is created if it does not exist, so a
misspelled name creates a new folder. The editor marks an ACK node as invalid
when `move` or `copy` has no target folder, or when a flag is not valid or both
set and cleared. Such a node does not process messages.

## Message Reference

### imap email in, output 1: a mail

```text
msg.topic                    subject
msg.payload                  text body
msg.email.topic              subject
msg.email.text               text body
msg.email.html               HTML body, absent when the mail has none
msg.email.from / to / cc / bcc
                             address headers as display text, "" when missing
msg.email.addresses          the same headers and Reply-To as lists, see below
msg.email.messageId          Message-ID header or ""
msg.email.date               Date header, or the server's arrival time
msg.email.header             all headers as an object
msg.email.attachments        only with Attachments: filename, contentType, size, content (Buffer)
msg.raw                      only with Raw source: complete RFC822 message (Buffer)
msg.imap.mailbox             mailbox
msg.imap.uid                 IMAP UID
msg.imap.uidValidity         IMAP UIDVALIDITY
msg.imap.internalDate        arrival time recorded by the server
msg.imap.size                RFC822 size in bytes
msg.imap.flags               for example ["\\Seen", "\\Flagged"]
msg.imap.flagState           { deleted: false, seen: true, answered: false, flagged: true }
msg.imap.ackToken            opaque token for imap email ack; pass it on unchanged
msg.imap.delivery            { mode: "at-least-once", duplicatePossible: true,
                               redelivered: false, attempt: 1 }
```

`msg.email.addresses` always has the lists `from`, `to`, `cc`, `bcc` and
`replyTo`; a list is empty when the header is missing:

```js
msg.email.addresses = {
  from: [{ name: "Ada Example", address: "ada@example.test" }],
  to: [
    { name: "", address: "bob@example.test" },
    { name: "Carol", address: "carol@example.test", group: "Team" }
  ],
  cc: [],
  bcc: [],
  replyTo: []
};
```

`name` is `""` when the header has none, and `address` is `""` when an entry has
no usable address. Members of an address group carry its name in `group`. The
sender chooses all of these values: a `from` address is not proof of who sent
the mail.

`msg.email.header` is a JSON-serializable object without an `Object` prototype.
Use `Object.hasOwn(msg.email.header, key)` instead of
`msg.email.header.hasOwnProperty(key)` when checking header presence. Headers
with prototype-sensitive names such as `__proto__`, `constructor` or
`prototype` are preserved under neutralized names.

Everything in `msg.payload`, `msg.topic`, `msg.email` and `msg.raw` comes from
the sender and is untrusted. Do not show `msg.email.html` in a dashboard or web
page without sanitizing it, do not use attachment file names as file paths, and
do not trust address or header values for decisions that matter.

### imap email in, output 2: an error

```text
msg.error.message            what failed
msg.error.code               stable code when there is one
msg.error.responseStatus     NO, BAD or BYE when the server rejected a command
msg.error.responseText       the server's text, one line, at most 200 characters
msg.error.serverResponseCode response code such as AUTHENTICATIONFAILED, when reported
msg.error.stack              stack trace
msg.imap                     see below
```

A command the server rejected is described with the server's answer, for
example `Command failed: NO Mailbox doesn't exist`. A rejected login is reported
as `Authentication failed` without server text.

There are two kinds of errors:

- **One message failed.** `msg.imap` has the same fields as on output 1,
  including `msg.imap.ackToken`. Wire these messages to an `imap email ack`
  node, for example one that moves them to an error folder. Without an ACK the
  message is delivered again after `Retry after ms`. The codes are
  `IMAP_EMAIL_MESSAGE_TOO_LARGE`, `IMAP_EMAIL_PARSE_TIMEOUT`,
  `IMAP_EMAIL_PARSE_MEMORY`, `IMAP_EMAIL_PARSE_FAILED` and
  `IMAP_EMAIL_MISSING_SOURCE`.
- **The fetch cycle failed,** for example because the connection or the login
  failed. `msg.imap` only has `mailbox` and `queueKey` and there is no token.
  The next trigger tries again.

The example `move-with-error-folder-flow` shows how to separate the two.

### imap email in, output 3: stats

With `Diagnostics` set to `stats` or `debug`, `msg.payload` reports one fetch
cycle: counters, the scan phase and timings. `phase` is the current operating
phase (`cursor-window` or `new-uid-priority`). `windowPhasesRead` contains the
ordered unique window types read during the trigger (`cursor`, `new-uid`,
`backlog`); the last entry is the last window type read.

### imap email ack

Output 1 passes the message on with `msg.imapAck.ok = true`, output 2 with
`msg.imapAck.ok = false`, and output 3 emits batch stats.

Successful completions add `msg.imapAck` with fields such as `action`,
`disposition`, `mailbox`, `targetMailbox`, `uid`, `uidValidity`, `flags`,
`range` and `completed`. Failed completions carry the reason in
`msg.imapAck.error`, including the server's answer when the server rejected a
command, for example `ACK move failed for 7: NO Quota exceeded` for UID 7, and
may include `msg.imapAck.partial = true` when a state-changing
IMAP step already succeeded before a later step failed. For `delete`, this
includes failure after confirmed setting of `\Deleted`, even when final removal
could not be confirmed. Retaining inflight cannot restore removed messages;
remaining `\Deleted` messages are excluded by the default input filter. For
`copy`, a successful copy followed by a failed source flag update is partial;
because Inflight is kept for retry, a retry may create another copy in the
target mailbox.

For dynamic decisions, configure `imap email ack` to
`set by msg.imap.ackAction` and set `msg.imap.ackAction`:

```js
msg.imap.ackAction = {
  action: "move",               // delete, move, copy, flag
  targetMailbox: "Archive/Processed",
  flags: {
    seen: "set",                // ignore, set, clear
    answered: "ignore",
    flagged: "clear",
    add: ["$Processed"],
    remove: ["\\Draft"]
  }
};
```

## Delivery Semantics

The package provides at-least-once delivery.

```text
ACK action succeeded = successfully processed and ACKed
ACK action failed    = not successfully ACKed
Duplicate delivery   = possible
Exactly once         = not guaranteed
```

The inflight registry is volatile process memory. If Node-RED restarts after a message was emitted but before it was ACKed, the message remains in the mailbox and may be emitted again.

A message that was not ACKed within `Retry after ms` is emitted again with a new
token. `msg.imap.delivery` tells the two apart: `redelivered` is `true` and
`attempt` counts the deliveries of the message, starting at 1. Use it, for
example, to move a message to an error folder after the third attempt:

```js
if (msg.imap.delivery.attempt > 3) {
  return [null, msg];   // second output: imap email ack with an error folder
}
return [msg, null];
```

The count includes deliveries on output 2 and deliveries whose ACK failed. A
successful ACK ends it. `redelivered: false` is no proof of a first delivery:
the count is kept in memory only, so it starts over when Node-RED restarts, and
it is dropped for a message that does not come back within 7 days.
`duplicatePossible` therefore stays `true`.

Completion guards for successfully ACKed inflight generations are also kept
only in process memory and are bounded by a per-queue TTL and hard cap. After
that bounded best-effort window, an extremely old fetch generation may be
eligible for re-marking again. This keeps memory use bounded and preserves the
package's at-least-once model; it is not an exactly-once guarantee.

A reported IMAP action failure is not acknowledged as success. In that case
output 2 receives the original message with
`msg.imapAck.ok = false`, and the inflight entry remains available for a later
retry.

To avoid unsafe IMAP fallback behavior, `delete` requires server support for
`UIDPLUS` and `move` requires native `MOVE`. Without those capabilities the ACK
action fails closed on output 2. `copy` keeps the source message, copies it to
the target mailbox first, and then applies any configured flag changes to the
source message only.

Since version **1.1.0**, ACK `delete` and input `Expunge window`
explicitly confirm setting `\Deleted`, require a successful delete result and
then search only the UIDs in the same bounded chunk to confirm that none remain.
Only a successful search with an empty UID result confirms removal.
The connection, selected mailbox path and UIDVALIDITY must stay valid throughout.
This guards against a historical ImapFlow false-success case; see the
[DELETE history and fix](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/docs/KNOWN_ISSUES.md).
It adds no mailbox-wide scan. The safeguard adds two commands per deletion
chunk: a checked STORE and a UID-constrained SEARCH without message content.
Existing `UIDs/command` limits still apply; the query uses neither `ALL` nor a
wildcard UID range.

A rejected initial flag update stops before EXPUNGE. Once that update succeeds,
any later failure is partial: flags or deletions may already have taken effect,
and no rollback is attempted. ACK retains inflight for the affected messages and
stops later chunks in that group. Input cleanup aborts the current fetch cycle
on a partial result or connection failure; it does not count unconfirmed UIDs
as expunged or remove them from the registry. Earlier confirmed chunks remain
applied. A later input trigger can attempt cleanup again.

ACK tokens are opaque signed bearer capabilities scoped to the configured IMAP
account and to the current in-memory inflight generation. Pass
`msg.imap.ackToken` from `imap-email in` to `imap-email ack` unchanged. Do not
build, edit, log or expose tokens externally. If a token is missing required
fields, is unsigned, has been modified, has already completed, or no longer
matches the current inflight generation, the ACK node rejects it on output 2
without creating an IMAP client. The internal `queueKey` value is not a stable
public API.

## Large Mailboxes

`imap-email in` is designed for mailboxes that may contain many messages. It
does not run an unbounded mailbox-wide search. Instead, each trigger reads one
or more bounded windows and emits at most the configured batch size. Each
window is streamed and discarded before another window is read; only selected
candidate UIDs up to the remaining batch/inflight capacity are kept in memory.

The selection filters are applied only inside bounded windows. A
selective filter may emit fewer messages than `Batch size`; it never causes a
full-mailbox scan to fill the batch. When the cursor reaches the end of the
mailbox, it wraps back to the first sequence number. The cursor is volatile and
resets when Node-RED restarts or when IMAP UIDVALIDITY changes.

The node always uses an adaptive scan strategy. After restart or UIDVALIDITY
reset it starts in the `cursor-window` phase with full `Front window` sized
sequence windows. Empty windows are discarded and the node updates its status
after every read window. The phase stops when the batch/capacity is filled, the
mailbox end is reached, or `Scan time ms` expires; `0` means only one cursor
window. If a window contains more selectable messages than the remaining
batch/capacity can hold, the scan cursor is kept on that window so a later
trigger can continue draining it instead of leaving messages behind. This is
especially useful when the ACK node deletes or moves processed mails: after
those mails leave the mailbox, remaining messages shift into the held sequence
window and can be drained without being skipped. An empty mailbox with a valid
`UIDNEXT` is treated as already at the mailbox end.

Once the mailbox end has been reached without candidate overflow, the node
records the current `UIDNEXT`. Later triggers enter the `new-uid-priority`
phase: they first read newly arrived UIDs up to a per-trigger `UIDNEXT`
snapshot, then read one cyclic backlog window if capacity remains. In this
phase the new-UID and backlog windows each use about half of `Front window`,
with the larger half assigned to new UIDs. The logical new-UID window is still
bounded by `Front window`, and its UID fetches are additionally split into
commands of at most `UIDs/command` UIDs. New UIDs are emitted before backlog
messages and in ascending UID order, but the node does not guarantee globally
oldest unread delivery across the whole mailbox. Backlog windows are also held
on candidate overflow. If the new-UID window already covers all messages that
currently exist in the mailbox, the redundant backlog window is skipped.
New-UID windows advance to the first UID that did not fit into the current
batch, or to the next UID after the last actually read command chunk.

Message bodies are downloaded as streams after the bounded front window has
selected candidate UIDs. Attachments are drained without buffering unless
`Attachments` is enabled. `Raw source` intentionally buffers the full RFC822
message in `msg.raw`; keep it disabled for very large messages.

## Message Size and Parsing Limits

Message content is untrusted input. The following limits keep a single message
from exhausting memory, stalling the input node or blocking the Node-RED
runtime. A message that exceeds a limit is not lost: it is reported on output 2
with `msg.imap.ackToken`, so the flow can move or flag it with `imap-email ack`.
Without an ACK it is reported again after `Retry after ms`.

| Setting | Default | Exceeded: `msg.error.code` on output 2 |
| --- | --- | --- |
| `Max bytes` | `52428800` (50 MB) | `IMAP_EMAIL_MESSAGE_TOO_LARGE` |
| `Parse time ms` | `30000` | `IMAP_EMAIL_PARSE_TIMEOUT` |
| `Parse memory MB` | `256` | `IMAP_EMAIL_PARSE_MEMORY` |

`Max bytes` is checked against the size the server reports before the download
and again while the message is downloaded. `0` means unlimited and is not
recommended. Flows saved with `0` keep that value; new nodes, and flows that
store no value, use 50 MB.

Nodes saved by an earlier version do not store `Parse time ms` and
`Parse memory MB`. They stay valid and use the defaults; the edit dialog shows
them. A numeric setting that is stored blank also uses its default.

Each message is parsed in a separate worker thread, never in the Node-RED
thread. `Parse time ms` counts from the end of the download and from the
moment the parser thread is ready, whichever is later, so neither a slow
connection nor a slow machine uses up the limit. `Parse memory MB` limits the
heap of the parser thread, which covers parsed text and HTML; attachment bytes
are bounded by `Max bytes`. When a limit is exceeded the thread is stopped and
the fetch cycle continues with the next message. The thread is started on
demand, reused within and between fetch cycles, and stopped after 30 seconds
without work or when the node closes. Starting it takes a few hundred
milliseconds, more on a slow machine, and has its own fixed limit of 30
seconds. If the parser thread does not start within that limit, or stops
unexpectedly, the message is reported with `IMAP_EMAIL_PARSE_FAILED`.

## Connection Check on Start

Available since version `1.1.0`.

Each active `imap email in` and `imap email ack` node automatically checks its
account when it starts, without needing an input message. This includes restart,
full Deploy and any partial Deploy that restarts the node, including changes to
its account, credentials or other settings. Nodes that continue running are not
checked again. With **Modified Flows**, unchanged nodes in a restarted flow are
also checked. Unused accounts and accounts used only by disabled nodes or flows
create no check connection.

Nodes using the same account instance share a check while it is running. The
check uses the account's current connection settings and stored credentials;
a static access token takes precedence over a password. The connection is
short-lived and closes after the check. A later node start requests a fresh
check; there is no periodic retry or continuous monitoring.

The following status appears on the input or ACK node:

| Status | Meaning |
| --- | --- |
| Yellow ring: `checking connection` | The startup check is running. |
| Green dot: `connected` | The last startup check succeeded; this is not a persistent connection. |
| Red ring: `missing account`, `missing host`, `missing username`, `missing credentials` | Complete the account configuration. |
| Red ring: `authentication failed` | The server rejected authentication. |
| Red ring: `host not found`, `connection refused`, `connection lost` | The server could not be reached or the connection was lost. |
| Red ring: `TLS certificate error`, `TLS connection error` | Certificate verification or the TLS connection failed. |
| Red ring: `connection timeout`, `connection failed` | A time limit or another connection error ended the check. |

The whole check has a fixed **30-second limit**, including connection setup,
authentication and cleanup. Shorter account timeouts still apply. This limit
does not change the timeouts of normal fetch or ACK connections.

Success confirms a server-accepted authenticated session. A server that sends
IMAP `PREAUTH` has already authenticated that session and does not challenge the
configured password or token again. The check does not read messages, change
flags or test access to a mailbox or permission to perform an ACK action.

Deploy and normal processing can continue while the check runs. A failed check
does not block later fetch or ACK attempts. Normal processing statuses and ACK
configuration errors take priority over the check result. Closing or redeploying
a node cancels its pending result. The check emits no output or stats messages;
Node-RED **Status** nodes can observe its status changes. Check failures produce
at most one warning per shared check using fixed error categories and safe
technical codes. Deliberate cancellation does not produce a warning.

## Connection Security

`TLS` in the account configuration means implicit TLS from the first byte
(IMAPS, usually port 993) and is enabled by default. With `TLS` disabled the
connection starts unencrypted and must be upgraded with `STARTTLS` (usually
port 143) before the credentials are sent. If the server does not offer
`STARTTLS`, the connection fails with a TLS error instead of continuing
unencrypted. A network attacker can hide the `STARTTLS` capability, so
continuing would expose the credentials.

Only the account option `Unencrypted` allows a connection without encryption.
It is shown when `TLS` is disabled and is off by default. Use it only for a
trusted local connection, for example a server on the same host. Accounts that
were saved with `TLS` disabled and relied on a server without `STARTTLS` need
this option after updating.

## Provider Notes

Check the documentation of your provider; these notes only point out what
commonly surprises.

- **Gmail:** third-party programs can no longer sign in with the account
  password. Without OAuth2 this package needs an app password, which requires
  2-Step Verification on the Google account. Gmail folders are labels: a
  message deleted over IMAP normally stays in `All Mail` unless Gmail is set up
  to move deleted mail to the trash.
- **Microsoft 365 and Outlook.com:** Exchange Online no longer accepts
  username and password for IMAP, and Microsoft announced the same for
  Outlook.com accounts; both need OAuth2. This package accepts a static access
  token only, and such tokens are short-lived, so it is not suitable for
  unattended use with these accounts yet.
- **Folder names:** some servers place all folders below `INBOX` and use `.`
  as delimiter, so `Processed` has to be written as `INBOX.Processed`.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Status `authentication failed` | Username, password or app password. Many providers reject the account password when two-step verification is on. |
| `TLS connection error` right after disabling `TLS` | The server offers no `STARTTLS` on that port. Use port 993 with `TLS`, or see [Connection Security](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/README.md#connection-security). |
| `Command failed: NO ...` | The server rejected a command; the text after `NO` is the server's reason, for example a mailbox that does not exist or a quota that is exceeded. |
| Nothing is emitted | The node only runs when triggered. Check the selection: with `Seen = Only without flag`, mail that was already read is skipped. |
| The same mail arrives again | It was not ACKed within `Retry after ms`, or Node-RED restarted before the ACK. Duplicates are part of at-least-once delivery. |
| The same broken mail arrives again and again | It is reported on output 2 with a token. Wire output 2 to an ACK node that moves it away; see the example `move-with-error-folder-flow`. |
| `ACK token is not current or is already claimed` | The token is from before a restart or redeploy, or the message was already completed. The mail is delivered again with a new token. |
| `ACK delete requires IMAP UIDPLUS capability` or `... MOVE capability` | The server lacks the extension. Use `flag` or `copy` instead. |

## Current Limits

- OAuth2 token acquisition and refresh are not implemented. The account node supports username/password and an optional static access token field.
- Inflight state and the scan cursor are kept in memory and start fresh after a restart of Node-RED.

## Security

Report suspected vulnerabilities privately as described in the
[security policy](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/SECURITY.md),
not in a public issue. Never post passwords, tokens, private hostnames, raw
mails or attachments.

## Contributing and Changes

Development setup, the checks to run and the release rules are in
[CONTRIBUTING.md](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/CONTRIBUTING.md).
Changes per version are in the
[changelog](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/CHANGELOG.md).
