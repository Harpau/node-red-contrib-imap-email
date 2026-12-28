# Release-Nachweis 1.1.2

Datum: 28.12.2026. Paket: `@compeso/node-red-contrib-imap-email`.
**Status: Release abgeschlossen.**
Version `1.1.2` ist auf npm als `latest` veroeffentlicht, Tag `v1.1.2` und der
GitHub-Release sind oeffentlich, die Installation aus der Registry ist
geprueft. Der Nutzer hatte Push, Merge, Tag, npm-Veroeffentlichung und
GitHub-Release jeweils ausdruecklich und einzeln freigegeben. Diese
Freigaben gehoeren zu diesem abgeschlossenen Release und sind keine Freigabe
fuer spaetere Releases. Der Node-RED-Katalog wurde am 28.12.2026 vom Nutzer
ueber die Flow Library aktualisiert und zeigt `1.1.2`.

## Umfang

- `imap email in` parst Nachrichten in einem Worker-Thread mit Zeitgrenze
  (`Parse time ms`, Standard 30 s, ab Download-Ende und Bereitmeldung des
  Threads), Heap-Grenze (`Parse memory MB`, Standard 256) und fester
  Startgrenze von 30 s. Eine Nachricht, deren Parsen nicht endet oder sehr viel
  Zeit oder Speicher braucht, haelt den Node nicht mehr an und blockiert die
  Node-RED-Laufzeit nicht mehr; sie geht mit `IMAP_EMAIL_PARSE_TIMEOUT`,
  `IMAP_EMAIL_PARSE_MEMORY` oder `IMAP_EMAIL_PARSE_FAILED` und ACK-Token auf
  Ausgang 2.
- Neue Input-Nodes und Flows ohne gespeicherten Wert begrenzen Nachrichten auf
  50 MB (`IMAP_EMAIL_MESSAGE_TOO_LARGE`); ein gespeichertes `Max bytes = 0`
  bleibt unbegrenzt.
- Ein Account ohne TLS verlangt `STARTTLS`. Die neue Option `Unencrypted`
  erlaubt eine unverschluesselte Verbindung ausdruecklich. Das ist eine bewusste
  Verhaltensaenderung fuer bestehende Accounts ohne TLS an einem Server ohne
  `STARTTLS`.
- Laufzeitanforderung Mailparser `^3.15.11` wegen der Advisories in domutils
  `<= 4.0.2` (GHSA-42h4-gpjh-8xhf, GHSA-qx47-vpjg-465w, GHSA-f3vc-4w2g-4762,
  GHSA-5pwf-qwq7-cwxj, GHSA-pvqx-4ghw-x6gp, GHSA-67qx-9g9r-35qr), transitiv
  ueber html-to-text und htmlparser2. ImapFlow `^2.9.1` und die Mindestversionen
  Node.js `>=22.0.0` / Node-RED `>=4.0.0` bleiben.
- Nodes, die eine fruehere Version gespeichert hat, bleiben im Editor gueltig;
  eine leer gespeicherte Zahl verwendet ihren Standardwert.
- Ein Config-Node eines anderen Typs als Account beendet den Node-RED-Prozess
  nicht mehr; beide Nodes melden `invalid account`.

Commits auf `main` seit dem letzten Stand vor diesem Release (`b6fc5b2`):

| Commit | Inhalt | PR / Merge |
| --- | --- | --- |
| `c460b04` | Parser-Worker mit Grenzen, Standardgrenze fuer die Nachrichtengroesse, STARTTLS-Pflicht, Schutz bei falschem Config-Node | PR #25, `8a3ff14` |
| `03a4a61` | Lockfile: Mailparser 3.15.15, Nodemailer 11.4.1 | PR #25, `8a3ff14` |
| `e8c916e` | Laufzeitanforderung Mailparser `^3.15.11` | PR #25, `8a3ff14` |
| `5876284` | Integrationstest: Zeitfenster der langsamen Startpruefung | PR #25, `8a3ff14` |
| `ed5d816` | Parser-Frist ab Bereitmeldung des Threads, eigene Startgrenze | PR #25, `8a3ff14` |
| `0ebe488` | Version `1.1.2`, Changelog, Release-Dokumente, RC-Protokoll | PR #26, `2f7d529` |
| `03e6fde` | Nodes aus `1.1.1` bleiben nach dem Upgrade gueltig; leere Zahlen verwenden den Standardwert | PR #28, `722f275` |
| `7b9ba5f` | Upgrade-Befund und korrigierter Stand im RC-Protokoll | PR #28, `722f275` |
| `01fd74f`, `7e053c4` | Testpaket-Regel in `AGENTS.md` | PR #27, `a9c4128` |
| `8181e04` | Provider-Abnahme des Testpakets dokumentiert | PR #29, `b23583f` |
| `97d1a7e` | Release-Datum 28.12.2026 in Changelog und Release-Checkliste | PR #30, `097f148` |
| `37b7f55` | Release-Stand mit diesem Datum im RC-Protokoll | PR #30, `097f148` |

Zwischen `v1.1.1` und `b6fc5b2` lagen nur Dokumentation, CI, Dependabot und
Lockfile-Aktualisierungen (PR #12 bis #22); ausgeliefert aenderten sich dabei
`README.md`, `docs/KNOWN_ISSUES.md` und `docs/RELEASE_DE.md`. Die Nachtraege
in diesem Dokument nach der Veroeffentlichung aendern den veroeffentlichten
Tarball und den Tag nicht.

## Veroeffentlichter Release-Tarball

- Datei: `compeso-node-red-contrib-imap-email-1.1.2.tgz`, erzeugt mit
  `npm pack` aus dem exportierten Tag `v1.1.2` (Merge-Commit `097f148`);
  unveraendert auf npm veroeffentlicht und als GitHub-Release-Asset angehaengt.
- SHA256: `46d950676d3a86150530c4f9ba761db69007c21820a32034d20c4b829af0e1e9`
- npm SHA1: `48c33db51f6b2c3eb45b85b8774cb8445ada3a68`
- npm Integrity: `sha512-FEECep3NH6FEI9yC5YhKgNCf3k50fcamyLnYdsm3PmN9vmihKMgmmEp+OIjMxW073Z3V6r1h7OWmIHDSiuEL3g==`
- 27 Dateien; 77.365 Bytes komprimiert, 287.411 Bytes entpackt.

Das provider-gepruefte Testpaket `1.1.2-rc.2` aus dem
[RC-Pruefprotokoll](VALIDATION_1_1_2_RC_DE.md) hat die SHA256
`f3f6e4da599c9e983170b80aff2a8f6f2019b2700c4aaf1488bb08569a10bb47`. Beide
Tarballs sind unterschiedliche Artefakte. Dateivergleich: alle 27 Pfade
identisch; geaendert ist je eine Zeile in `package.json` (Versionsnummer),
`CHANGELOG.md` und `docs/RELEASE_DE.md` (Release-Datum). Die uebrigen 24
Dateien, darunter alles in `lib/` und `nodes/`, das Beispiel und `LICENSE`,
sind bytegleich. Die Provider-Abnahme wird deshalb nicht als neuer Test dieses
Tarballs ausgegeben; die automatischen Pruefungen wurden fuer ihn wiederholt.

Der erste Kandidat (`add83a91…`) und der Zwischenstand mit Datum 27.12.2026
(`5852fe9b…`) aus dem RC-Pruefprotokoll sind ueberholt und nicht
veroeffentlicht.

## Validierung des Release-Tarballs

Umgebung: Node.js 26.12.1, npm 11.20.0, macOS. Die ersten vier Zeilen liefen
im exportierten Stand des Tags `v1.1.2`.

| Pruefung | Ergebnis |
| --- | --- |
| `npm ci --engine-strict --no-audit --no-fund` | Erfolgreich |
| `npm audit --omit=dev` | 0 Schwachstellen |
| `npm test` | 314/314 Tests bestanden, keine uebersprungenen |
| `npm run pack:check` | 27 Dateien |
| `npm publish --dry-run` mit diesem Tarball | SHA1 und Integrity wie oben |
| Registry-Paket als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Aufloesung ImapFlow 2.15.2, Mailparser 3.15.15, Nodemailer 11.4.1; Produktions-Audit ohne Befund |
| Isolierte Node-RED-4.1.18-Integration mit dem Registry-Paket | 20/20 Tests bestanden |
| Isolierte Node-RED-5.0.10-Integration mit dem Registry-Paket | 20/20 Tests bestanden |

Die GitHub-CI hat den Release-Stand auf Node.js 22.0.0, 22.x, 24.x und 26.x
geprueft: PR-#30-Lauf auf `37b7f55`, Main-Lauf und Tag-Lauf auf `097f148`,
jeweils erfolgreich einschliesslich Produktions-Audit, Paketpruefung und
Node-RED-Integration gegen 4.1.18 und 5.0.10 (Links in der Tabelle unten).

## Zuordnung zu Git und Veroeffentlichung

| Schritt | Abgeschlossener Nachweis |
| --- | --- |
| PR | [#30](https://github.com/Harpau/node-red-contrib-imap-email/pull/30), am 28.12.2026 gemergt |
| Gepruefter PR-Head | `37b7f552d9b6f6d6f6c171377a04d5ccd45e2ddc` |
| Merge-Commit / Tag-Ziel | `097f148798506fe7927df5b9b154ff1b5ef12ae4`; annotierter Tag `v1.1.2` (Tag-Objekt `faab9105e0e5d589d4441e629ad58cdcd5da097a`); Git-Tree identisch mit dem geprueften PR-Head |
| PR-CI | [52256045815](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52256045815), erfolgreich |
| Main-CI des Merge-Commits | [52257869892](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52257869892), erfolgreich |
| Tag-CI | [52258245466](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52258245466), erfolgreich |
| npm | [Paket](https://www.npmjs.com/package/@compeso/node-red-contrib-imap-email), Version `1.1.2`, Dist-Tag `latest`, veroeffentlicht 2026-12-28 09:25 UTC; SHA1 und Integrity wie oben |
| Registry-Tarball | Per `npm pack @compeso/node-red-contrib-imap-email@1.1.2` heruntergeladen: SHA256 identisch, bytegleich zum Tarball aus dem Tag; README in den Registry-Metadaten bytegleich zur paketierten Datei |
| Registry-Installation | Frische Installation mit `--engine-strict`: ImapFlow 2.15.2, Mailparser 3.15.15, Nodemailer 11.4.1; alle 27 Dateien bytegleich zum Tarball aus dem Tag; Produktions-Audit ohne Befund; neben Node-RED 4.1.18 und neben Node-RED 5.0.10 je 20/20 Integrationstests |
| GitHub-Release | [v1.1.2](https://github.com/Harpau/node-red-contrib-imap-email/releases/tag/v1.1.2), oeffentlich seit 2026-12-28 09:33 UTC, kein Prerelease; Tarball und `imap-email-1.1.2-SHA256SUMS.txt` angehaengt, wieder heruntergeladen und bytegleich zum Registry-Tarball; die Notes enthalten die Registry-Nachweise |
| Node-RED-Katalog | [Eintrag](https://flows.nodered.org/node/@compeso/node-red-contrib-imap-email), vom Nutzer angemeldet per `request refresh` aktualisiert; lesende Kontrolle am 28.12.2026 um 09:48 UTC nach dem Refresh: Version `1.1.2`, Eintrag als 22 Minuten zuvor aktualisiert markiert, alle drei Node-Typen gelistet, README mit den neuen Einstellungen. Vor dem Refresh zeigte der Eintrag noch `1.1.1`. Der Katalog-Feed `catalogue.json`, aus dem der Paletten-Manager liest, war bei dieser Kontrolle zuletzt um 08:49 UTC erzeugt, also vor der Veroeffentlichung, und zeigte noch `1.1.1` |

Hinweise zum Ablauf: `npm whoami` meldete vor der Veroeffentlichung einen
angemeldeten Zugang. Der erste `npm publish` aus einer nicht-interaktiven
Sitzung scheiterte vor dem Upload mit `EOTP` (Web-Authentifizierung
erforderlich). Zwei Anlaeufe in einem Terminal-Tab warteten auf die
Web-Authentifizierung und endeten nach etwa fuenf Minuten ohne Upload mit
`404` auf die Anmeldeabfrage. Der Nutzer startete denselben Befehl mit
demselben Tarball selbst und schloss die Authentifizierung ab; die Registry
nahm den Upload an. Sie fuehrte die Version ab 09:25 UTC; die
Paketdatei war etwa viereinhalb Minuten spaeter abrufbar und antwortete bis
dahin mit `404`.

## Grenzen

- Das Changelog-Datum `2026-12-28` entspricht dem Veroeffentlichungstag.
- Die Provider-Abnahme lief mit dem Testpaket `1.1.2-rc.2` in Node-RED 5.0.11
  mit ImapFlow 2.9.1 und deckte den Abruf mit und ohne Anhang sowie ACK `flag`
  (`\Seen`) und `delete` ab. Nicht geprueft: ACK `copy` und `move`,
  ausdruecklich eine HTML-Nachricht, ein Account ohne TLS, Fehlanmeldung,
  ueberschrittene Parser- und Groessengrenzen, partielle Fehler und Throttling.
- Der echte Editor wurde nur in Node-RED 5.0.10 mit einem Flow aus `1.1.1`
  geprueft, nicht in 4.1.18.
- Keine lokale Pruefung unter Node.js 22.x/24.x; Nachweis nur ueber die CI.
- Die Version ist als Patch nummeriert, obwohl sie neue Einstellungen und eine
  bewusste Verhaltensaenderung enthaelt; das RC-Pruefprotokoll vermerkt die
  Einordnung als Entscheidung des Maintainers.
- Der Worker grenzt die beiden ausloesenden Nachrichtenformen ein, behebt sie
  aber nicht; sie verhalten sich mit Mailparser 3.15.15 unveraendert. Ob das
  Verhalten an Mailparser gemeldet und ob fuer `1.1.1` ein Sicherheitshinweis
  veroeffentlicht wird, hat der Maintainer nicht entschieden.
- `connected` der Startpruefung bestaetigt weiterhin nur die letzte
  akzeptierte authentifizierte Sitzung; partielle Loeschfehler werden nicht
  zurueckgerollt (siehe [KNOWN_ISSUES.md](../../docs/KNOWN_ISSUES.md)).

Dieses Maintainer-Protokoll ist nicht Bestandteil des npm-Tarballs.
