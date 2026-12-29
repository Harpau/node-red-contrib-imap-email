# Release-Nachweis 1.2.0

Datum: 29.12.2026. Paket: `@compeso/node-red-contrib-imap-email`.
**Status: Release abgeschlossen.**
Version `1.2.0` ist auf npm als `latest` veroeffentlicht, Tag `v1.2.0` und der
GitHub-Release sind oeffentlich, die Installation aus der Registry ist
geprueft. Der Nutzer hatte Push, Merge, Tag, npm-Veroeffentlichung und
GitHub-Release jeweils ausdruecklich und einzeln freigegeben. Diese
Freigaben gehoeren zu diesem abgeschlossenen Release und sind keine Freigabe
fuer spaetere Releases. Der Eintrag im Node-RED-Katalog zeigte bei der
lesenden Kontrolle am 29.12.2026 um 21:12 UTC `1.2.0`; wie er aktualisiert
wurde, ist nicht festgestellt (siehe Tabelle unten).

## Umfang

- Ein Fehler fuer einen vom Server abgelehnten Befehl enthaelt die Antwort des
  Servers: Node-Status, Warnungen, `msg.error.message` auf Ausgang 2 von
  `imap email in`, das Feld `error` der Statistik und `msg.imapAck.error`
  lauten zum Beispiel `Command failed: NO Mailbox doesn't exist` statt
  `Command failed`. `msg.error` traegt zusaetzlich `responseStatus`,
  `responseText` und `serverResponseCode`. Servertext bleibt einzeilig und ist
  auf 200 Zeichen begrenzt, im Node-Status auf 80. Eine abgelehnte Anmeldung
  bleibt ein festes `Authentication failed` ohne Servertext.
- Die Fehler fuer ein fehlendes oder ungueltiges ACK-Token sind englisch.
- `move` und `copy` scheitern nicht mehr an einem vorhandenen Zielordner, wenn
  der Server das `CREATE` ohne den Antwortcode `ALREADYEXISTS` ablehnt.
- Die Hilfe von `imap email in` beschreibt alle Felder auf Ausgang 1 und die
  Fehlernachricht auf Ausgang 2 mit ihren Fehlercodes; die Hilfe von
  `imap email ack` dokumentiert das Format von `msg.imap.ackAction`.
- Drei weitere Beispiel-Flows: Loeschen nach der Verarbeitung, Verschieben mit
  Fehlerordner und eine ACK-Aktion je Nachricht. Das Paket liefert damit vier
  Beispiele.
- Das README ist fuer Erstnutzer neu gegliedert; die Entwicklerhinweise stehen
  in `CONTRIBUTING.md` (nicht ausgeliefert). Die Paketbeschreibung ist gekuerzt.
- Oeffentliche Node-Typen, Einstellungen der Nodes, ImapFlow `^2.9.1`,
  Mailparser `^3.15.11` und die Mindestversionen Node.js `>=22.0.0` /
  Node-RED `>=4.0.0` sind gegenueber `1.1.2` unveraendert.

Aenderung fuer Bestandsnutzer: Der Fehlertext eines abgelehnten Befehls beginnt
weiter mit `Command failed`, ist aber laenger. Ein Flow, der den Text exakt
vergleicht, muss den Anfang pruefen; die Fehlercodes sind unveraendert.

Commits auf `main` seit dem letzten Stand vor diesem Release (`8ee826e`):

| Commit | Inhalt | PR / Merge |
| --- | --- | --- |
| `4b2ac21` | Antwort des Servers in Fehlermeldungen, englische Token-Fehler, Korrektur fuer vorhandene Zielordner, Tests | PR #33, `ddc915a` |
| `47bb7cf` | Hilfetexte der drei Nodes | PR #33, `ddc915a` |
| `b6b3414` | Drei weitere Beispiel-Flows, Tests fuer alle Beispiele | PR #33, `ddc915a` |
| `d18792c` | README fuer Erstnutzer, `CONTRIBUTING.md`, Paketbeschreibung | PR #33, `ddc915a` |
| `aedd0f2` | Version `1.2.0` als Kandidat | PR #33, `ddc915a` |
| `f41a2bc` | RC-Pruefprotokoll 1.2.0 mit dem Test des Maintainers | PR #35, `17c79c1` |
| `ebc8c18` | Release-Datum 29.12.2026 im Changelog, Abschnitt in der Release-Checkliste | PR #36, `9e16d99` |
| `bcc0103` | Release-Stand mit diesem Datum im RC-Protokoll | PR #36, `9e16d99` |

Zwischen `v1.1.2` und `8ee826e` lag nur die Dokumentation des Releases `1.1.2`
(PR #31 und #32); ausgeliefert aenderte sich dabei `docs/RELEASE_DE.md`. Die
Nachtraege in diesem Dokument nach der Veroeffentlichung aendern den
veroeffentlichten Tarball und den Tag nicht.

## Veroeffentlichter Release-Tarball

- Datei: `compeso-node-red-contrib-imap-email-1.2.0.tgz`, erzeugt mit
  `npm pack` aus dem exportierten Tag `v1.2.0` (Merge-Commit `9e16d99`);
  unveraendert auf npm veroeffentlicht und als GitHub-Release-Asset angehaengt.
- SHA256: `51d18420fe5539201597d66a3686db5992f51292d9a4ee2a6f0b453fea992245`
- npm SHA1: `da2f5a7a87402561fa9957af290e3bde3204d520`
- npm Integrity: `sha512-OSVZ8x5urZQm2GS1QxVrNr67NH61lO6/HHdPUOT5sN7OaFLbXfWzazEReCaN+qI0CyT51CsNq7LZpXghQkcAfA==`
- 30 Dateien; 86.629 Bytes komprimiert, 328.666 Bytes entpackt.

Das vom Maintainer getestete Testpaket `1.2.0-rc.1` aus dem
[RC-Pruefprotokoll](VALIDATION_1_2_0_RC_DE.md) hat die SHA256
`58f95f51bf126e78f29d2f49f90be8292617253796454fde4bc2aad70573ed4d`. Beide
Tarballs sind unterschiedliche Artefakte. Dateivergleich: alle 30 Pfade
identisch; geaendert sind `package.json` (Versionsnummer), `CHANGELOG.md`
(Ueberschrift mit Release-Datum, Kandidatenhinweis entfernt) und
`docs/RELEASE_DE.md` (Abschnitt "Release 1.2.0" und ein Verweis). Die uebrigen
27 Dateien, darunter alles in `lib/`, `nodes/` und `examples/`, das README und
`LICENSE`, sind bytegleich. Der Test des Maintainers wird deshalb nicht als
neuer Test dieses Tarballs ausgegeben; die automatischen Pruefungen wurden
fuer ihn wiederholt.

Der Kandidaten-Stand ohne Release-Datum (`cf358f7d…`) aus dem
RC-Pruefprotokoll ist ueberholt und nicht veroeffentlicht.

## Validierung des Release-Tarballs

Umgebung: Node.js 26.12.1, npm 11.20.0, macOS. Die ersten vier Zeilen liefen
im exportierten Stand des Tags `v1.2.0`.

| Pruefung | Ergebnis |
| --- | --- |
| `npm ci --engine-strict --no-audit --no-fund` | Erfolgreich; Lockfile-Aufloesung ImapFlow 2.15.0, Mailparser 3.15.15, Nodemailer 11.4.1 |
| `npm audit --omit=dev` | 0 Schwachstellen |
| `npm test` | 355/355 Tests bestanden, keine uebersprungenen |
| `npm run pack:check` | 30 Dateien |
| `npm publish --dry-run` mit diesem Tarball | SHA1 und Integrity wie oben |
| Registry-Paket als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Aufloesung ImapFlow 2.15.3, Mailparser 3.15.17, Nodemailer 11.4.1; Produktions-Audit ohne Befund |
| Isolierte Node-RED-4.1.18-Integration mit dem Registry-Paket | 20/20 Tests bestanden |
| Isolierte Node-RED-5.0.10-Integration mit dem Registry-Paket | 20/20 Tests bestanden |

Die GitHub-CI hat den Release-Stand auf Node.js 22.0.0, 22.x, 24.x und 26.x
geprueft: PR-#36-Lauf auf `bcc0103`, Main-Lauf und Tag-Lauf auf `9e16d99`,
jeweils erfolgreich einschliesslich Produktions-Audit, Paketpruefung und
Node-RED-Integration gegen 4.1.18 und 5.0.10 (Links in der Tabelle unten).

## Zuordnung zu Git und Veroeffentlichung

| Schritt | Abgeschlossener Nachweis |
| --- | --- |
| PR | [#36](https://github.com/Harpau/node-red-contrib-imap-email/pull/36), am 29.12.2026 gemergt |
| Gepruefter PR-Head | `bcc01030c8229ad1244a68711e231ba60b592178` |
| Merge-Commit / Tag-Ziel | `9e16d998a634949bdc294bc1b6b81a367d9cc433`; annotierter Tag `v1.2.0` (Tag-Objekt `14d1d61f19313c60b198c278faa30c5a21dd7b0c`); Git-Tree identisch mit dem geprueften PR-Head |
| PR-CI | [52584526299](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52584526299), erfolgreich |
| Main-CI des Merge-Commits | [52605279300](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52605279300), erfolgreich |
| Tag-CI | [52605756889](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52605756889), erfolgreich |
| npm | [Paket](https://www.npmjs.com/package/@compeso/node-red-contrib-imap-email), Version `1.2.0`, Dist-Tag `latest`, veroeffentlicht 2026-12-29 20:26 UTC; SHA1 und Integrity wie oben |
| Registry-Tarball | Von der in den Registry-Metadaten genannten Adresse heruntergeladen: SHA256 identisch, bytegleich zum Tarball aus dem Tag; README in den Registry-Metadaten bytegleich zur paketierten Datei |
| Registry-Installation | Frische Installation mit `--engine-strict`: ImapFlow 2.15.3, Mailparser 3.15.17, Nodemailer 11.4.1; alle 30 Dateien bytegleich zum Tarball aus dem Tag; Produktions-Audit ohne Befund; neben Node-RED 4.1.18 und neben Node-RED 5.0.10 je 20/20 Integrationstests |
| GitHub-Release | [v1.2.0](https://github.com/Harpau/node-red-contrib-imap-email/releases/tag/v1.2.0), oeffentlich seit 2026-12-29 21:10 UTC, kein Prerelease; Tarball und `imap-email-1.2.0-SHA256SUMS.txt` angehaengt, wieder heruntergeladen und bytegleich zum Registry-Tarball; die Notes enthalten die Registry-Nachweise |
| Node-RED-Katalog | [Eintrag](https://flows.nodered.org/node/@compeso/node-red-contrib-imap-email), lesende Kontrolle am 29.12.2026 um 21:12 UTC: Version `1.2.0`, als 45 Minuten zuvor aktualisiert markiert, alle drei Node-Typen gelistet, README in der neuen Gliederung (Quick Start, Message Reference, Provider Notes, Troubleshooting) mit vier Tabellen und ohne uebrig gebliebenes Markdown. In der Sitzung, die diesen Nachweis erstellt hat, wurde kein Refresh ausgeloest; ob der Maintainer ihn ausgeloest oder die Flow Library den Eintrag selbst uebernommen hat, ist nicht festgestellt. Der Katalog-Feed `catalogue.json`, aus dem der Paletten-Manager liest, war bei dieser Kontrolle zuletzt um 18:43 UTC erzeugt, also vor der Veroeffentlichung, und zeigte noch `1.1.2` |

Hinweise zum Ablauf: `npm whoami` meldete vor der Veroeffentlichung einen
angemeldeten Zugang, und `npm publish --dry-run` lief mit dem Tarball sauber
durch. Nach der Erfahrung bei `1.1.2` (verfallene Web-Authentifizierung in
einer nicht-interaktiven Sitzung) startete der Nutzer `npm publish` mit diesem
Tarball selbst und schloss die Authentifizierung ab. Die Registry fuehrte die
Version ab 20:26 UTC; eine Abfrage unmittelbar davor zeigte noch `1.1.2`. Die
Paketdatei war knapp fuenf Minuten spaeter abrufbar und antwortete bis dahin
mit `404`.

## Grenzen

- Das Changelog-Datum `2026-12-29` entspricht dem Veroeffentlichungstag.
- Der Test des Maintainers lief mit dem Testpaket `1.2.0-rc.1` in Node-RED
  5.0.11 mit ImapFlow 2.9.1 und deckte das Upgrade einer bestehenden
  Installation, den Fehlertext bei einem nicht vorhandenen Ordner, ACK `move`
  in einen vorhandenen Ordner, die Beispiele im Import-Menue und den neuen
  Hilfe-Abschnitt ab. Nicht geprueft: ACK `copy`, `flag` und `delete` mit
  dieser Version, eine falsche Anmeldung, ueberschrittene Parser- und
  Groessengrenzen, ein Account ohne TLS, partielle Fehler, Throttling und das
  Ausfuehren der drei neuen Beispiel-Flows. Der Maintainer hat Tag und
  Veroeffentlichung in Kenntnis dieses Umfangs freigegeben; eine gesonderte
  Entscheidung, ob der Test als Provider-Abnahme nach Abschnitt 5 der
  Release-Checkliste gilt, gibt es nicht.
- Welche Antwort der Server des Maintainers auf das `CREATE` eines vorhandenen
  Ordners gibt, ist nicht festgestellt; die Erkennung ohne `ALREADYEXISTS`
  ist durch einen automatischen Test belegt.
- Der echte Editor wurde nur in Node-RED 5.0.10 geprueft, nicht in 4.1.18.
- Keine lokale Pruefung unter Node.js 22.x/24.x; Nachweis nur ueber die CI.
- Die Darstellung des README im Katalog wurde am abgerufenen HTML geprueft,
  nicht am Bildschirm. Die beiden seiteninternen Verweise auf
  `#connection-security` haben dort kein Ziel, weil die Ueberschriften im
  Katalog keine Anker tragen; auf GitHub funktionieren sie. Die Darstellung
  auf der npm-Webseite wurde nicht angesehen.
- Dependabot-PR #34 (ImapFlow im Lockfile und als Untergrenze) ist offen und
  seine CI rot, weil ein Test die Untergrenze `^2.9.1` festhaelt; nicht
  entschieden.
- Weiter offen aus `1.1.2`: ob das Parser-Verhalten an Mailparser gemeldet und
  ob fuer `1.1.1` ein Sicherheitshinweis veroeffentlicht wird.
- `connected` der Startpruefung bestaetigt weiterhin nur die letzte
  akzeptierte authentifizierte Sitzung; partielle Loeschfehler werden nicht
  zurueckgerollt (siehe [KNOWN_ISSUES.md](../../docs/KNOWN_ISSUES.md)).

Dieses Maintainer-Protokoll ist nicht Bestandteil des npm-Tarballs.
