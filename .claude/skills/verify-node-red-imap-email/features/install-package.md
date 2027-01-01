# Install or upgrade the package

A user installs the packed module through the palette manager, restarts Node-RED
after an upgrade, keeps the existing flow, and can import and run the shipped
examples.

## Sub-features

- `install-upgrade` replaces a published version by an uploaded tarball.
- `install-restart` loads the new version after a restart; saved nodes stay valid.
- `install-example` imports a shipped example, which is disabled at first.
- `install-first` adds the nodes to a Node-RED that never had them.

## How to get to it (user POV)

- Menu, `Manage palette`, tab `Install`, upload button, choose the `.tgz`, `Upload`.
- Menu, `Import`, `Examples`, `@compeso/node-red-contrib-imap-email`.
- `npm install` in the Node-RED user directory; `launch` uses this for its starting state.

## Driving it with verify.js

Preconditions:

- The run was launched with the version to upgrade from: `$V launch --installed 1.3.1`.
- The version in the checkout's `package.json` differs from that version.

- **Open the upload.** Choose `Manage palette`, then `Install`. Run `$V browser click --css "#red-ui-header-button-sidemenu"`, `$V browser click --css "#menu-item-edit-palette"`, `$V browser click --text Install` and `$V browser click --css ".red-ui-palette-editor-upload-button"`. A file field and the button `Upload` appear.
- **Upload the tarball.** Run `$V browser upload --css ".red-ui-palette-editor-tab input[type=file]" --file "{tarball}"` and `$V browser click --role button --name Upload`. Run `$V browser wait --css '.red-ui-notification:has-text("must be restarted")'`. The notification asks for a restart.
- **Capture.** Run `$V browser screenshot --path install/uploaded.png`. The notifications name the new version and ask for the restart.
- **Restart.** Run `$V restart`, then `$V doctor`. The check `package` names the checkout's version and `identical to the checkout`.
- **Saved nodes stay valid.** Run `$V editor marks`. `invalid` is empty. Run `$V editor status "INBOX in" --wait connected`.
- **Import an example.** Run `$V browser click --css "#red-ui-header-button-sidemenu"`, `$V browser click --css "#menu-item-import"`, `$V browser click --text Examples`, `$V browser click --text "@compeso/node-red-contrib-imap-email"`, `$V browser click --text basic-at-least-once-flow` and `$V browser click --css "#red-ui-clipboard-dialog-ok"`. The tab `IMAP email example` appears and is disabled.
- **Point its account at the fixture.** Run `$V editor account "Example IMAP account"`, `$V browser fill --label Host --value 127.0.0.1`, `$V browser fill --label Port --value "{plainPort}"`, `$V browser fill --label TLS --value false`, `$V browser fill --label Unencrypted --value true`, `$V browser fill --label Username --value fixture-user`, `$V browser fill --label Password --value fixture-password` and `$V browser click --css "#node-config-dialog-ok"`.
- **Enable the tab.** Run `$V browser click --css '.red-ui-tab-label:has-text("IMAP email example")' --double`, `$V browser click --css '.red-ui-tray-footer button:has-text("Disabled")'`, `$V browser click --css "#node-dialog-ok"` and `$V editor deploy`. Run `$V editor status "INBOX email in" --wait connected`.
- **Run the example.** Run `$V mailbox seed --subject "hello example"`, `$V editor inject "trigger imap email in"` and `$V editor status "ACK mark seen" --wait "ACK ok 1"`. Run `$V mailbox show --mailbox INBOX`. The mail has the flag `\Seen`.
- **Proof.** Run `$V browser screenshot --path install/example.png`. The example tab shows `sent 1` and `ACK ok 1`.

For `install-first`, launch with `--installed none`, repeat the two upload bullets
without the wait, and run `$V browser wait --css '.red-ui-palette-node[data-palette-type="imap-email in"]'`.
The nodes appear in the palette without a restart.

## Gotchas

- Node-RED refuses an upload of the version that is already installed. Launch with an older version, or build an `rc` tarball as `AGENTS.md` describes and pass its path to `--file`.
- After an upgrade Node-RED still runs the old code until `$V restart`. Doctor says so.
- With `--installed none` there is no baseline flow.
- Opening the palette manager contacts `catalogue.nodered.org`. An error about the catalogue does not affect the upload.
- The maintainer's repository root holds tarballs that are test records. `launch` packs into the run directory; never run plain `npm pack` in the root.
