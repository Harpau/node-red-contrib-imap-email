# Fetch mail

A trigger makes `imap email in` read one bounded part of the mailbox and emit
matching mails one by one, each with a token for the ACK node. Mail that cannot be
delivered goes to the error output with a token. Mail that is not acknowledged
comes back after `Retry after ms`.

## Sub-features

- `fetch-mail` emits subject, text, addresses, attachments and flags on output 1.
- `fetch-filter` skips mail that the selection excludes.
- `fetch-too-large` reports an oversized mail on output 2, with a token.
- `fetch-stats` reports each cycle on output 3.
- `fetch-inflight` does not emit an unacknowledged mail again before the deadline.
- `fetch-redelivery` emits it again afterwards and counts the attempts.
- `fetch-bounded` reads a large mailbox in windows and never searches all of it.

## How to get to it (user POV)

- Any message sent to the input node: an Inject node, by button or interval, or another node.

## Driving it with verify.js

Preconditions:

- A fresh run from `$V launch`.

- **Seed.** Run `$V mailbox seed --subject "plain mail"`, `$V mailbox seed --subject "with file" --attachment report.txt`, `$V mailbox seed --subject "already read" --flag '\Seen'` and `$V mailbox seed --subject "huge" --bytes 200000`.
- **Fetch.** Run `$V editor inject "fetch now"` and `$V messages --kind stats --wait 1 --pick msg.payload.ok,msg.payload.exists,msg.payload.emitted,msg.payload.tooLarge,msg.payload.filteredByFlags`. It reports 4 existing, 2 emitted, 1 too large, 1 filtered.
- **Read the mails.** Run `$V messages --kind mail --pick msg.topic,msg.payload,msg.email.addresses.from,msg.email.attachments,msg.imap.uid,msg.imap.delivery`. `plain mail` and `with file` are there, `report.txt` is attached, `attempt` is 1. `already read` is missing.
- **Read the error.** Run `$V messages --kind error --pick msg.error.code,msg.imap.uid,msg.imap.ackToken.uid`. The code is `IMAP_EMAIL_MESSAGE_TOO_LARGE` and the token has the same UID.
- **Capture.** Run `$V browser screenshot --path fetch/fetched.png`. `INBOX in` shows `sent 2, inflight 3/500`. Run `$V editor debug`. The sidebar lists both mails, the error and the stats.
- **Nothing twice.** Run `$V mark`, `$V editor inject "fetch now"` and `$V messages --since mark --kind stats --wait 1 --pick msg.payload.emitted,msg.payload.filteredByInflight`. 0 emitted, 3 filtered.
- **Shorten the deadline.** Run `$V editor edit "INBOX in"`, `$V browser fill --label "Retry after ms" --value 1000`, `$V browser click --css "#node-dialog-ok"`, `$V editor deploy` and `$V editor status "INBOX in" --wait connected`.
- **Redelivery.** Run `$V mark`, `$V editor inject "fetch now"` and `$V messages --since mark --kind mail --wait 2 --pick msg.topic,msg.imap.delivery`. Both mails are back with `"redelivered": true` and `"attempt": 2`.
- **Large mailbox.** Run `$V mailbox seed --subject "bulk" --count 3000 --flag '\Seen'`, `$V mark`, `$V restart`, `$V editor inject "fetch now"` and `$V messages --since mark --kind stats --wait 1 --pick msg.payload.exists,msg.payload.windowsRead,msg.payload.emitted`. It reports 3004 existing and 7 windows.
- **Proof.** Run `$V mailbox commands --since mark`. The window reads are `FETCH 1:500`, `FETCH 501:1000` and so on, at most 500 messages each. There is no `SEARCH`. Bodies are requested only for the selected UIDs.

## Gotchas

- The fixture ignores the envelope of a mail: in `mailbox commands` every `ENVELOPE` is the same. Subjects in `messages` come from the parsed mail and are right.
- `Max bytes` is 100000 in the baseline flow, not the default of 50 MB, so that a small mail can exceed it.
- The count of attempts and the unacknowledged mails survive Deploy, but not a restart. After `$V restart` every mail is a first delivery again.
- Node-RED 4.x hides the debug sidebar behind a tab. `editor debug` reads it anyway; for a screenshot run `$V browser click --css "#red-ui-tab-debug-link-button"` first.
- A second trigger during a running fetch is skipped; the stats then have `"reason": "already running"`. Wait for the stats before pressing again.
- The status `inflight 3/500` is from the end of the fetch. It does not go down when mails are acknowledged later.
- Seed mail before the fetch that should find it. `Seen` is `Only without flag` in the baseline flow.
