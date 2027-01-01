# Release-Nachweis 1.3.2

Datum: 01.01.2027. Paket: `@compeso/node-red-contrib-imap-email`.
**Status: Release abgeschlossen.**
Version `1.3.2` ist auf npm als `latest` veroeffentlicht, Tag `v1.3.2` und der
GitHub-Release sind oeffentlich, die Installation aus der Registry ist
geprueft. Der Nutzer hat beide Merges, Tag und GitHub-Release jeweils einzeln
freigegeben und die npm-Veroeffentlichung selbst ausgefuehrt. Diese Freigaben
gehoeren zu diesem abgeschlossenen Release und sind keine Freigabe fuer
spaetere Releases. Der Eintrag im Node-RED-Katalog zeigte bei der lesenden
Kontrolle am 01.01.2027 um 16:50 UTC `1.3.2`.

## Umfang

- Laufzeitanforderung ImapFlow `^2.15.2` statt `^2.9.1`. ImapFlow vor `2.15.2`
  baut aus einer kurzen Serverantwort, die Milliarden Nachrichten nennt, eine
  UID-Liste auf. Eine solche Antwort auf das COPY oder MOVE von
  `imap email ack` blockierte den Node-RED-Prozess fuer Sekunden und belegte
  Gigabytes Speicher oder beendete ihn. Nachgestellt mit ImapFlow `2.9.1` und
  `2.15.0`; mit `2.15.2` tritt es nicht mehr auf.
- Die Release-Notes von ImapFlow nennen `2.15.2` ein Sicherheits-Release und
  ausserdem VANISHED- und ESEARCH-Antworten. Eine Advisory ist dazu nicht
  veroeffentlicht.
- Neu ist ein Bibliotheksvertragstest: Eine uebergrosse COPYUID-Antwort baut
  keine UID-Map auf, und ACK `copy` und `move` gelingen damit.
- `docs/KNOWN_ISSUES.md` nennt den neuen ImapFlow-Bereich und die
  ImapFlow-Version des Repository-Lockfiles.
- `lib/`, `nodes/`, `examples/`, das README, oeffentliche Node-Typen, Mailparser
  `^3.15.11` und die Mindestversionen Node.js `>=22.0.0` / Node-RED `>=4.0.0`
  sind gegenueber `1.3.1` unveraendert.

Hinweis fuer Bestandsnutzer: Das Update ersetzt ein aelteres ImapFlow. Fruehere
Updates behielten das installierte ImapFlow, solange es zu `^2.9.1` passte; eine
Installation, die mit `1.1.1` begann, konnte deshalb bis zu diesem Update
ImapFlow `2.9.1` verwenden. Eine neue Installation loeste bereits ein aktuelles
ImapFlow auf.

Commits auf `main` seit dem letzten Stand vor diesem Release (`d934e79`):

| Commit | Inhalt | PR / Merge |
| --- | --- | --- |
| `990130a` | Version `1.3.2`, ImapFlow `^2.15.2`, Lockfile, Metadaten- und Vertragstest | PR #44, `d63ceff` |
| `716fab8` | Changelog-Eintrag des Kandidaten, `docs/KNOWN_ISSUES.md` | PR #44, `d63ceff` |
| `aa5527c` | RC-Pruefprotokoll 1.3.2 mit Nachstellung und Upgrade-Test, `AGENTS.md` | PR #44, `d63ceff` |
| `e32500e` | Test des Maintainers im RC-Pruefprotokoll | PR #44, `d63ceff` |
| `e085189` | Changelog-Datum, Abschnitt in der Release-Checkliste, Maintainer-Dokumente | PR #45, `782763b` |
| `3d31a4f` | Release-Stand im RC-Pruefprotokoll | PR #45, `782763b` |

Zwischen `v1.3.1` und `d934e79` lagen die Dokumentation des Releases `1.3.1`
(PR #43) und der Dependabot-PR #34, der das Repository-Lockfile von ImapFlow
`2.15.0` auf `2.15.2` hob. Das Lockfile wird nicht ausgeliefert. Nachtraege in
diesem Dokument aendern den veroeffentlichten Tarball und den Tag nicht.

## Veroeffentlichter Release-Tarball

- Datei: `compeso-node-red-contrib-imap-email-1.3.2.tgz`, erzeugt mit
  `npm pack` aus dem exportierten Tag `v1.3.2` (Merge-Commit `782763b`);
  unveraendert auf npm veroeffentlicht und als GitHub-Release-Asset angehaengt.
- SHA256: `d2b663f68bca4a2b811c23441f8f45cb4c2eda922b068753e7733437598ba343`
- npm SHA1: `b21895d81f431c300a96fb9a0b0ede0eb5d12fc5`
- npm Integrity: `sha512-6G0WKD/DEAt3WT6MDi+fiDCOzpwif7nUdNPpObOMRnZCBbSySnIdyhlytYtvupBwSRtiX+8WGlHs01iYmifM0A==`
- 30 Dateien; 93.887 Bytes komprimiert, 355.493 Bytes entpackt.

Das vom Maintainer getestete Testpaket `1.3.2-rc.1` aus dem
[RC-Pruefprotokoll](VALIDATION_1_3_2_RC_DE.md) hat die SHA256
`bd5fad6ab9208689fc2f3d871df93ea6cf5841b2fb2b010a1ff9530e0f484da2`. Beide
Tarballs unterscheiden sich in drei Dateien: der Versionsnummer in
`package.json`, der Ueberschrift des Changelog-Eintrags samt entferntem
Kandidatenhinweis in `CHANGELOG.md` und den Ergaenzungen in
`docs/RELEASE_DE.md`. Die uebrigen 27 Dateien sind bytegleich. Der Test des
Maintainers wird nicht als neuer Test dieses Tarballs ausgegeben; die
automatischen Pruefungen wurden fuer ihn wiederholt.

## Validierung des Release-Tarballs

Umgebung: Node.js 26.12.1, macOS. Die ersten vier Zeilen liefen im exportierten
Stand des Tags `v1.3.2`.

| Pruefung | Ergebnis |
| --- | --- |
| `npm ci --engine-strict --no-audit --no-fund` | Erfolgreich; Aufloesung ImapFlow 2.15.2, Mailparser 3.15.15, Nodemailer 11.4.1 |
| `npm audit --omit=dev` | 0 Schwachstellen |
| `npm test` | 386/386 Tests bestanden, keine uebersprungenen |
| `npm run pack:check` | 30 Dateien, SHA1 wie oben |
| `npm publish --dry-run` mit diesem Tarball | SHA1 und Integrity wie oben |
| Registry-Paket als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Aufloesung ImapFlow 2.16.0, Mailparser 3.15.17, Nodemailer 11.4.1; Produktions-Audit ohne Befund |
| Isolierte Node-RED-4.1.18- und -5.0.10-Integration mit dem Registry-Paket | je 21/21 Tests bestanden, mit ImapFlow 2.16.0 |

Der Bibliotheksvertragstest fuer die uebergrosse COPYUID-Antwort gehoert zu den
386 Tests und lief mit ImapFlow 2.15.2. Gegen ImapFlow `2.15.0` blieb derselbe
Test haengen und wurde nach mehr als sechs Minuten beendet; Nachstellung und
Upgrade-Test stehen im [RC-Pruefprotokoll 1.3.2](VALIDATION_1_3_2_RC_DE.md). Der
Test an einem echten Postfach lief mit dem Testpaket `1.3.2-rc.1`, nicht mit
dem Registry-Paket.

## Zuordnung zu Git und Veroeffentlichung

| Schritt | Nachweis |
| --- | --- |
| PRs | [#44](https://github.com/Harpau/node-red-contrib-imap-email/pull/44) und [#45](https://github.com/Harpau/node-red-contrib-imap-email/pull/45), beide am 01.01.2027 gemergt |
| Gepruefter PR-Head | `3d31a4f18b9e7b11be81de1b1eab95a697ec33f9` |
| Merge-Commit / Tag-Ziel | `782763b631cf53162694f992f361b02b721991c9`; annotierter Tag `v1.3.2` (Tag-Objekt `e3b062f3b58685e6097de953560be6d1da7559ed`); Git-Tree identisch mit dem geprueften PR-Head |
| PR-CI | [53145780594](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/53145780594), erfolgreich |
| Main-CI des Merge-Commits | [53146012238](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/53146012238), erfolgreich |
| Tag-CI | [53146479537](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/53146479537), erfolgreich |
| npm | [Paket](https://www.npmjs.com/package/@compeso/node-red-contrib-imap-email), Version `1.3.2`, Dist-Tag `latest`, veroeffentlicht 2027-01-01 14:11 UTC; SHA1 und Integrity wie oben; Abhaengigkeiten ImapFlow `^2.15.2` und Mailparser `^3.15.11` |
| Registry-Tarball | Von der in den Registry-Metadaten genannten Adresse heruntergeladen: bytegleich zum Tarball aus dem Tag; README in den Registry-Metadaten bytegleich zur paketierten Datei |
| Registry-Installation | Frische Installation mit `--engine-strict` und neben Node-RED 4.1.18 und 5.0.10: jeweils alle 30 Dateien bytegleich zum Tarball aus dem Tag |
| GitHub-Release | [v1.3.2](https://github.com/Harpau/node-red-contrib-imap-email/releases/tag/v1.3.2), oeffentlich seit 2027-01-01 16:47 UTC, kein Prerelease; Tarball und `imap-email-1.3.2-SHA256SUMS.txt` angehaengt, wieder heruntergeladen und bytegleich zum Registry-Tarball |
| Node-RED-Katalog | [Eintrag](https://flows.nodered.org/node/@compeso/node-red-contrib-imap-email), lesende Kontrolle am 01.01.2027 um 16:50 UTC: `1.3.2`, alle drei Node-Typen gelistet. In der Sitzung, die diesen Nachweis erstellt hat, wurde kein Refresh ausgeloest; wie der Eintrag aktualisiert wurde, ist nicht festgestellt. Der Katalog-Feed `catalogue.json`, aus dem der Paletten-Manager liest, war bei dieser Kontrolle zuletzt um 12:35 UTC erzeugt, also vor der Veroeffentlichung, und zeigte noch `1.3.1` |

Hinweise zum Ablauf: Die gespeicherte npm-Anmeldung auf dem Rechner des Nutzers
war nicht mehr gueltig. Der Nutzer meldete sich mit `npm login` neu an und
startete `npm publish` selbst mit dem Tarball aus dem Tag. Die Registry nennt
als Veroeffentlichungszeit 14:11 UTC; bis dahin zeigten Abfragen `latest`
`1.3.1`, und die Paketdatei antwortete bis 14:15 UTC mit `404`.

## Grenzen

- Das Changelog-Datum `2027-01-01` entspricht dem Veroeffentlichungstag.
- Der Maintainer hat mit `1.3.2-rc.1` in Node-RED 5.0.11 am 01.01.2027 Upload
  ueber den Paletten-Manager, Anmeldung, Abruf sowie ACK `flag`, `copy`, `move`
  und `delete` als erfolgreich gemeldet und danach die Release-Schritte
  freigegeben. Eine falsche Anmeldung gehoerte nicht zu den Punkten. Ob der Test
  als Provider-Abnahme gilt, hat er nicht ausdruecklich festgelegt.
- In der Installation des Maintainers lag bei der lesenden Kontrolle am
  01.01.2027 weiter das Testpaket `1.3.2-rc.1` mit ImapFlow 2.16.0, nicht das
  Registry-Paket.
- Nachgestellt ist nur die COPYUID-Antwort. VANISHED- und ESEARCH-Antworten und
  die Aenderungen in ImapFlow zwischen `2.9.1` und `2.16.0` im Einzelnen sind
  nicht geprueft.
- Keine lokale Pruefung unter Node.js 22.x/24.x; Nachweis nur ueber die CI.
- Die Katalogseite wurde am abgerufenen HTML geprueft, nicht am Bildschirm. Die
  Darstellung auf der npm-Webseite wurde nicht angesehen.
- Bekannt und nicht geaendert: Ein Kommentar in `lib/imap-delete.js` nennt noch
  die fruehere Untergrenze `2.9.1`; `lib/` blieb fuer dieses Release bytegleich.
- Nicht entschieden: eine OAuth2-Token-Quelle zur Laufzeit.
- Weiter offen aus `1.1.2`: ob das Parser-Verhalten an Mailparser gemeldet und
  ob fuer `1.1.1` ein Sicherheitshinweis veroeffentlicht wird.

Dieses Maintainer-Protokoll ist nicht Bestandteil des npm-Tarballs.
