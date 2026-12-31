# Lokale Abnahme: Version 1.3.1

Stand: 31. Dezember 2026. Paket:
`@compeso/node-red-contrib-imap-email@1.3.1`, Release-Commit `4fc402b` auf dem
Branch `claude/release-1.3.1`. Bei der Vorbereitung ergab eine lesende
npm-Abfrage am 31.12.2026 `1.3.0` als neueste Version und Dist-Tag `latest`;
`1.3.1` war unbenutzt.

Veröffentlicht am 31. Dezember 2026: Version `1.3.1` ist mit Tag `v1.3.1` auf
npm als `latest` verfügbar, der GitHub-Release ist öffentlich, und der Eintrag
im Node-RED-Katalog zeigt `1.3.1`. Den veröffentlichten Stand ordnet der
[Release-Nachweis 1.3.1](RELEASE_1_3_1_DE.md) zu; dieses Protokoll beschreibt
den Prüfstand davor.

## Anlass

Das [RC-Prüfprotokoll 1.3.0](VALIDATION_1_3_0_RC_DE.md) nannte als bekannt und
nicht geändert: Steht in einem Zahlenfeld eine Umgebungsvariable wie `${BATCH}`,
zeigt der Dialog das Feld leer, und „Fertig“ überschreibt den Wert.

Ursache: Der Browser lässt ein Feld vom Typ `number` leer, wenn der Wert keine
Zahl ist. Der Editor liest beim Schließen das leere Feld und speichert `""`.
Danach verwendet die Laufzeit den Standardwert, und der Node gilt als ungültig.
Nachgestellt im echten Editor mit `1.3.0` unter Node-RED 4.1.18 und 5.0.10 in
allen 19 Zahlenfeldern, mit `1.2.0` unter 4.1.18 in je einem Feld pro Node-Typ.
Ältere Versionen wurden dazu nicht geprüft.

## Änderungen und zugehörige Commits

| Commit | Inhalt |
| --- | --- |
| `6438c5d` | Zeigt der Browser einen gespeicherten Wert nicht an, macht der Dialog aus dem Zahlenfeld ein Textfeld, das den Wert zeigt und behält; kein Bereichshinweis für eine Variable; Hilfe, README, Changelog und Tests ([PR #41](https://github.com/Harpau/node-red-contrib-imap-email/pull/41), Merge-Commit `d2ae614`) |
| `4fc402b` | Version `1.3.1` in Paket und Lockfile, Changelog-Datum 31.12.2026, Abschnitt „Release 1.3.1“ in `docs/RELEASE_DE.md` |

Gegenüber `1.3.0` ändern sich in `nodes/` nur die drei HTML-Dateien; `lib/` und
die JavaScript-Dateien der Nodes sind unverändert. Laufzeitanforderungen und
Mindestversionen bleiben: ImapFlow `^2.9.1`, Mailparser `^3.15.11`, Node.js
`>=22.0.0`, Node-RED `>=4.0.0`. Das Paket hat weiterhin 30 Dateien.

## Verhalten der Laufzeit bei Umgebungsvariablen

Geprüft mit Node-RED 4.1.18 und 5.0.10, gleiches Ergebnis:

- Node-RED ersetzt `${NAME}` und `$(NAME)` beim Start des Nodes, wenn der ganze
  Wert daraus besteht. Quelle sind Gruppe, Flow oder die Prozessumgebung.
- Danach gilt der Wertebereich des Pakets: Ein zu großer Wert ergibt den
  Höchstwert.
- Ist die Variable nicht gesetzt, leer oder keine Zahl, gilt der Standardwert.

Der Dialog kennt den Wert der Variablen nicht und zeigt deshalb keinen
Bereichshinweis. Hilfe und README sagen das.

## Automatische Prüfung des Stands

Umgebung: Node.js 26.12.1, macOS. Die ersten vier Zeilen liefen im exportierten
Commit `4fc402b`.

| Prüfung | Ergebnis |
| --- | --- |
| `npm ci --engine-strict --no-audit --no-fund` | Erfolgreich |
| `npm audit --omit=dev`, Repository-Lockfile | 0 Schwachstellen |
| `npm test` | 385/385 Tests bestanden (vorher 378), keine übersprungenen |
| `npm run pack:check` | 30 Dateien |
| Editor-Tests ohne die Korrektur | 4 der 7 neuen Tests schlagen fehl |
| Tarball `1.3.1` als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Auflösung ImapFlow 2.16.0, Mailparser 3.15.17, Nodemailer 11.4.1; alle 30 Dateien identisch; Produktions-Audit ohne Befund |
| Isolierte Integration mit dem Tarball `1.3.1`, Node-RED 4.1.18 und 5.0.10 | je 21/21 Tests bestanden, mit ImapFlow 2.16.0 |
| Isolierte Integration mit dem Testpaket `1.3.1-rc.1`, Node-RED 4.1.18 und 5.0.10 | je 21/21 Tests bestanden, mit ImapFlow 2.16.0 |

Die Integrationssuite enthält ein neues Szenario: Eine Zahleneinstellung nimmt
ihren Wert aus einer Umgebungsvariablen.

Die GitHub-CI hat die Korrektur geprüft, erfolgreich auf Node.js 22.0.0, 22.x,
24.x und 26.x sowie in der Integration gegen Node-RED 4.1.18 und 5.0.10:

- PR-Lauf
  [52949937606](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52949937606)
  auf `6438c5d`
- Main-Lauf
  [52993870068](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52993870068)
  auf dem Merge-Commit `d2ae614`

Der vorbereitete Stand `bdb4325` mit dem Release-Commit `4fc402b` wurde im
[PR #42](https://github.com/Harpau/node-red-contrib-imap-email/pull/42) auf
denselben Versionen erfolgreich geprüft, Lauf
[52994694254](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52994694254).

## Update und Prüfung im echten Editor

Zwei isolierte Installationen, Node-RED 4.1.18 und 5.0.10, jeweils mit `1.3.0`
aus der Registry. Das Testpaket `1.3.1-rc.1` wurde über die Upload-Schnittstelle
des Paletten-Managers installiert. Alle 30 installierten Dateien sind identisch
zum Testpaket, und nach dem Neustart laden alle drei Typen in `1.3.1-rc.1`.

Danach wurden 25 Nodes geöffnet und mit „Fertig“ geschlossen, in beiden
Versionen mit gleichem Ergebnis:

| Gespeicherte Werte | Ergebnis |
| --- | --- |
| `${NAME}` und `$(NAME)` in allen Zahlenfeldern | angezeigt und unverändert, Node gültig, kein Hinweis, eingeklappter Abschnitt bleibt zu |
| Gewöhnliche Zahlen | unverändert, Zahlenfeld wie bisher |
| Zahl außerhalb des Bereichs | unverändert, Hinweis mit verwendetem Wert, Node gültig |
| Leere Werte | wie bisher: Pflichtfelder ungültig, `Parse time ms` und `Parse memory MB` erhalten ihren Standardwert |
| `0x600` | angezeigt und unverändert, Node gültig |
| `soon` | angezeigt und unverändert, Feld und Node ungültig |
| Von `1.1.1` gespeicherte Nodes, auch mit `${BATCH}` | gültig, Variable unverändert; `Parse time ms` und `Parse memory MB` erhalten wie bisher ihren Standardwert |

Vor der Versionsänderung zusätzlich mit dem Stand `6438c5d` geprüft, dessen
Dateien in `nodes/` und `lib/` bytegleich sind: Eingabe mit Maus und Tastatur
unter 5.0.10 (Zahl über die Variable, danach wieder eine Variable) sowie die
Übernahme (Deploy) in beiden Versionen; `flows.json` enthielt danach alle
Variablen.

## Test des Maintainers mit dem Testpaket (31. Dezember 2026)

Der Maintainer hat das Testpaket in seiner lokalen Node-RED-Installation unter
`~/.node-red` installiert und am 31. Dezember 2026 „Test erfolgreich“ gemeldet.
**Welche Punkte er geprüft hat, hat er nicht angegeben**; einzelne Funktionen
gelten durch diese Meldung nicht als nachgewiesen. Die übrigen Angaben wurden
am selben Tag lesend an der Installation festgestellt.

| Punkt | Nachweis |
| --- | --- |
| Laufzeit | Node-RED 5.0.11 (global installiert), Node.js 26.12.1; Neustart nach der Installation des Pakets |
| Installierter Stand | `1.3.1-rc.1`; die abgelegte Paketdatei hat die Prüfsumme des Testpakets, alle 30 installierten Dateien sind bytegleich zu seinem Inhalt |
| Aufgelöste Abhängigkeiten | ImapFlow 2.9.1 (niedrigste erlaubte Version), Mailparser 3.15.15, Nodemailer 11.4.1 |

## Tarballs

Release-Stand aus `4fc402b`, nicht abgelegt und mit `npm pack` reproduzierbar;
zweimal gepackt, beide Male dieselbe Prüfsumme:
`32f3f17352ab82aed994a10148694d7211368f24e4fae468c1a59a2c0bc6388f`

Testpaket, Datei `compeso-node-red-contrib-imap-email-1.3.1-rc.1.tgz`,
unversioniert im Wurzelverzeichnis, gebaut aus dem exportierten Commit
`4fc402b`:
`721857d916a50876a53ab8d86ded491a64ea750e297cb32577fc0f998760b6b6`

Beide haben 30 Dateien und 93 045 Bytes komprimiert. Sie unterscheiden sich nur
in der Versionsnummer in `package.json`. Dieses Protokoll, `AGENTS.md` und die
übrigen Maintainer-Dokumente werden nicht ausgeliefert.

Wird an einem anderen Tag veröffentlicht, ist das Datum im Changelog und in
`docs/RELEASE_DE.md` anzupassen; das ändert Tarball und Prüfsumme.

## Nicht geprüft

- Node.js 22.0.0, 22.x und 24.x lokal; der Nachweis dafür ist die GitHub-CI.
- Anmeldung, Empfang und ACK-Aktionen bei einem Provider mit diesem Paket gelten
  nicht als nachgewiesen, solange der Maintainer den Umfang seines Tests nicht
  nennt.

Bekannt und nicht geändert:

- In ein Feld, das leer ist oder eine Zahl enthält, lässt der Browser keine
  Variable eintippen. Sie kommt über einen Import oder die Flow-Datei in den
  Node.
- Eine Variable in einer Checkbox-Einstellung wie `emitRaw` wird beim Schließen
  des Dialogs zu `true`. Das ist das Verhalten des Node-RED-Editors.

## Offene Release-Voraussetzungen

1. Erledigt: PR #41 (Merge-Commit `d2ae614`) und PR #42 (Merge-Commit
   `100e869`) sind in `main`; die GitHub-Actions-Läufe auf dem PR-Stand, auf
   `main` und für den Tag waren erfolgreich.
2. Erledigt: Test des Maintainers mit `1.3.1-rc.1`, am 31. Dezember 2026 als
   erfolgreich gemeldet. Den Umfang hat er nicht angegeben. Vorgesehen sind in
   Abschnitt 5 der [Release-Checkliste](../../docs/RELEASE_DE.md) gültige und
   falsche Anmeldung, Deploy, Empfang sowie ACK `flag`, `copy`, `move` und
   `delete`.
3. Erledigt: Der Maintainer hat Tag `v1.3.1` und GitHub-Release jeweils
   gesondert freigegeben und die npm-Veröffentlichung selbst ausgeführt. Die
   Registry-Installation ist geprüft.
4. Erledigt: Der Eintrag im Node-RED-Katalog zeigte bei der lesenden Kontrolle
   um 17:24 UTC `1.3.1`; der [Release-Nachweis 1.3.1](RELEASE_1_3_1_DE.md) ist
   angelegt.

Die Freigaben für frühere Releases galten nicht für `1.3.1`; die Freigaben für
`1.3.1` gelten nicht für spätere Releases.
