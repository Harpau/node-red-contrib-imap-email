# Verification map

This directory is the maintained source for verifying what a user of the IMAP
nodes sees. Read this index first, then use the matching feature file as the
recipe.

## Baseline preconditions

- `V` points to `scripts/verify.js` and `VERIFY_RUN` to a run from `$V launch`, as
  described in [SKILL.md](../SKILL.md).
- `$V doctor` reports `"ok": true`.
- Each feature file starts from a fresh run. Its bullets build on each other, so
  run them in order.
- Never drive an instance that this verification did not launch.

## Driving conventions

- Treat every command as literal. `{plainPort}`, `{tlsPort}` and `{tarball}` are
  replaced by the script.
- Nodes are addressed by visible name, dialog fields by visible label.
- `$V mark` followed by `--since mark` limits output to what happened since.
- `Done` closes a node dialog (`#node-dialog-ok`), `Update` an account dialog
  (`#node-config-dialog-ok`). Neither takes effect before Deploy.

## Proof and skip reporting

- Capture the action and the resulting state, not only the final screen.
- Confirm every ACK result with `$V mailbox show`.
- Confirm every claim about bounded reading with `$V mailbox commands`.
- Name the Node-RED version of the run. A change to a dialog needs 4.x and 5.x,
  because their editors differ.
- Report an unreachable path with the attempted command and the unmet
  precondition. Do not report a skipped entry point as verified through another.

## Feature entry contract

Each file has an H1, one paragraph on the behavior, and four H2 sections:
`Sub-features`, `How to get to it (user POV)`, `Driving it with verify.js`
(preconditions, then bullets with an exact command and its observable result) and
`Gotchas`. Implementation details stay out. A known product defect is listed
under `Gotchas`; the journey keeps the expected behavior.

## Features

- [Install or upgrade the package](./install-package.md): palette manager upload, restart, imported examples.
- [Account and connection check](./connection-check.md): sign-in, TLS, STARTTLS, node status.
- [Fetch mail](./fetch-mail.md): message contents, error output, redelivery, large mailboxes.
- [ACK actions](./ack-actions.md): flag, move, copy, delete, per-message action, refusals.
- [Edit dialogs](./edit-dialogs.md): range hints, environment variables, invalid settings.
