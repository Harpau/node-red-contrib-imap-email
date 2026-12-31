# Release-Nachweis 1.3.1

Datum: 31.12.2026. Paket: `@compeso/node-red-contrib-imap-email`.
**Status: Release abgeschlossen.**
Version `1.3.1` ist auf npm als `latest` veroeffentlicht, Tag `v1.3.1` und der
GitHub-Release sind oeffentlich, die Installation aus der Registry ist
geprueft. Der Nutzer hat beide Merges, Tag und GitHub-Release jeweils einzeln
freigegeben und die npm-Veroeffentlichung selbst ausgefuehrt. Diese Freigaben
gehoeren zu diesem abgeschlossenen Release und sind keine Freigabe fuer
spaetere Releases. Der Eintrag im Node-RED-Katalog zeigte bei der lesenden
Kontrolle am 31.12.2026 um 17:24 UTC `1.3.1`.

## Umfang

- Die drei Editor-Dialoge zeigen eine Umgebungsvariable wie `${BATCH_SIZE}` in
  einem Zahlenfeld und behalten sie beim Schliessen mit `Fertig`. Vorher war das
  Feld leer, und `Fertig` ueberschrieb die Variable mit einem leeren Wert.
  Nachgestellt mit `1.3.0` und `1.2.0`; aeltere Versionen wurden nicht geprueft.
- Dasselbe gilt fuer andere gespeicherte Werte, die der Browser nicht als Zahl
  annimmt, zum Beispiel `0x10`.
- Hilfe und README beschreiben Umgebungsvariablen in Zahlenfeldern.
- `lib/`, die JavaScript-Dateien in `nodes/`, oeffentliche Node-Typen, ImapFlow
  `^2.9.1`, Mailparser `^3.15.11` und die Mindestversionen Node.js `>=22.0.0` /
  Node-RED `>=4.0.0` sind gegenueber `1.3.0` unveraendert.

Hinweis fuer Bestandsnutzer: Das Update stellt eine bereits ueberschriebene
Variable nicht wieder her. Sie kommt ueber einen Import oder die Flow-Datei
zurueck in den Node.

Commits auf `main` seit dem letzten Stand vor diesem Release (`bbc3a89`):

| Commit | Inhalt | PR / Merge |
| --- | --- | --- |
| `6438c5d` | Korrektur der Dialoge, Hilfe, README, Changelog und Tests | PR #41, `d2ae614` |
| `4fc402b` | Version `1.3.1`, Changelog-Datum, Abschnitt in der Release-Checkliste | PR #42, `100e869` |
| `bdb4325` | RC-Pruefprotokoll 1.3.1 und Maintainer-Dokumente | PR #42, `100e869` |
| `6798fae` | Test des Maintainers im RC-Pruefprotokoll | PR #42, `100e869` |

Zwischen `v1.3.0` und `bbc3a89` lag nur die Dokumentation des Releases `1.3.0`
(PR #40). Nachtraege in diesem Dokument aendern den veroeffentlichten Tarball
und den Tag nicht.

## Veroeffentlichter Release-Tarball

- Datei: `compeso-node-red-contrib-imap-email-1.3.1.tgz`, erzeugt mit
  `npm pack` aus dem exportierten Tag `v1.3.1` (Merge-Commit `100e869`);
  unveraendert auf npm veroeffentlicht und als GitHub-Release-Asset angehaengt.
- SHA256: `32f3f17352ab82aed994a10148694d7211368f24e4fae468c1a59a2c0bc6388f`
- npm SHA1: `3e4f66191dca80988f37ea08ca0c58af2736d29d`
- npm Integrity: `sha512-eV6VhmxWmfpyh8iTdW0Db0HLlQHF6sgwD/DlSoIc3NH6dC4idJl4dxHxuxkP1x85M5LcTa4Tw3bsNF7ugUcrwQ==`
- 30 Dateien; 93.045 Bytes komprimiert, 352.036 Bytes entpackt.

Das vom Maintainer getestete Testpaket `1.3.1-rc.1` aus dem
[RC-Pruefprotokoll](VALIDATION_1_3_1_RC_DE.md) hat die SHA256
`721857d916a50876a53ab8d86ded491a64ea750e297cb32577fc0f998760b6b6`. Beide
Tarballs unterscheiden sich nur in der Versionsnummer in `package.json`; die
uebrigen 29 Dateien sind bytegleich. Der Test des Maintainers wird nicht als
neuer Test dieses Tarballs ausgegeben; die automatischen Pruefungen wurden fuer
ihn wiederholt.

## Validierung des Release-Tarballs

Umgebung: Node.js 26.12.1, macOS. Die ersten vier Zeilen liefen im exportierten
Stand des Tags `v1.3.1`.

| Pruefung | Ergebnis |
| --- | --- |
| `npm ci --engine-strict --no-audit --no-fund` | Erfolgreich |
| `npm audit --omit=dev` | 0 Schwachstellen |
| `npm test` | 385/385 Tests bestanden, keine uebersprungenen |
| `npm run pack:check` | 30 Dateien |
| `npm publish --dry-run` mit diesem Tarball | SHA1 wie oben |
| Registry-Paket als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Aufloesung ImapFlow 2.16.0, Mailparser 3.15.17, Nodemailer 11.4.1; Produktions-Audit ohne Befund |
| Isolierte Node-RED-4.1.18- und -5.0.10-Integration mit dem Registry-Paket | je 21/21 Tests bestanden |

Die Pruefung im echten Editor lief mit dem Testpaket `1.3.1-rc.1`, nicht mit dem
Registry-Paket; Umfang und Ergebnis stehen im
[RC-Pruefprotokoll 1.3.1](VALIDATION_1_3_1_RC_DE.md).

## Zuordnung zu Git und Veroeffentlichung

| Schritt | Nachweis |
| --- | --- |
| PRs | [#41](https://github.com/Harpau/node-red-contrib-imap-email/pull/41) und [#42](https://github.com/Harpau/node-red-contrib-imap-email/pull/42), beide am 31.12.2026 gemergt |
| Gepruefter PR-Head | `6798faee5d0a42052ad720392ebd5c4d3671cfaf` |
| Merge-Commit / Tag-Ziel | `100e869b50edf2a4d456757b98644b43a9b7bf9d`; annotierter Tag `v1.3.1` (Tag-Objekt `f3c025fd145ea109833c33a27756dee831ce3b90`); Git-Tree identisch mit dem geprueften PR-Head |
| PR-CI | [53005704203](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/53005704203), erfolgreich |
| Main-CI des Merge-Commits | [53006075111](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/53006075111), erfolgreich |
| Tag-CI | [53006584857](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/53006584857), erfolgreich |
| npm | [Paket](https://www.npmjs.com/package/@compeso/node-red-contrib-imap-email), Version `1.3.1`, Dist-Tag `latest`, veroeffentlicht 2026-12-31 17:19 UTC; SHA1 und Integrity wie oben |
| Registry-Tarball | Von der in den Registry-Metadaten genannten Adresse heruntergeladen: bytegleich zum Tarball aus dem Tag; README in den Registry-Metadaten bytegleich zur paketierten Datei |
| Registry-Installation | Frische Installation mit `--engine-strict` und neben Node-RED 4.1.18 und 5.0.10: jeweils alle 30 Dateien bytegleich zum Tarball aus dem Tag |
| GitHub-Release | [v1.3.1](https://github.com/Harpau/node-red-contrib-imap-email/releases/tag/v1.3.1), oeffentlich seit 2026-12-31 17:24 UTC, kein Prerelease; Tarball und `imap-email-1.3.1-SHA256SUMS.txt` angehaengt, wieder heruntergeladen und bytegleich zum Registry-Tarball |
| Node-RED-Katalog | [Eintrag](https://flows.nodered.org/node/@compeso/node-red-contrib-imap-email), lesende Kontrolle am 31.12.2026 um 17:24 und 17:27 UTC: `1.3.1`, alle drei Node-Typen gelistet, README mit dem Abschnitt zu Umgebungsvariablen. In der Sitzung, die diesen Nachweis erstellt hat, wurde kein Refresh ausgeloest; wie der Eintrag aktualisiert wurde, ist nicht festgestellt. Der Katalog-Feed `catalogue.json`, aus dem der Paletten-Manager liest, war bei dieser Kontrolle zuletzt um 09:47 UTC erzeugt, also vor der Veroeffentlichung, und zeigte noch `1.3.0` |

Hinweise zum Ablauf: Der Nutzer startete `npm publish` selbst mit dem Tarball aus
dem Tag. Die Registry nahm ihn um 17:17 UTC an (HTTP 202), antwortete auf
Abfragen aber zunaechst mit `404` und `latest` `1.3.0`; um 17:20 UTC waren
Paketdatei und Metadaten abrufbar.

## Grenzen

- Das Changelog-Datum `2026-12-31` entspricht dem Veroeffentlichungstag.
- Der Maintainer hat seinen Test mit `1.3.1-rc.1` in Node-RED 5.0.11 am
  31.12.2026 als erfolgreich gemeldet und danach die Release-Schritte
  freigegeben. Welche Punkte er geprueft hat, hat er nicht angegeben; Anmeldung,
  Empfang und einzelne ACK-Aktionen gelten durch diese Meldung nicht als einzeln
  nachgewiesen. Ob der Test als Provider-Abnahme gilt, hat er nicht ausdruecklich
  festgelegt.
- Keine lokale Pruefung unter Node.js 22.x/24.x; Nachweis nur ueber die CI.
- Die Katalogseite wurde am abgerufenen HTML geprueft, nicht am Bildschirm. Die
  Darstellung auf der npm-Webseite wurde nicht angesehen.
- Bekannt und nicht geaendert: In ein Zahlenfeld, das leer ist oder eine Zahl
  enthaelt, laesst der Browser keine Variable eintippen. Eine Variable in einer
  Checkbox-Einstellung wie `emitRaw` wird beim Schliessen des Dialogs zu `true`;
  das ist das Verhalten des Node-RED-Editors.
- Nicht entschieden: eine OAuth2-Token-Quelle zur Laufzeit und Dependabot-PR #34
  (Untergrenze fuer ImapFlow).
- Weiter offen aus `1.1.2`: ob das Parser-Verhalten an Mailparser gemeldet und
  ob fuer `1.1.1` ein Sicherheitshinweis veroeffentlicht wird.

Dieses Maintainer-Protokoll ist nicht Bestandteil des npm-Tarballs.
