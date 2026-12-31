# Release-Nachweis 1.3.0

Datum: 31.12.2026. Paket: `@compeso/node-red-contrib-imap-email`.
**Status: Release abgeschlossen.**
Version `1.3.0` ist auf npm als `latest` veroeffentlicht, Tag `v1.3.0` und der
GitHub-Release sind oeffentlich, die Installation aus der Registry ist
geprueft. Der Nutzer hat beide Merges, Tag und GitHub-Release jeweils einzeln
freigegeben und die npm-Veroeffentlichung selbst ausgefuehrt. Diese Freigaben
gehoeren zu diesem abgeschlossenen Release und sind keine Freigabe fuer
spaetere Releases. Der Eintrag im Node-RED-Katalog zeigte bei der lesenden
Kontrolle am 31.12.2026 um 08:29 UTC `1.3.0`.

## Umfang

- `msg.imap.delivery` von `imap email in` kennzeichnet eine Nachricht, die nach
  abgelaufener `Retry after ms` erneut ausgegeben wird: `redelivered` und
  `attempt`, auf Ausgang 1 und bei einzelnen Nachrichten auf Ausgang 2. Die
  Zaehlung liegt nur im Speicher, hoechstens 7 Tage und 120000 Eintraege pro
  Queue.
- `msg.email.addresses` liefert `from`, `to`, `cc`, `bcc` und `replyTo` als
  Listen von Name und Adresse. Die Textfelder bleiben.
- `msg.email.to`, `cc` und `bcc` enthalten alle Adressen, wenn eine Nachricht
  den Header mehrfach enthaelt; vorher war das Feld `undefined`.
- Die Editor-Dialoge sind in Abschnitte gegliedert, selten gebrauchte Grenzen
  eingeklappt. Bei einer Zahl ausserhalb des Bereichs nennt der Dialog den
  verwendeten Wert; der Node bleibt gueltig.
- Die beiden README-Verweise auf den Abschnitt "Connection Security" nennen die
  vollstaendige Adresse.
- Oeffentliche Node-Typen, ACK-Token, ImapFlow `^2.9.1`, Mailparser `^3.15.11`
  und die Mindestversionen Node.js `>=22.0.0` / Node-RED `>=4.0.0` sind
  gegenueber `1.2.0` unveraendert.

Aenderung fuer Bestandsnutzer: Der Editor markiert einen `imap email ack` Node
als ungueltig, wenn bei `move` oder `copy` der Zielordner fehlt oder wenn Flags
ungueltig oder widerspruechlich sind. Die Laufzeit hat diese Einstellungen schon
vorher abgelehnt.

Commits auf `main` seit dem letzten Stand vor diesem Release (`f794c74`):

| Commit | Inhalt | PR / Merge |
| --- | --- | --- |
| `3f0e792` | README-Verweise mit vollstaendiger Adresse | PR #38, `b3cdb83` |
| `86c6ae7` | Kennzeichen fuer Wiederzustellungen | PR #38, `b3cdb83` |
| `bc7ccee` | Korrektur fuer mehrfach vorhandene Adress-Header | PR #38, `b3cdb83` |
| `748ce38` | Adress-Header als Listen | PR #38, `b3cdb83` |
| `b46ac66` | Gegliederte und pruefende Editor-Dialoge | PR #38, `b3cdb83` |
| `29c55dc` | Version `1.3.0` als Kandidat | PR #38, `b3cdb83` |
| `6a66677` | RC-Pruefprotokoll 1.3.0 mit der Meldung des Maintainers | PR #38, `b3cdb83` |
| `2bd66dd` | Release-Datum 31.12.2026 im Changelog, Abschnitt in der Release-Checkliste | PR #39, `f62af85` |
| `76c1a7b` | Release-Stand mit diesem Datum im RC-Protokoll | PR #39, `f62af85` |

Zwischen `v1.2.0` und `f794c74` lag nur die Dokumentation des Releases `1.2.0`
(PR #37). Nachtraege in diesem Dokument aendern den veroeffentlichten Tarball
und den Tag nicht.

## Veroeffentlichter Release-Tarball

- Datei: `compeso-node-red-contrib-imap-email-1.3.0.tgz`, erzeugt mit
  `npm pack` aus dem exportierten Tag `v1.3.0` (Merge-Commit `f62af85`);
  unveraendert auf npm veroeffentlicht und als GitHub-Release-Asset angehaengt.
- SHA256: `9944b89068c6d1031b8e5e6e7966604c1e4be3c4a50e83cc7d8665417a4f4400`
- npm SHA1: `6a042b80936e6b56b5cf941874af4dc5a28fd02c`
- npm Integrity: `sha512-rnH0jA2X7vFymZFwpMCmtRdf9Oh/p/KdoqZzyB3FW8n/RdYllLyaGQCd6QiqeWlp5P+7vGim3Nj5+NWi/plIfg==`
- 30 Dateien; 91.927 Bytes komprimiert, 347.264 Bytes entpackt.

Das vom Maintainer getestete Testpaket `1.3.0-rc.1` aus dem
[RC-Pruefprotokoll](VALIDATION_1_3_0_RC_DE.md) hat die SHA256
`57a1e9e97d29057e8f1a76159799b9d36f6435654181318aa4800e9313dc3b8c`. Beide
Tarballs sind unterschiedliche Artefakte: Geaendert sind `package.json`
(Versionsnummer), `CHANGELOG.md` (Ueberschrift mit Release-Datum,
Kandidatenhinweis entfernt) und `docs/RELEASE_DE.md` (Abschnitt "Release 1.3.0"
und ein Verweis). Die uebrigen 27 Dateien sind bytegleich, darunter alles in
`lib/`, `nodes/` und `examples/` sowie das README. Der Test des Maintainers wird
nicht als neuer Test dieses Tarballs ausgegeben; die automatischen Pruefungen
wurden fuer ihn wiederholt.

## Validierung des Release-Tarballs

Umgebung: Node.js 26.12.1, macOS. Die ersten vier Zeilen liefen im exportierten
Stand des Tags `v1.3.0`.

| Pruefung | Ergebnis |
| --- | --- |
| `npm ci --engine-strict --no-audit --no-fund` | Erfolgreich |
| `npm audit --omit=dev` | 0 Schwachstellen |
| `npm test` | 378/378 Tests bestanden, keine uebersprungenen |
| `npm run pack:check` | 30 Dateien |
| `npm publish --dry-run` mit diesem Paketinhalt | SHA1 wie oben |
| Registry-Paket als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Aufloesung ImapFlow 2.15.3, Mailparser 3.15.17, Nodemailer 11.4.1; Produktions-Audit ohne Befund |
| Isolierte Node-RED-4.1.18- und -5.0.10-Integration mit dem Registry-Paket | je 20/20 Tests bestanden |

## Zuordnung zu Git und Veroeffentlichung

| Schritt | Nachweis |
| --- | --- |
| PRs | [#38](https://github.com/Harpau/node-red-contrib-imap-email/pull/38) und [#39](https://github.com/Harpau/node-red-contrib-imap-email/pull/39), beide am 31.12.2026 (MEZ) gemergt |
| Gepruefter PR-Head | `76c1a7bda2d1579b990f951bcd95f82848ea7b45` |
| Merge-Commit / Tag-Ziel | `f62af85d47ab1ec9c0c720f88da4fb3e144db86e`; annotierter Tag `v1.3.0` (Tag-Objekt `f8314a5d71555945697325e6a6e392f9e7472f22`); Git-Tree identisch mit dem geprueften PR-Head |
| PR-CI | [52916930019](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52916930019), erfolgreich |
| Main-CI des Merge-Commits | [52917089609](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52917089609), erfolgreich |
| Tag-CI | [52924604098](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52924604098), erfolgreich |
| npm | [Paket](https://www.npmjs.com/package/@compeso/node-red-contrib-imap-email), Version `1.3.0`, Dist-Tag `latest`, veroeffentlicht 2026-12-31 08:18 UTC; SHA1 und Integrity wie oben |
| Registry-Tarball | Von der in den Registry-Metadaten genannten Adresse heruntergeladen: bytegleich zum Tarball aus dem Tag; README in den Registry-Metadaten bytegleich zur paketierten Datei |
| Registry-Installation | Frische Installation mit `--engine-strict` und neben Node-RED 4.1.18 und 5.0.10: jeweils alle 30 Dateien bytegleich zum Tarball aus dem Tag |
| GitHub-Release | [v1.3.0](https://github.com/Harpau/node-red-contrib-imap-email/releases/tag/v1.3.0), oeffentlich seit 2026-12-31 08:27 UTC, kein Prerelease; Tarball und `imap-email-1.3.0-SHA256SUMS.txt` angehaengt, wieder heruntergeladen und bytegleich zum Registry-Tarball |
| Node-RED-Katalog | [Eintrag](https://flows.nodered.org/node/@compeso/node-red-contrib-imap-email), lesende Kontrolle am 31.12.2026: um 08:27 UTC noch `1.2.0`, um 08:29 UTC `1.3.0`, alle drei Node-Typen gelistet, README mit den neuen Nachrichtenfeldern, beide Verweise auf "Connection Security" mit vollstaendiger GitHub-Adresse und vorhandenem Ziel. In der Sitzung, die diesen Nachweis erstellt hat, wurde kein Refresh ausgeloest; wie der Eintrag aktualisiert wurde, ist nicht festgestellt. Der Katalog-Feed `catalogue.json`, aus dem der Paletten-Manager liest, war bei dieser Kontrolle zuletzt um 02:26 UTC erzeugt, also vor der Veroeffentlichung, und zeigte noch `1.2.0` |

Hinweise zum Ablauf: Der Nutzer meldete sich selbst bei npm an und startete
`npm publish` mit dem Tarball aus dem Tag. Die Registry nahm ihn um 08:16 UTC an
(HTTP 202), antwortete auf Abfragen aber zunaechst mit `404` und `latest`
`1.2.0`; um 08:22 UTC waren Paketdatei und Metadaten abrufbar.

## Grenzen

- Das Changelog-Datum `2026-12-31` entspricht dem Veroeffentlichungstag.
- Der Maintainer hat seinen Test mit `1.3.0-rc.1` in Node-RED 5.0.11 am
  30.12.2026 als erfolgreich gemeldet und am 31.12.2026 entschieden, dass er als
  Provider-Abnahme fuer `1.3.0` genuegt. Welche Punkte er geprueft hat, hat er
  nicht angegeben; Anmeldung, Empfang und einzelne ACK-Aktionen gelten durch
  diese Meldung nicht als einzeln nachgewiesen.
- Die Wiederzustellung ist mit simulierter Uhr getestet, nicht ueber eine real
  abgelaufene Frist.
- Keine lokale Pruefung unter Node.js 22.x/24.x; Nachweis nur ueber die CI.
- Die Darstellung des README im Katalog wurde am abgerufenen HTML geprueft,
  nicht am Bildschirm. Die Darstellung auf der npm-Webseite wurde nicht
  angesehen.
- Bekannt und nicht geaendert: Steht in einem Zahlenfeld eine Umgebungsvariable
  wie `${BATCH}`, zeigt der Dialog das Feld leer, und "Fertig" ueberschreibt
  den Wert.
- Nicht entschieden: eine OAuth2-Token-Quelle zur Laufzeit und Dependabot-PR #34
  (Untergrenze fuer ImapFlow).
- Weiter offen aus `1.1.2`: ob das Parser-Verhalten an Mailparser gemeldet und
  ob fuer `1.1.1` ein Sicherheitshinweis veroeffentlicht wird.

Dieses Maintainer-Protokoll ist nicht Bestandteil des npm-Tarballs.
