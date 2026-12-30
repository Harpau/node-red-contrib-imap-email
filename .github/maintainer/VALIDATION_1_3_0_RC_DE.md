# Lokale Abnahme: Kandidat 1.3.0

Stand: 30. Dezember 2026. Paket:
`@compeso/node-red-contrib-imap-email@1.3.0`, Commit `29c55dc` auf dem Branch
`claude/comfort-1.3.0`
([PR #38](https://github.com/Harpau/node-red-contrib-imap-email/pull/38)). Dies
ist ein unveröffentlichter Kandidat ohne Git-Tag und ohne Release-Datum; der
Changelog-Abschnitt heißt „Unpublished release candidate“. Eine lesende
npm-Abfrage am 30.12.2026 ergab `1.2.0` als neueste Version und Dist-Tag
`latest`; `1.3.0` war unbenutzt.

## Anlass

Die lesende Revision vom 22. Dezember 2026 nannte als drittes Paket den Komfort.
Der Maintainer hat am 29.12.2026 drei der vier Punkte und die Korrektur der
README-Verweise ausgewählt:

- Einer Nachricht war nicht anzusehen, dass sie nach abgelaufener
  Inflight-Frist erneut kommt. Die Registry zählte zwar, verlor die Zahl aber,
  weil jeder Abruf zuerst die abgelaufenen Einträge entfernt.
- Absender und Empfänger gab es nur als Anzeigetext.
- Die Dialoge waren ungegliederte Listen. Zahlen außerhalb des Bereichs ersetzte
  die Laufzeit still, und ein ACK-Node mit `move` oder `copy` ohne Zielordner
  fiel erst nach dem Deploy auf.
- Zwei Verweise im README auf `#connection-security` hatten auf
  flows.nodered.org kein Ziel.

Bei der Umsetzung fiel auf: Enthielt eine Nachricht mehrere `To`-, `Cc`- oder
`Bcc`-Header, war das zugehörige Textfeld `undefined`.

Nicht ausgewählt ist der vierte Punkt, eine OAuth2-Token-Quelle zur Laufzeit.

## Änderungen und zugehörige Commits

| Commit | Inhalt |
| --- | --- |
| `3f0e792` | README-Verweise auf den Abschnitt „Connection Security“ mit vollständiger Adresse; Test gegen seiteninterne Verweise |
| `86c6ae7` | `msg.imap.delivery` mit `redelivered` und `attempt`; Merker für abgelaufene Zustellungen in der Registry, höchstens 7 Tage und 120000 Einträge pro Queue |
| `bc7ccee` | Textfelder enthalten alle Adressen, wenn ein Adress-Header mehrfach vorkommt |
| `748ce38` | `msg.email.addresses` mit `from`, `to`, `cc`, `bcc` und `replyTo` als Listen von Name und Adresse; Aufbau im Parser-Worker |
| `b46ac66` | Dialoge mit Abschnitten und eingeklappten Grenzen, Hinweis bei Zahlen außerhalb des Bereichs, Prüfung von Zielordner und Flags im ACK-Node; Hilfe in derselben Reihenfolge |
| `29c55dc` | Version `1.3.0` in Paket und Lockfile, Changelog-Abschnitt als unveröffentlichter Kandidat, Stand in `AGENTS.md` |

Laufzeitanforderungen und Mindestversionen sind gegenüber `1.2.0` unverändert:
ImapFlow `^2.9.1`, Mailparser `^3.15.11`, Node.js `>=22.0.0`, Node-RED
`>=4.0.0`. Das Paket hat weiterhin 30 Dateien. Der ACK-Token-Vertrag ist
unverändert.

## Entscheidungen zur Prüfung durch den Maintainer

- **Wertebereiche:** Eine Zahl außerhalb des Bereichs macht den Node nicht
  ungültig, der Dialog nennt nur den verwendeten Wert. Eine strenge Prüfung
  würde Nodes, die eine frühere Version gespeichert hat, ungültig machen.
- **Strengere Prüfung im ACK-Node:** Bestehende Nodes mit `move` oder `copy`
  ohne Zielordner oder mit ungültigen oder widersprüchlichen Flags erscheinen
  nach dem Update als ungültig. Die Laufzeit hat sie schon vorher abgelehnt.
- **Aussagekraft von `redelivered`:** Die Zählung liegt nur im Speicher.
  `redelivered: false` beweist keine Erstzustellung; `duplicatePossible` bleibt
  `true`.

## Automatische Prüfung des Stands

Umgebung: Node.js 26.12.1, macOS. Node.js 22.0.0, 22.x und 24.x wurden lokal
nicht ausgeführt.

| Prüfung | Ergebnis |
| --- | --- |
| `npm test` | 378/378 Tests bestanden (vorher 355) |
| Die sechs Commits einzeln exportiert und getestet | 356, 360, 361, 363, 378 und 378 Tests, alle bestanden |
| Test für mehrfache `To`-Header ohne die Korrektur | schlägt fehl; Fehler nachgestellt |
| `npm audit --omit=dev`, Repository-Lockfile | 0 Schwachstellen |
| `npm run pack:check` | 30 Dateien |
| Integration mit dem Testpaket `1.3.0-rc.1`, Node-RED 4.1.18 und 5.0.10 | je 20/20 Tests bestanden |
| Upgrade von `1.2.0-rc.1` auf `1.3.0-rc.1` über die Upload-Schnittstelle des Paletten-Managers, Node-RED 5.0.10 | nach dem Neustart laden alle drei Typen in `1.3.0-rc.1` |
| Testpaket als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Auflösung ImapFlow 2.15.3, Mailparser 3.15.17, Nodemailer 11.4.1; Produktions-Audit ohne Befund |

Die GitHub-CI hat `29c55dc` geprüft: PR-Lauf
[52622100020](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52622100020),
erfolgreich auf Node.js 22.0.0, 22.x, 24.x und 26.x sowie in der isolierten
Integration gegen Node-RED 4.1.18 und 5.0.10.

## Prüfung im echten Editor

Node-RED 4.1.18 und 5.0.10 (dunkles Design), isolierte Installationen. Geprüft
wurde ein Paket aus dem Stand vor `b46ac66`, der sich im Editor-Teil nur durch
einen kürzeren Text neben `Expunge window` unterscheidet.

| Punkt | Ergebnis |
| --- | --- |
| Von `1.1.1` gespeicherte Input-, ACK- und Account-Nodes | gültig, `Limits` und `Timeouts` eingeklappt |
| Zahl außerhalb des Bereichs | Hinweis mit verwendetem Wert, Abschnitt geöffnet, Node gültig |
| ACK `move` und `copy` ohne Zielordner, widersprüchliche Flags | Feld und Node ungültig, mit Begründung |
| Ändern und Speichern eines ACK-Nodes | übernommen, Node gültig |

## Tarballs

Kandidaten-Stand aus `29c55dc`, nicht abgelegt:
`eea1fc3a70c98cac1e29918ab35d5eae1dc2f5a24bfa0a2425871c41d18f3650`

30 Dateien, 91 611 Bytes komprimiert.

Testpaket, Datei `compeso-node-red-contrib-imap-email-1.3.0-rc.1.tgz`,
unversioniert im Wurzelverzeichnis, gebaut aus dem exportierten Commit
`29c55dc`:
`57a1e9e97d29057e8f1a76159799b9d36f6435654181318aa4800e9313dc3b8c`

30 Dateien, 91 608 Bytes. Es unterscheidet sich vom Kandidaten-Stand nur in der
Versionsnummer in `package.json`. Dieses Protokoll und `AGENTS.md` werden nicht
ausgeliefert. Ein Release-Datum im Changelog und ein Abschnitt in
`docs/RELEASE_DE.md` ändern den Tarball; ein später veröffentlichtes `1.3.0`
ist damit nicht bytegleich zum getesteten Testpaket.

## Test des Maintainers mit dem Testpaket (30. Dezember 2026)

Der Maintainer hat das Testpaket in seiner lokalen Node-RED-Installation unter
`~/.node-red` installiert und am 30. Dezember 2026 „Test erfolgreich“ gemeldet.
**Welche Punkte er geprüft hat, hat er nicht angegeben**; einzelne Funktionen
gelten durch diese Meldung nicht als nachgewiesen. Die übrigen Angaben wurden
am selben Tag lesend an der Installation festgestellt.

| Punkt | Nachweis |
| --- | --- |
| Laufzeit | Node-RED 5.0.11 (global installiert), Node.js 26.12.1 |
| Installierter Stand | `1.3.0-rc.1`; die abgelegte Paketdatei hat die Prüfsumme des Testpakets, alle 30 installierten Dateien sind bytegleich zu seinem Inhalt |
| Aufgelöste Abhängigkeiten | ImapFlow 2.9.1 (niedrigste erlaubte Version), Mailparser 3.15.15, Nodemailer 11.4.1 |

## Nicht geprüft

- Node.js 22.0.0, 22.x und 24.x lokal; der Nachweis dafür ist die GitHub-CI.
- Die Wiederzustellung über eine real abgelaufene Frist; die Tests simulieren
  die Uhr.
- ACK-Aktionen und Anmeldung bei einem Provider mit diesem Paket, soweit der
  Maintainer sie nicht noch benennt.
- Die README-Verweise auf npm und in der Node-RED Flow Library; sie zeigen sich
  erst nach einer Veröffentlichung.

Bekannt und nicht geändert: Steht in einem Zahlenfeld eine Umgebungsvariable wie
`${BATCH}`, zeigt der Dialog das Feld leer, und „Fertig“ überschreibt den Wert.
Das Feld hat denselben Eingabetyp wie in `1.2.0`.

## Offene Release-Voraussetzungen

1. PR #38 nach `main` mergen.
2. Umfang des Maintainer-Tests festhalten und entscheiden, ob er als
   Provider-Abnahme nach Abschnitt 5 der
   [Release-Checkliste](../../docs/RELEASE_DE.md) genügt.
3. Release-Commit mit Datum im Changelog und Abschnitt in `docs/RELEASE_DE.md`.
4. Tag, npm-Veröffentlichung und GitHub-Release, jeweils mit eigener Freigabe;
   danach Katalog-Refresh und Release-Nachweis.

Die Freigaben für frühere Releases gelten nicht für `1.3.0`.
