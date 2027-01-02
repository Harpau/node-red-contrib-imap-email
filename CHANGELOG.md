# Changelog

All notable changes to `@compeso/node-red-contrib-imap-email` are documented here.

## 1.3.3 - 2027-01-02

### Fixed

- `msg.imapAck.error`, the stats and the warning of `imap email ack` name the
  server's answer when the server rejects the flag update, COPY, MOVE or
  deletion itself, for example `ACK move failed for 7: NO Quota exceeded`
  instead of `ACK move failed for 7`. Since `1.2.0` only other rejected
  commands, such as creating the target folder, had it. The same applies to the
  warning when `Expunge window` of `imap email in` is rejected. The beginning of
  the text is unchanged; a flow that compares the whole text has to match the
  beginning instead.

## 1.3.2 - 2027-01-01

### Security

- Require ImapFlow `^2.15.2` instead of `^2.9.1`. ImapFlow before `2.15.2`
  expands a short server answer that names billions of messages. One such
  answer to the COPY or MOVE of `imap email ack` blocked the Node-RED process
  for seconds and took gigabytes of memory, or ended the process when memory
  ran out. This was reproduced with ImapFlow `2.9.1` and `2.15.0` and no longer
  happens with `2.15.2`. The ImapFlow release notes call `2.15.2` a security
  release and also name VANISHED and ESEARCH answers; no advisory has been
  published for it.
- Updating to this version replaces an older ImapFlow. Earlier updates kept the
  installed ImapFlow as long as it satisfied `^2.9.1`, so an installation that
  started with `1.1.1` can still run ImapFlow `2.9.1`. A new installation
  already resolved a current ImapFlow.

### Changed

- Mailparser `^3.15.11`, Node.js `>=22.0.0` and Node-RED `>=4.0.0` stay. The
  files in `nodes/` and `lib/` are the same as in `1.3.1`.
- The library contract tests check that an oversized COPYUID answer builds no
  UID map and that ACK `copy` and `move` still succeed.

### Documentation

- [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md) names the new ImapFlow range and
  the ImapFlow version of the repository lockfile.

## 1.3.1 - 2026-12-31

### Fixed

- The edit dialogs show and keep an environment variable such as `${BATCH_SIZE}`
  in a number setting. The field was empty, and closing the dialog with `Done`
  overwrote the variable with an empty value. The same applies to any other
  stored value that the browser does not accept as a number, for example `0x10`.
  Versions 1.2.0 and 1.3.0 were checked and are affected. The update does not
  bring back a variable that such a dialog already overwrote; restore it by
  importing the flow or editing the flow file.

### Documentation

- The node help and the README describe environment variables in number settings.

## 1.3.0 - 2026-12-31

### Added

- `msg.email.addresses` of `imap email in` provides the address headers as lists
  of `{ name, address }`: `from`, `to`, `cc`, `bcc` and `replyTo`. Members of an
  address group also carry its name in `group`. The display texts in
  `msg.email.from`, `to`, `cc` and `bcc` stay.
- `msg.imap.delivery` of `imap email in` tells a repeated delivery from a first
  one. `redelivered` is `true` when the message was emitted before and not ACKed
  within `Retry after ms`, and `attempt` counts its deliveries, on output 1 and
  for single messages on output 2. The count is kept in memory only and starts
  over after a restart. The ACK token is unchanged.

### Changed

- The edit dialogs group related settings under headings. Limits and timeouts
  that rarely need a change are in a section that is closed at first and opens
  when one of its fields needs attention.
- The editor shows which number a node uses when an entry is outside the
  allowed range. The runtime already used the nearest allowed number; nodes with
  such an entry stay valid.
- The editor marks an `imap email ack` node as invalid when `move` or `copy` has
  no target folder, or when a flag is not valid or both set and cleared. The
  runtime already rejected these settings, but only after the deploy.

### Fixed

- `msg.email.to`, `cc` and `bcc` contain all addresses of a message that repeats
  the header. The field was `undefined` for such a message.

### Documentation

- The README's links to its section on connection security also work on
  flows.nodered.org, where headings are no link targets.

## 1.2.0 - 2026-12-29

### Changed

- An error for a command the server rejected now includes the server's answer.
  Node status, warnings, `msg.error.message` on output 2 of `imap email in`,
  the `error` field of its stats and `msg.imapAck.error` read, for example,
  `Command failed: NO Mailbox doesn't exist` instead of `Command failed`.
  `msg.error` additionally carries `responseStatus`, `responseText` and
  `serverResponseCode`. Server text is kept on one line and limited to 200
  characters, 80 in the node status. A rejected login is reported as
  `Authentication failed` without server text. A flow that compares the text
  with `Command failed` exactly has to match the beginning instead; error codes
  are unchanged.
- The errors for a missing or invalid ACK token are English, for example
  `msg.imap.ackToken is missing` and `msg.imap.ackToken.signature is invalid`.
  They were German.

### Fixed

- `move` and `copy` no longer fail for an existing target folder on a server
  that rejects the `CREATE` without the `ALREADYEXISTS` response code. The
  rejection was only recognized by that code or by the error message, not by
  the server's text.

### Documentation

- The help of `imap email in` lists every field of the mail on output 1,
  describes the error message on output 2 with its error codes and when it
  carries an ACK token, and explains how to trigger the node. The help of
  `imap email ack` documents the format of `msg.imap.ackAction`. The help
  texts mention folder delimiters, the `STARTTLS` port, app passwords and that
  mail content is untrusted.
- The README starts with what the package is for, installation through the
  palette manager and a quick start, followed by a message reference, provider
  notes and troubleshooting. Its links work outside GitHub. Development
  instructions moved to `CONTRIBUTING.md`.
- Three more example flows: delete after processing, move with an error folder
  for mail that failed or could not be parsed, and an ACK action chosen per
  message. The basic example is English and its debug nodes no longer print
  the whole message with the ACK token.

## 1.1.2 - 2026-12-28

### Security

- Parse message content in a separate worker thread with a time limit
  (`Parse time ms`, default 30 seconds, counted from the end of the download
  and from the moment the parser thread is ready, whichever is later) and a
  heap limit (`Parse memory MB`, default 256). A message whose parsing
  does not finish, or takes very long or very much memory, no longer stalls
  `imap email in` or blocks the Node-RED runtime. It is reported on output 2
  with `IMAP_EMAIL_PARSE_TIMEOUT`, `IMAP_EMAIL_PARSE_MEMORY` or
  `IMAP_EMAIL_PARSE_FAILED` and an ACK token, and the fetch cycle continues
  with the next message.
- Limit the message size by default. New `imap email in` nodes, and flows that
  store no `Max bytes` value, use 50 MB instead of unlimited. Larger messages
  are reported on output 2 with `IMAP_EMAIL_MESSAGE_TOO_LARGE` and an ACK
  token. Flows saved with `Max bytes = 0` keep "unlimited"; set a limit there.
- Require `STARTTLS` when `TLS` is disabled in the account. The connection
  used to continue unencrypted, and send the credentials in cleartext, when
  the server offered no `STARTTLS`; a network attacker can force that by
  hiding the capability. Such a connection now fails with a TLS error.
- Resolve high advisories in production dependencies. Mailparser below
  `3.15.11` depends on `html-to-text` and `htmlparser2` with `domutils`
  `3.2.2` (GHSA-42h4-gpjh-8xhf, GHSA-qx47-vpjg-465w, GHSA-f3vc-4w2g-4762,
  GHSA-5pwf-qwq7-cwxj, GHSA-pvqx-4ghw-x6gp and GHSA-67qx-9g9r-35qr).
  Mailparser `3.15.11` and later bundle these packages with the fixed
  `domutils`. The new Mailparser requirement excludes the earlier releases;
  the lockfile resolves Mailparser `3.15.15` and Nodemailer `11.4.1`.

### Changed

- **Action needed for unencrypted connections:** an account saved with `TLS`
  disabled that relied on a server without `STARTTLS` no longer connects.
  Enable the new account option `Unencrypted` to keep such a connection, and
  only for a trusted local connection. Accounts with `TLS` enabled, and
  accounts whose server offers `STARTTLS`, are not affected.
- `imap email in` no longer loads Mailparser in the Node-RED thread. The
  parser thread is started on demand, reused, and stopped after 30 seconds
  without work or when the node closes. Starting it has its own fixed limit
  of 30 seconds; a thread that does not start is reported with
  `IMAP_EMAIL_PARSE_FAILED`. Output messages are unchanged.
- Stats on output 3 additionally report `parseTimeoutMs` and `parseMemoryMb`.
- A numeric setting that is stored blank now uses its default. It used to be
  read as `0` and raised to the lowest allowed value, or meant "unlimited" for
  `Max bytes`. Nodes saved by an earlier version stay valid in the editor
  without `Parse time ms` and `Parse memory MB` and use their defaults.
- Update the runtime dependency requirement for Mailparser to `^3.15.11`,
  the first release without the affected packages. ImapFlow `^2.9.1`,
  Node.js `>=22.0.0` and Node-RED `>=4.0.0` are retained.

### Fixed

- A config node of another type selected as account no longer ends the
  Node-RED process when `imap email ack` starts. Both nodes report
  `invalid account` instead.

## 1.1.1 - 2026-10-25

### Security

- Resolve moderate advisories in production dependencies. Nodemailer below
  `10.1.4` (GHSA-8c8m-p3m8-cjg8, GHSA-m943-m63m-w62w and GHSA-85x2-q946-cp5h
  in the address parser that Mailparser uses for address headers) is excluded
  by the new Mailparser requirement, which resolves Nodemailer `10.2.1`. The
  lockfile resolves `ip-address` `10.7.5` instead of `10.7.2`
  (GHSA-rxp7-6hxx-x8q5); that package is a transitive dependency of `socks`
  via ImapFlow and is not constrained by this package's declared ranges, so
  consumers with their own lockfile should refresh it, for example with
  `npm audit fix`.

### Changed

- Update runtime dependency requirements to ImapFlow `^2.9.1` and Mailparser
  `^3.12.4`, matching the tested lockfile, and retain Node.js `>=22.0.0` and
  Node-RED `>=4.0.0`. ImapFlow `2.0.8` and later check the internal
  `\Deleted` STORE result in `messageDelete()`; the package's bounded deletion
  helper keeps its own explicit check as defense in depth and is otherwise
  unchanged.
- With ImapFlow `2.0.8` and later, a fetch whose server throttling is still
  active after the library's own retries rejects with `ETHROTTLE` instead of
  resolving to an empty window. `imap email in` reports this like any other
  fetch error: red status, error object on output 2 and `node.error`, not as
  a transient connection error. Fresh installations of `1.1.0` already resolve
  these ImapFlow versions through the previous `^2.0.5` range.
- Align the library contract tests with ImapFlow `2.9.1` behavior and add a
  check that pins the upstream STORE result handling. The package's public
  flow contracts are unchanged.

### Documentation

- Document the upstream ImapFlow fix and the retained package protection in
  [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md).

## 1.1.0 - 2026-09-16

### Added

- Check the IMAP connection and authenticated session automatically when an
  active input or ACK node starts. Concurrent users of one account share the
  short-lived check, with a fixed 30-second overall timeout, safe status messages
  and cancellation on close or redeploy.
- Keep regular message processing independent of the startup check. No mailbox
  is selected and no mail or ACK action is performed by the check.

### Changed

- Update runtime dependency requirements to ImapFlow `^2.0.5` and Mailparser
  `^3.9.28`, retaining Node.js `>=22.0.0` and Node-RED `>=4.0.0`. The ImapFlow
  update includes bounded downloads when a server ignores partial-fetch limits.
- Check production dependencies in CI and update GitHub checkout/setup-node
  actions to v7.
- Update maintenance and release documentation, including the historical 1.0.1
  changes, actual-library checks and isolated Node-RED deploy acceptance tests.

### Fixed

- Guard ACK deletion and input window expunge against a false success from
  ImapFlow: confirm setting `\Deleted`, check the delete result and verify that
  no UIDs remain through a successful search restricted to the same bounded
  UID chunk, with connection and mailbox identity checks throughout. Retain
  `UIDPLUS` as a requirement; perform no mailbox-wide search.
- Preserve ACK inflight and stop later chunks in the group after a partial
  deletion failure. Abort input cleanup on partial or connection failures
  without counting unconfirmed removals. Earlier side effects are not rolled
  back. See [the historical reproduction and validation limits](docs/KNOWN_ISSUES.md).

## 1.0.1

### Fixed

- Abort active input fetches, downloads and parsing streams when the node
  closes. Bound close completion, suppress late outputs and preserve retry
  cursors and already-emitted inflight messages during interrupted batches.

### Changed

- Move input and ACK nodes to the Node-RED `network` palette group and use the
  IMAP mail color.
- Update dependency declarations from ImapFlow `1.0.76` to `^1.4.2` and from
  Mailparser `3.9.10` to `^3.9.11`, with an updated lockfile.
- Add regression coverage for input close behavior and update package metadata
  checks for the released version.

These entries were reconstructed from the repository changes between tags
`v1.0.0` and `v1.0.1`.

## 1.0.0 - Stable public release

### Added

- Declared the currently tested Node-RED IMAP email nodes as the first stable public release.
- Kept the Node.js `>=22.0.0` and Node-RED `>=4.0.0` compatibility baseline from `0.2.0`.

### Notes

- This release does not change runtime behavior from the tested development line.

## 0.2.0 - Development compatibility update

### Changed

- Raised the minimum runtime requirements to Node.js `>=22.0.0` and Node-RED
  `>=4.0.0`.
- Dropped Node.js 18, Node.js 20 and Node-RED 3 compatibility in this
  pre-1.0 development line. Node.js 18 reached end-of-life on 2025-04-30 and
  Node.js 20 reached end-of-life on 2026-04-30.
- Changed the `copy` ACK action in the pre-1.0 development line to copy the
  source message before applying configured flag changes to the source message.
- Updated `mailparser` to 3.9.10, which uses `nodemailer` 9.0.0 and removes
  the transitive Nodemailer audit path for `nodemailer <=8.0.8`.
- Hardened ACK inflight handling with bounded completion guards, active
  inflight protection during re-fetch and expunge, signed opaque ACK tokens,
  collision-resistant queue keys and prototype-safe parsed headers.
- Made the example account and editor defaults provider-neutral.

## 0.1.0 - Initial development release

### Added

- Registered the `imap-email account`, `imap-email in` and `imap-email ack` Node-RED types.
- Added shared IMAP account configuration with TLS, credential and timeout settings.
- Added externally triggered IMAP input processing with bounded cursor-window fetch for large mailboxes.
- Added Deleted, Seen, Answered and Flagged selection options.
- Added at-least-once delivery support through volatile inflight tracking and ACK tokens.
- Added ACK actions for delete, move, copy, flag and message-driven action plans.
- Added fail-closed ACK handling for unsafe delete and move capability fallbacks.
- Pinned production dependencies to an installable Node.js 18-compatible set.
- Added diagnostics, stats output, a disabled non-destructive example flow and package consistency tests.
