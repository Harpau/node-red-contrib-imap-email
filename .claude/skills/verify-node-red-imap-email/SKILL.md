---
name: verify-node-red-imap-email
description: Launch and drive @compeso/node-red-contrib-imap-email in a real, isolated Node-RED (4.x or 5.x) with a headless browser and a synthetic IMAP server, and capture evidence. Use to prove a change to the nodes, edit dialogs, examples or packaging works as a user sees it, to reproduce a reported behavior, or to take screenshots of the editor. Not a replacement for npm test.
---

# Verify the Node-RED IMAP nodes

The user-facing surface is the Node-RED editor in a browser plus the flow that
runs behind it. This skill packs the checkout, installs the tarball into a
throwaway Node-RED, and drives the editor with Chrome. The mail server is the
repository's own fixture (`test/helpers/imap-server.js`) running as a separate
process; nothing else is replaced.

All commands go through one script. Set this once per shell, from the repository
root:

```sh
V="$PWD/.claude/skills/verify-node-red-imap-email/scripts/verify.js"
$V            # lists every command
```

Every command prints JSON. Exit code 0 means done, 1 means the app or a check
failed, 2 means the call was wrong.

**Never touch port 1880 or `~/.node-red`.** The maintainer's own Node-RED with
real mail accounts may be running there. Only drive an instance that `launch`
started.

## Launch

```sh
$V launch                                   # Node-RED 5.x, checkout installed
$V launch --node-red 4                      # Node-RED 4.x
$V launch --installed 1.3.1                 # start with a published version (upgrade tests)
$V launch --installed none                  # start without the package (first install)
export VERIFY_RUN=<the VERIFY_RUN value that launch printed>
```

`4` and `5` resolve to the versions pinned in `.github/workflows/test.yml`. Takes
about 20 seconds and needs the npm registry, `lsof`, and Chrome or Chromium
(`CHROME_PATH` overrides the search).

`launch` returns only when the instance is usable: flows started, baseline flow
deployed, editor loaded, doctor green. If it fails, it cleans up after itself
and names the log directory. Each run has its own directory, ports, browser profile
and mailbox, so several runs can exist side by side; `VERIFY_RUN` selects one.

After changing `nodes/` or `lib/`, launch a new run. The running instance keeps
the code that was packed.

The baseline flow is one tab, `Verify`:

- `fetch now` (Inject) triggers `INBOX in`. The mailbox is empty until you seed it.
- `route by subject` sends a mail to an ACK node by its subject: `flag me`,
  `move me` (to `Processed`), `copy me` (to `Copies`), `delete me`, `dynamic me`
  (by `msg.imap.ackAction`, to `Dynamic`). Any other subject is never acknowledged.
- Every output is also recorded in full; read it with `$V messages`.

## Doctor

```sh
$V doctor
```

Read-only. Run it first whenever something looks off. It checks that the three
processes belong to this run, that Node-RED owns its port and has the expected
version, that the package is loaded without errors and is byte-identical to the
checkout, that the fixture answers, that the account has credentials, and that
the browser shows the editor. Do not drive an instance whose doctor is red.

## Drive

Read [features/README.md](features/README.md), then the file of the feature you
verify. They hold the exact commands. The usual shape:

```sh
$V mark
$V mailbox seed --subject "move me"
$V editor inject "fetch now"
$V messages --since mark --kind ack-ok --wait 1 --pick msg.topic,msg.imapAck
$V mailbox show
```

- Address nodes by their visible name (`editor edit "ACK move"`) and dialog fields
  by their visible label (`--label "Target folder"`).
- Change settings in the edit dialog and press Deploy. Posting flows to the Admin
  API skips the dialog code, which is half of this package.
- Wait for a result with `--wait`, not with `sleep`.

## Evidence

Everything goes to `$VERIFY_RUN/evidence`. Every command is appended to
`transcript.jsonl` there with its output and exit code. Add screenshots with
`$V browser screenshot --path <feature>/<step>.png` and, where text matters,
`$V browser snapshot --path <feature>/<step>.aria.txt`.

A proof shows three things:

1. **The action**, through the editor: the dialog filled in, the Inject pressed.
2. **The output** of the node: `$V messages` or its status text.
3. **The mailbox as the server sees it:** `$V mailbox show` before and after. A
   node that reports `ACK ok` has not proven that the mail was moved. For claims
   about bounded reading, use `$V mailbox commands --since mark`.

Look at the screenshots you cite. The fixture is synthetic: a green run does not
replace the provider test with a real mail account that `docs/RELEASE_DE.md`
requires before a release. Say so when you report.

## Cleanup

```sh
$V cleanup
```

Stops the processes of this run, and only those: a PID counts as ours when its
working directory is the run directory. Removes the instance and keeps
`$VERIFY_RUN/evidence` with transcript, screenshots, logs, `messages.jsonl` and
`run.json`. Run it after a failed attempt too. The evidence lies in the system's
temporary directory; copy it elsewhere if it has to last.

## Helpers

- `scripts/verify.js`: the command above.
- `scripts/fixture.js`: started by `launch`; runs the IMAP fixture with a
  cleartext and a TLS listener and the endpoint behind `$V mailbox`.
- `scripts/baseline-flow.js`: the flow that `launch` deploys.

## Other surfaces

The package has no other user interface. The repository's `npm test` and
`npm run test:integration` cover protocol details and partial deploys that are
impractical here; run them as `AGENTS.md` requires.
