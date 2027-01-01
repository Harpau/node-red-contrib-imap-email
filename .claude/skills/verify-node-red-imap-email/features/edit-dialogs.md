# Edit dialogs

The dialogs of the three nodes show which number the node really uses, keep
environment variables in number fields, hide settings that do not apply, and mark
an ACK node that cannot work as invalid.

## Sub-features

- `dialog-range` shows a hint for a number outside its range; the node stays valid.
- `dialog-env` shows and keeps `${NAME}` in a number field.
- `dialog-limits` keeps `Limits` closed unless a field in it needs attention.
- `dialog-rows` shows target folder and flags only for actions that use them.
- `dialog-invalid` marks a missing target folder or a contradictory flag.
- `dialog-deploy` asks before it deploys an invalid node.

## How to get to it (user POV)

- Double-click a node on the canvas.
- Drag a node from the palette and double-click it, for the defaults of a new node.

## Driving it with verify.js

Preconditions:

- A fresh run from `$V launch`. Repeat with `$V launch --node-red 4`; the editors differ.

- **Limits are closed.** Run `$V editor edit "INBOX in"` and `$V browser read --label "Front window"`. `visible` is false. Run `$V browser click --text Limits` and read it again with `$V browser read --label "Front window"`. `visible` is true.
- **Range hint.** Run `$V browser fill --label "Batch size" --value 9999` and `$V browser wait --text "Allowed: 1 to 5000. The node uses 5000."`. Run `$V browser screenshot --path dialogs/range.png`. Run `$V browser click --css "#node-dialog-ok"` and `$V editor marks`. `INBOX in` is under `undeployed`, not under `invalid`.
- **Hint in a closed section.** Run `$V editor edit "ACK delete"`, `$V browser click --text Limits`, `$V browser fill --label "Flush ms" --value 99999`, `$V browser click --css "#node-dialog-ok"`, `$V editor edit "ACK delete"` and `$V browser read --label "Flush ms"`. The field is visible without opening `Limits`. Run `$V browser fill --label "Flush ms" --value 200` and `$V browser click --css "#node-dialog-ok"`.
- **Rows follow the action.** Run `$V editor edit "ACK delete"` and `$V browser read --label "Target folder"`. `visible` is false. Run `$V browser fill --label Mode --value move` and `$V browser read --label "Target folder"`. `visible` is true.
- **Missing target.** Run `$V browser click --css "#node-dialog-ok"` and `$V editor marks`. `invalid` lists `ACK delete`. Run `$V browser screenshot --path dialogs/invalid.png`.
- **Deploy asks.** Run `$V editor deploy`. `deployed` is false and the question names `ACK delete`. Run `$V browser click --role button --name Cancel`.
- **Contradictory flags.** Run `$V editor edit "ACK delete"`, `$V browser fill --label Mode --value flag`, `$V browser fill --label Seen --value set`, `$V browser fill --label "Flags to clear" --value '\Seen'` and `$V browser read --label "Flags to clear"`. The class is `input-error`. Run `$V browser fill --label "Flags to clear" --value ""`, `$V browser click --css "#node-dialog-ok"` and `$V editor marks`. `invalid` is empty.
- **Environment variable.** Run `$V editor deploy`, `$V flow-file --node "INBOX in" --field batchSize --value '${BATCH_SIZE}'`, `$V editor edit "INBOX in"` and `$V browser read --label "Batch size"`. The value is `${BATCH_SIZE}`. Run `$V browser screenshot --path dialogs/env.png`.
- **It survives closing.** Run `$V browser fill --label Name --value "INBOX renamed"`, `$V browser click --css "#node-dialog-ok"`, `$V editor deploy`, `$V editor edit "INBOX renamed"` and `$V browser read --label "Batch size"`. The value is still `${BATCH_SIZE}`.
- **Proof.** Run `$V browser click --css "#node-dialog-cancel"` and `$V browser snapshot --path dialogs/final.aria.txt`.

## Gotchas

- A reference such as `${BATCH_SIZE}` cannot be typed into a number field. It comes from an imported or edited flow file, which is why `$V flow-file` writes it there and restarts Node-RED.
- `browser read` also lists hidden matches. Judge by `visible`, except for the badges on a node: read those with `$V editor marks`.
- A dialog left open covers the canvas and the next `editor` command times out. Close it with `#node-dialog-ok` or `#node-dialog-cancel`.
- The dialog is validated while it is open. `Done` closes it even if a field is invalid.
