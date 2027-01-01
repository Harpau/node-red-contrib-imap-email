# ACK actions

`imap email ack` completes a processed mail by flagging, moving, copying or
deleting it, with a fixed setting or as the message says. A refused action is
reported on the error output, and the mail can be tried again.

## Sub-features

- `ack-flag` sets flags and keeps the mail.
- `ack-move` moves the mail and creates a missing target folder.
- `ack-copy` copies the mail, then sets flags on the source only.
- `ack-delete` deletes exactly this mail and confirms it.
- `ack-dynamic` follows `msg.imap.ackAction`.
- `ack-parallel` uses several ACK nodes in one flow.
- `ack-refused` reports the server's refusal and keeps the mail for a retry.

## How to get to it (user POV)

- Send a mail from `imap email in`, with its `msg.imap.ackToken`, to an `imap email ack` node.
- Select the action in its dialog under `Mode`, or `set by msg.imap.ackAction`.

## Driving it with verify.js

Preconditions:

- A fresh run from `$V launch`.

- **Seed one mail per action.** Run `$V mailbox seed --subject "flag me"`, `$V mailbox seed --subject "move me"`, `$V mailbox seed --subject "copy me"`, `$V mailbox seed --subject "delete me"`, `$V mailbox seed --subject "dynamic me"` and `$V mailbox seed --subject "leave me"`. Run `$V mailbox show`. Six mails in `INBOX`, no other folder.
- **Fetch and acknowledge.** Run `$V editor inject "fetch now"` and `$V messages --kind ack-ok --wait 5 --pick msg.topic,msg.imapAck.action,msg.imapAck.targetMailbox,msg.imapAck.completed`. Five completions, one per action. Run `$V messages --kind ack-error`. None.
- **Check the mailbox.** Run `$V mailbox show`. `INBOX` has `flag me` and `copy me`, both with `\Seen`, and the untouched `leave me`. `Processed` has `move me`, `Copies` has `copy me` without `\Seen`, `Dynamic` has `dynamic me` with `\Seen` and `$Processed`. `delete me` is gone.
- **Check the deletion.** Run `$V mailbox commands`. For the UID of `delete me` there is a `UID STORE`, a `UID EXPUNGE` and a `UID SEARCH` of this UID. No command covers the whole mailbox.
- **Capture.** Run `$V browser screenshot --path ack/acknowledged.png`. All five ACK nodes show `ACK ok 1, err 0`.
- **Refused action.** Run `$V mailbox fail --operation "UID MOVE" --text "[OVERQUOTA] Quota exceeded"`, `$V mark`, `$V mailbox seed --subject "move me again"`, `$V editor inject "fetch now"` and `$V messages --since mark --kind ack-error --wait 1 --pick msg.topic,msg.imapAck.ok,msg.imapAck.completed,msg.imapAck.error`. `ok` and `completed` are false, and `error` contains `Quota exceeded`. Run `$V mailbox show`. The mail is still in `INBOX`.
- **Capture.** Run `$V browser screenshot --path ack/refused.png`. `ACK move` shows `ACK ok 0, err 1`.
- **Retry.** Run `$V mailbox heal`, `$V editor edit "INBOX in"`, `$V browser fill --label "Retry after ms" --value 1000`, `$V browser click --css "#node-dialog-ok"`, `$V editor deploy`, `$V editor status "INBOX in" --wait connected`, `$V mark`, `$V editor inject "fetch now"` and `$V messages --since mark --kind ack-ok --wait 1 --pick msg.topic,msg.imap.delivery.attempt`. `move me again` completes on attempt 2.
- **Change the action in the dialog.** Run `$V editor edit "ACK flag"`, `$V browser fill --label Mode --value move`, `$V browser fill --label "Target folder" --value "Archive/2027"`, `$V browser click --css "#node-dialog-ok"`, `$V editor deploy`, `$V mailbox seed --subject "flag me later"`, `$V mark`, `$V editor inject "fetch now"` and `$V messages --since mark --kind ack-ok --wait 1 --pick msg.topic,msg.imapAck.targetMailbox`.
- **Proof.** Run `$V mailbox show`. `Archive/2027` has `flag me later`, `Processed` has `move me again`.

## Gotchas

- **Known defect, seen with 1.3.2 on 2027-01-01:** the step "Refused action" fails on `error`. It reads `ACK move failed for <uid>` without the server's text, although README and help promise the text. A refused `UID COPY` and `UID STORE` lose the text too (`ACK copy failed`, `ACK flag add failed`, `IMAP delete command was not confirmed`); a refused `CREATE` of the target folder shows it. Report it until it is fixed; do not change the expected result.
- `ACK ok` in the status is the node's claim. Only `mailbox show` proves the mailbox changed.
- Acknowledged mail stays in `INBOX` with `flag` and `copy`. It is not fetched again only because the baseline flow sets `\Seen` and selects unseen mail.
- `mailbox fail` stays active until `mailbox heal`.
- Folder names are created as typed, so a typo in `Target folder` succeeds and creates a new folder.
