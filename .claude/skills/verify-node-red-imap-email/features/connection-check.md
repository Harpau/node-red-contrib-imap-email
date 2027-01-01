# Account and connection check

The account holds server, encryption and credentials. Every active input and ACK
node checks its account when it starts and shows the result below the node,
without being triggered.

## Sub-features

- `check-ok` shows `connected` after Deploy, without output messages.
- `check-auth` shows `authentication failed` for a wrong password.
- `check-certificate` refuses an untrusted certificate while `Verify cert` is on.
- `check-tls` connects over TLS when the certificate is not verified.
- `check-starttls` refuses a server without STARTTLS unless `Unencrypted` is on.
- `check-shared` uses one connection for all nodes of an account.

## How to get to it (user POV)

- Menu, `Configuration nodes`, double-click the account.
- The pencil button beside `Account` in the dialog of an input or ACK node.
- The check itself runs on Deploy and on a restart of Node-RED.

## Driving it with verify.js

Preconditions:

- A fresh run from `$V launch`.

- **Connected.** Run `$V editor status`. All six nodes show `connected`. Run `$V mailbox commands`. `sinceLaunch.connections` is 1. Run `$V messages`. `total` is 0.
- **Open the account.** Run `$V editor account "Fixture account"`. The dialog is titled `Edit imap-email account node`. Run `$V browser read --label Password`. The value is `__PWRD__`, never the password.
- **Wrong password.** Run `$V browser fill --label Password --value wrong`, `$V browser click --css "#node-config-dialog-ok"`, `$V mark`, `$V editor deploy` and `$V editor status "INBOX in" --wait "authentication failed"`. Run `$V log --since mark`. There is exactly one warning, and it contains neither host, user nor password.
- **Capture.** Run `$V browser screenshot --path connection/auth-failed.png`.
- **Untrusted certificate.** Run `$V editor account "Fixture account"`, `$V browser fill --label Password --value fixture-password`, `$V browser fill --label Port --value "{tlsPort}"`, `$V browser fill --label TLS --value true` and `$V browser read --label Unencrypted`. `Unencrypted` is not visible. Run `$V browser click --css "#node-config-dialog-ok"`, `$V editor deploy` and `$V editor status "INBOX in" --wait "TLS certificate error"`. Run `$V mailbox commands --server tls`. No login was accepted or rejected.
- **TLS without verification.** Open the account from a node instead: run `$V editor edit "INBOX in"`, `$V browser click --css "#node-input-lookup-account, #node-input-btn-account-edit"`, `$V browser fill --label "Verify cert" --value false`, `$V browser click --css "#node-config-dialog-ok"`, `$V browser click --css "#node-dialog-ok"`, `$V editor deploy` and `$V editor status "INBOX in" --wait connected`. Run `$V mailbox commands --server tls`. One login was accepted.
- **No STARTTLS.** Run `$V editor account "Fixture account"`, `$V browser fill --label TLS --value false`, `$V browser fill --label Port --value "{plainPort}"`, `$V browser fill --label Unencrypted --value false`, `$V browser click --css "#node-config-dialog-ok"`, `$V mark`, `$V editor deploy` and `$V editor status "INBOX in" --wait "TLS connection error"`. Run `$V mailbox commands --since mark`. There is no `AUTHENTICATE` or `LOGIN`.
- **Unencrypted allowed.** Run `$V editor account "Fixture account"`, `$V browser fill --label Unencrypted --value true`, `$V browser click --css "#node-config-dialog-ok"`, `$V editor deploy` and `$V editor status "INBOX in" --wait connected`.
- **Proof.** Run `$V browser screenshot --path connection/connected.png`.

## Gotchas

- `connected` reports the last check. It is not a live connection, and a later fetch replaces the text.
- The check opens no mailbox and proves no ACK permission.
- The fixture offers no STARTTLS, so a successful upgrade is not covered here; `test/account-starttls.test.js` covers it.
- A static access token takes precedence over the password. Leave `Access token` empty for these steps.
