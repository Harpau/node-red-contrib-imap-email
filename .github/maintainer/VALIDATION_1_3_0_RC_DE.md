# Lokale Abnahme: Kandidat 1.3.0

Stand: 30. Dezember 2026. Paket:
`@compeso/node-red-contrib-imap-email@1.3.0`, Commit `29c55dc` auf dem Branch
`claude/comfort-1.3.0`
([PR #38](https://github.com/Harpau/node-red-contrib-imap-email/pull/38)). Dies
ist ein unveröffentlichter Kandidat ohne Git-Tag und ohne Release-Datum; der
Changelog-Abschnitt heißt „Unpublished release candidate“. Eine lesende
npm-Abfrage am 30.12.2026 ergab `1.2.0` als neueste Version und Dist-Tag
`latest`; `1.3.0` war unbenutzt.

Ergänzt am 31. Dezember 2026: PR #38 ist mit Merge-Commit `b3cdb83` in `main`,
und der Release-Commit `2bd66dd` setzt das Release-Datum 31.12.2026. Der daraus
entstehende Release-Stand steht im Abschnitt „Release-Stand vom
31. Dezember 2026“; die Abschnitte davor beschreiben den Kandidaten.

Veröffentlicht am 31. Dezember 2026: Version `1.3.0` ist mit Tag `v1.3.0` auf
npm als `latest` verfügbar, der GitHub-Release ist öffentlich, und der Eintrag
im Node-RED-Katalog zeigt `1.3.0`. Den
veröffentlichten Stand ordnet der [Release-Nachweis 1.3.0](RELEASE_1_3_0_DE.md)
zu; dieses Protokoll beschreibt den Prüfstand davor.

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
Integration gegen Node-RED 4.1.18 und 5.0.10. Ebenso erfolgreich waren der
PR-Lauf
[52830719210](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52830719210)
auf `6a66677` (nur dieses Protokoll und `AGENTS.md` geändert) und der Main-Lauf
[52865571936](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52865571936)
auf `b3cdb83`.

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

## Release-Stand vom 31. Dezember 2026

Der Maintainer hat am 31.12.2026 die Vorbereitung des Release beauftragt. Der
Release-Commit `2bd66dd` setzt die Überschrift des Changelog-Eintrags auf
`1.3.0 - 2026-12-31`, entfernt dort den Kandidatenhinweis und ergänzt in
`docs/RELEASE_DE.md` den Abschnitt „Release 1.3.0“ sowie einen Verweis in
Abschnitt 5. Sonst ändert sich keine ausgelieferte Datei.

Release-Stand mit diesem Datum, Tarball nicht abgelegt und mit `npm pack`
reproduzierbar; zweimal gepackt, beide Male dieselbe Prüfsumme:
`9944b89068c6d1031b8e5e6e7966604c1e4be3c4a50e83cc7d8665417a4f4400`

30 Dateien, 91 927 Bytes komprimiert, 347,3 kB entpackt. Dieser Stand ersetzt
den Kandidaten-Stand `eea1fc3…`. Vom getesteten Testpaket `1.3.0-rc.1`
unterscheidet er sich in drei Dateien: der Versionsnummer in `package.json`, der
Überschrift und dem entfernten Kandidatenhinweis in `CHANGELOG.md` und den
genannten Ergänzungen in `docs/RELEASE_DE.md`. Die übrigen 27 Dateien, darunter
alles in `nodes/`, `lib/` und `examples/` sowie das README, sind bytegleich.

| Prüfung dieses Stands | Ergebnis |
| --- | --- |
| `npm ci --engine-strict` und `npm test` im exportierten Commit | 378/378 Tests bestanden, keine übersprungenen |
| `npm audit --omit=dev`, Repository-Lockfile | 0 Schwachstellen |
| `npm run pack:check` | 30 Dateien |
| Tarball als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Auflösung ImapFlow 2.15.3, Mailparser 3.15.17, Nodemailer 11.4.1; alle 30 Dateien identisch; Produktions-Audit ohne Befund |
| Isolierte Node-RED-4.1.18- und -5.0.10-Integration mit diesem Tarball | je 20/20 Tests bestanden |

Wird an einem anderen Tag veröffentlicht, ist das Datum erneut anzupassen; das
ändert Tarball und Prüfsumme wieder.

## Nicht geprüft

- Node.js 22.0.0, 22.x und 24.x lokal; der Nachweis dafür ist die GitHub-CI.
- Die Wiederzustellung über eine real abgelaufene Frist; die Tests simulieren
  die Uhr.
- ACK-Aktionen und Anmeldung bei einem Provider mit diesem Paket, soweit der
  Maintainer sie nicht noch benennt.
- Die README-Verweise auf npm und in der Node-RED Flow Library; sie zeigen sich
  erst nach einer Veröffentlichung. Nachtrag nach der Veröffentlichung: Auf der
  Katalogseite wurden sie am abgerufenen HTML geprüft (siehe Release-Nachweis),
  auf der npm-Webseite nicht.

Bekannt und nicht geändert: Steht in einem Zahlenfeld eine Umgebungsvariable wie
`${BATCH}`, zeigt der Dialog das Feld leer, und „Fertig“ überschreibt den Wert.
Das Feld hat denselben Eingabetyp wie in `1.2.0`.

## Offene Release-Voraussetzungen

1. Erledigt: PR #38 (Merge-Commit `b3cdb83`) und der Release-Commit `2bd66dd`
   mit PR #39 (Merge-Commit `f62af85`) sind in `main`; die GitHub-Actions-Läufe
   auf dem PR-Stand, auf `main` und für den Tag waren erfolgreich.
2. Entschieden: Der Maintainer hat am 31. Dezember 2026 festgelegt, dass sein
   Test als Provider-Abnahme für `1.3.0` genügt. Welche Punkte er geprüft hat,
   hat er weiterhin nicht angegeben. Vorgesehen sind in Abschnitt 5 der
   [Release-Checkliste](../../docs/RELEASE_DE.md) gültige und falsche Anmeldung,
   Deploy, Empfang sowie ACK `flag`, `copy`, `move` und `delete`.
3. Erledigt: Der Maintainer hat Tag `v1.3.0` und GitHub-Release jeweils
   gesondert freigegeben und die npm-Veröffentlichung selbst ausgeführt. Die
   Registry-Installation ist geprüft.
4. Erledigt: Der Eintrag im Node-RED-Katalog zeigte bei der lesenden Kontrolle
   um 08:29 UTC `1.3.0`; der [Release-Nachweis 1.3.0](RELEASE_1_3_0_DE.md) ist
   angelegt.

Die Freigaben für frühere Releases galten nicht für `1.3.0`; die Freigaben für
`1.3.0` gelten nicht für spätere Releases.
