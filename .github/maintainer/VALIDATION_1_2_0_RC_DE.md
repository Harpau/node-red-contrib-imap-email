# Lokale Abnahme: Kandidat 1.2.0

Stand: 29. Dezember 2026. Paket:
`@compeso/node-red-contrib-imap-email@1.2.0`, auf `main` (Merge-Commit
`ddc915a`, PR #33). Dies ist ein unveröffentlichter Kandidat ohne Git-Tag und
ohne Release-Datum; der Changelog-Abschnitt heißt „Unpublished release
candidate“. Eine lesende npm-Abfrage am Prüftag ergab die veröffentlichten
Versionen `1.0.0`, `1.0.1`, `1.1.0`, `1.1.1` und `1.1.2` mit Dist-Tag `latest`
auf `1.1.2`; `1.2.0` war unbenutzt.

Ergänzt am 29. Dezember 2026: Der Release-Commit `ebc8c18` setzt das
Release-Datum 29.12.2026. Der daraus entstehende Release-Stand steht im
Abschnitt „Release-Stand vom 29. Dezember 2026“; die Abschnitte davor
beschreiben den Kandidaten.

Abgeschlossen am 29. Dezember 2026: Version `1.2.0` ist mit Tag `v1.2.0`
auf npm als `latest` veröffentlicht, der GitHub-Release ist öffentlich, und
der Eintrag im Node-RED-Katalog zeigt `1.2.0`. Den veröffentlichten Stand
ordnet der [Release-Nachweis 1.2.0](RELEASE_1_2_0_DE.md) zu; dieses Protokoll
beschreibt den Prüfstand davor.

## Anlass

- Die lesende Revision vom 22. Dezember 2026 nannte als zweites Paket die
  Verständlichkeit: Lehnte der Server einen Befehl ab, zeigten Node-Status,
  Ausgang 2 und ACK-Ergebnis nur „Command failed“, weil der Servertext
  verworfen wurde. Die Fehler der Token-Prüfung waren deutsch. Die Hilfe
  beschrieb die Einstellungen, aber nicht die Nachrichten. Es gab ein Beispiel
  mit deutschem Function-Node und Debug-Nodes, die die ganze Nachricht samt
  ACK-Token ausgaben. Das README war für Maintainer geschrieben.
- Bei der Umsetzung fiel auf: `move` und `copy` scheiterten an einem bereits
  vorhandenen Zielordner, wenn der Server das `CREATE` ohne den Antwortcode
  `ALREADYEXISTS` ablehnt. ImapFlow fängt nur diesen Code ab; die eigene
  Erkennung sah nur in die Fehlermeldung („Command failed“), nie in den
  Servertext.

## Änderungen und zugehörige Commits

Alle Commits kamen mit PR #33 (Merge `ddc915a`, 29.12.2026) nach `main`.

| Commit | Inhalt |
| --- | --- |
| `4b2ac21` | Fehler für einen abgelehnten Befehl enthalten die Antwort des Servers (`Command failed: NO ...`); `msg.error` trägt `responseStatus`, `responseText`, `serverResponseCode`; abgelehnte Anmeldung als festes `Authentication failed` ohne Servertext; Token-Fehler englisch; Erkennung vorhandener Zielordner auch über den Servertext; Tests |
| `47bb7cf` | Hilfetexte: alle Felder von Ausgang 1, Aufbau und Fehlercodes von Ausgang 2, Format von `msg.imap.ackAction`, Ordner-Trennzeichen, STARTTLS-Port, App-Passwörter, Hinweis auf ungeprüfte Fremdinhalte |
| `b6b3414` | Drei weitere Beispiel-Flows (Löschen nach Verarbeitung, Verschieben mit Fehlerordner, ACK-Aktion pro Nachricht); Grundbeispiel englisch und ohne Token-Ausgabe; Beispiel-Tests für alle Dateien; gemeinsamer Test-Helfer für die Editor-Definitionen; Integrationstest importiert alle Beispiele |
| `d18792c` | README für Erstnutzer neu gegliedert, absolute Links, `CONTRIBUTING.md`, kürzere Paketbeschreibung |
| `aedd0f2` | Version `1.2.0` in Paket und Lockfile, Changelog-Abschnitt als unveröffentlichter Kandidat, Stand in `AGENTS.md` |

Laufzeitanforderungen und Mindestversionen sind gegenüber `1.1.2`
unverändert: ImapFlow `^2.9.1`, Mailparser `^3.15.11`, Node.js `>=22.0.0`,
Node-RED `>=4.0.0`. Das Paket hat 30 statt 27 Dateien; hinzugekommen sind die
drei Beispiele.

## Entscheidungen zur Prüfung durch den Maintainer

- **Versionsnummer:** `1.2.0` ist eine Entscheidung des Maintainers vom
  28.12.2026. Der Stand fügt Nachrichtenfelder und Beispiele hinzu und ändert
  Fehlertexte.
- **Geänderter Fehlertext:** Ein Flow, der den Text exakt mit `Command failed`
  vergleicht, passt nicht mehr; der Text beginnt weiter so. Die Fehlercodes
  sind unverändert. Der Changelog nennt das.
- **Servertext in Status und Ausgaben:** Servertext ist ungeprüfte
  Fremdeingabe. Er wird einzeilig ausgegeben und auf 200 Zeichen begrenzt, im
  Node-Status auf 80. Bei einer abgelehnten Anmeldung wird er nicht
  ausgegeben, weil er Kontodaten enthalten kann. Die Startprüfung bleibt bei
  ihren festen Kategorien.
- **Erkennung vorhandener Zielordner:** Sie sucht im Servertext nach „exists“
  oder „already“. Trifft das auf eine andere Ablehnung zu, wird sie hier
  übergangen; das anschließende `move` oder `copy` scheitert dann mit dem
  Grund des Servers.
- **Paketinhalt:** `docs/` wird weiter mit ausgeliefert. Ein Screenshot im
  README fehlt.
- **Dependabot-PR #34:** Er hebt die Laufzeitanforderung an ImapFlow in
  `package.json` von `^2.9.1` auf `^2.15.1`. Der Metadaten-Test hält die
  Untergrenze `^2.9.1` fest, deshalb schlägt die CI dieses PR fehl. Ob die
  Untergrenze steigen soll, ist nicht entschieden; der Kandidat enthält die
  Änderung nicht.

## Automatische Prüfung des Stands

Umgebung: Node.js 26.12.1, npm 11.20.0, macOS. Kein lokaler Versionsmanager;
Node.js 22.0.0, 22.x und 24.x wurden lokal nicht ausgeführt. Die ersten vier
Zeilen liefen im exportierten Stand von `main` (`ddc915a`).

| Prüfung | Ergebnis |
| --- | --- |
| `npm ci --engine-strict --no-audit --no-fund` aus dem Repository-Lockfile | Erfolgreich; Lockfile löst ImapFlow 2.15.0, Mailparser 3.15.15, Nodemailer 11.4.1 auf |
| `npm audit --omit=dev` | 0 Schwachstellen |
| `npm test` | 355/355 Tests bestanden, keine übersprungenen (vorher 314) |
| `npm run pack:check` | 30 Dateien |
| Die vier ersten Commits einzeln exportiert und nacheinander getestet | 329, 329, 355 und 355 Tests, alle bestanden |
| Neuer Test für vorhandene Zielordner ohne die Korrektur | schlägt fehl; Fehler nachgestellt |
| Testpaket als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Auflösung ImapFlow 2.15.2, Mailparser 3.15.15; Produktions-Audit ohne Befund |
| Isolierte Node-RED-4.1.18- und -5.0.10-Integration mit frisch gepacktem Modul | je 20/20 Tests bestanden; das Beispiel-Szenario importiert alle vier Flows |
| Dieselbe Integration mit dem Testpaket `1.2.0-rc.1` | je 20/20 Tests bestanden |
| Echter Editor von Node-RED 5.0.10 mit allen vier Beispielen | 44 Nodes, keiner ungültig, Editor nach dem Laden unverändert; alle vier Flows im Menü „Examples“; die neuen Hilfe-Abschnitte werden angezeigt |

Die GitHub-CI hat den Stand geprüft: PR-#33-Lauf
[52279362421](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52279362421)
auf `aedd0f2` und Main-Lauf
[52572181432](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52572181432)
auf `ddc915a`, beide erfolgreich auf Node.js 22.0.0, 22.x, 24.x und 26.x
einschließlich Produktions-Audit und Paketprüfung sowie in der isolierten
Integration gegen Node-RED 4.1.18 und 5.0.10.

Beobachtung ohne Bezug zur Änderung: Liefen vier Testsuiten gleichzeitig auf
demselben Rechner, lief der vorhandene Test „real ImapFlow TLS succeeds with a
trusted synthetic CA“ in sein 5-Sekunden-Limit. Nacheinander besteht er.

Die Anbieterangaben im README (Gmail, Microsoft 365, Outlook.com) wurden am
28.12.2026 an den offiziellen Seiten der Anbieter gegengeprüft.

## Tarballs

Release-Stand aus `main` (`ddc915a`), nicht abgelegt und mit `npm pack`
reproduzierbar:
`cf358f7dcd4a81458bb378c5b221a1f1be7e6214f48d1090aaa1d0751c0a58d5`

30 Dateien, 86 326 Bytes komprimiert, 327,5 kB entpackt.

Testpaket, Datei `compeso-node-red-contrib-imap-email-1.2.0-rc.1.tgz`,
unversioniert im Wurzelverzeichnis, gebaut aus dem exportierten Commit
`aedd0f2`:
`58f95f51bf126e78f29d2f49f90be8292617253796454fde4bc2aad70573ed4d`

30 Dateien, 86 327 Bytes. Es unterscheidet sich vom Release-Stand in genau
einer Zeile, der Versionsnummer in `package.json`; alle übrigen 29 Dateien
sind bytegleich. Dieses Protokoll und die Maintainer-Dokumente werden nicht
ausgeliefert und ändern die Prüfsummen nicht. Ein Release-Datum im Changelog
und ein Abschnitt in `docs/RELEASE_DE.md` ändern den Tarball; ein später
veröffentlichtes `1.2.0` ist damit nicht bytegleich zum getesteten Testpaket.

## Test des Maintainers mit dem Testpaket (29. Dezember 2026)

Der Maintainer hat das Testpaket `1.2.0-rc.1` über den Paletten-Manager in
seine lokale Node-RED-Installation unter `~/.node-red` hochgeladen (dort war
am 28.12.2026 `1.1.2-rc.2` installiert) und mit seinem IMAP-Postfach geprüft. Das
Ergebnis hat er am 29. Dezember 2026 gemeldet. Der Provider wird hier nicht
genannt; Zugangsdaten und Endpunkte sind nicht Bestandteil dieses Protokolls.
Die ersten drei Zeilen wurden am selben Tag lesend an der Installation
festgestellt, die fünf Prüfpunkte stammen aus der Meldung des Maintainers.

| Punkt | Nachweis |
| --- | --- |
| Laufzeit | Node-RED 5.0.11 (global installiert), Node.js 26.12.1 |
| Installierter Stand | `@compeso/node-red-contrib-imap-email@1.2.0-rc.1`; die von Node-RED unter `nodes/` abgelegte Paketdatei hat die Prüfsumme des Testpakets, alle 30 installierten Dateien sind bytegleich zu seinem Inhalt |
| Aufgelöste Abhängigkeiten | ImapFlow 2.9.1 (aus der bestehenden Installation, niedrigste erlaubte Version), Mailparser 3.15.15, Nodemailer 11.4.1 |
| Upgrade: bestehende Nodes nach Upload und Neustart ohne Änderung gültig, normaler Abruf wie bisher | erfolgreich |
| Fehlertext: nicht vorhandener Ordner im Input-Node; Status und Ausgang 2 zeigen die Antwort des Servers | erfolgreich |
| Vorhandener Zielordner: ACK `move` zweimal in denselben Ordner, der zweite Lauf trifft auf den bestehenden Ordner | erfolgreich |
| Beispiele: vier Flows im Menü „Import“, „Examples“ unter dem Paket | erfolgreich |
| Hilfe: Abschnitt „Output 2 message“ in der Hilfe von `imap email in` | erfolgreich |

Ergebnis laut Maintainer: alle fünf Punkte erfolgreich. Die Prüfpunkte waren
ihm vorgeschlagen worden; er hat bestätigt, genau diese geprüft zu haben.

Nicht gemeldet und damit nicht Bestandteil dieses Tests: ACK `copy`, `flag`
und `delete` mit diesem Paket, eine falsche Anmeldung, überschrittene Parser-
und Größengrenzen, ein Account ohne TLS, partielle Fehler, Throttling und das
Ausführen der drei neuen Beispiel-Flows.

## Release-Stand vom 29. Dezember 2026

Entscheidung des Maintainers vom 29.12.2026: Der Release wird mit diesem Datum
vorbereitet. Der Release-Commit `ebc8c18` setzt die Überschrift des
Changelog-Eintrags auf `1.2.0 - 2026-12-29`, entfernt dort den
Kandidatenhinweis und ergänzt in `docs/RELEASE_DE.md` den Abschnitt
„Release 1.2.0“ sowie einen Verweis in Abschnitt 5. Sonst ändert sich keine
ausgelieferte Datei.

Release-Stand mit diesem Datum, Tarball nicht abgelegt und mit `npm pack`
reproduzierbar; zweimal gepackt, beide Male dieselbe Prüfsumme:
`51d18420fe5539201597d66a3686db5992f51292d9a4ee2a6f0b453fea992245`

30 Dateien, 86 629 Bytes komprimiert, 328,7 kB entpackt. Dieser Stand ersetzt
den Kandidaten-Stand `cf358f7…`. Vom getesteten Testpaket `1.2.0-rc.1`
unterscheidet er sich in drei Dateien: der Versionsnummer in `package.json`,
der Überschrift und dem entfernten Kandidatenhinweis in `CHANGELOG.md` und den
genannten Ergänzungen in `docs/RELEASE_DE.md`. Die übrigen 27 Dateien, darunter
alles in `nodes/`, `lib/` und `examples/` sowie das README, sind bytegleich.

| Prüfung dieses Stands | Ergebnis |
| --- | --- |
| `npm test` | 355/355 Tests bestanden, keine übersprungenen |
| `npm audit --omit=dev`, Repository-Lockfile | 0 Schwachstellen |
| `npm run pack:check` | 30 Dateien |
| Dateivergleich mit dem Testpaket `1.2.0-rc.1` | 3 Dateien geändert, 27 identisch |
| Tarball als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Auflösung ImapFlow 2.15.3, Mailparser 3.15.17, Nodemailer 11.4.1; alle 30 Dateien identisch; Produktions-Audit ohne Befund |
| Isolierte Node-RED-4.1.18-Integration mit diesem Tarball | 20/20 Tests bestanden |
| Isolierte Node-RED-5.0.10-Integration mit diesem Tarball | 20/20 Tests bestanden |

Die frischen Installationen dieses Tages lösten ImapFlow 2.15.3 und Mailparser
3.15.17 auf, einen Tag zuvor waren es 2.15.2 und 3.15.15. Das Lockfile des
Repositorys bleibt bei ImapFlow 2.15.0 und Mailparser 3.15.15.

Wird an einem anderen Tag veröffentlicht, ist das Datum erneut anzupassen; das
ändert Tarball und Prüfsumme wieder.

## Nicht geprüft

- Node.js 22.0.0, 22.x und 24.x lokal; der Nachweis dafür ist die GitHub-CI.
- Der echte Editor von Node-RED 4.1.18; geprüft ist 5.0.10.
- Die drei neuen Beispiel-Flows im Betrieb gegen ein echtes Postfach; geprüft
  sind Import, Verdrahtung, Editor-Gültigkeit, die ACK-Aktionen und der
  Function-Node des dynamischen Beispiels.
- Die Darstellung des README auf npm und in der Node-RED Flow Library; sie
  zeigt sich erst nach einer Veröffentlichung. Nachtrag nach der
  Veröffentlichung: Die Katalogseite wurde am abgerufenen HTML geprüft (siehe
  Release-Nachweis); die beiden seiteninternen Verweise auf
  `#connection-security` haben dort kein Ziel.
- Die Erkennung vorhandener Zielordner gegen einen Server, der ohne
  `ALREADYEXISTS` ablehnt; welcher Fall beim Server des Maintainers vorlag,
  ist nicht festgestellt.

## Offene Release-Voraussetzungen

1. Erledigt: Der Release-Commit `ebc8c18` ist mit Pull Request #36 in `main`
   gemergt (Merge-Commit `9e16d99`); die GitHub-Actions-Läufe auf dem PR-Stand,
   auf `main` und für den Tag waren erfolgreich.
2. Nicht gesondert entschieden: ob der Test des Maintainers vom 29.12.2026 als
   Provider-Abnahme nach Abschnitt 5 der
   [Release-Checkliste](../../docs/RELEASE_DE.md) genügt. Vorgesehen sind dort
   gültige und falsche Anmeldung, Deploy, Empfang sowie ACK `flag`, `copy`,
   `move` und `delete`; geprüft sind Empfang und `move`. Der Maintainer hat
   Tag und Veröffentlichung in Kenntnis dieses Umfangs freigegeben.
3. Erledigt: Der Maintainer hat am 29. Dezember 2026 Tag `v1.2.0`,
   npm-Veröffentlichung und GitHub-Release jeweils gesondert freigegeben. Der
   Eintrag im Node-RED-Katalog zeigte bei der lesenden Kontrolle um 21:12 UTC
   `1.2.0`; wie er aktualisiert wurde, ist nicht festgestellt.
4. Erledigt: Registry-Installation geprüft, zentraler
   [Release-Nachweis 1.2.0](RELEASE_1_2_0_DE.md) angelegt, Dokumente auf den
   veröffentlichten Stand gebracht.
5. Offen: Entscheidung zu Dependabot-PR #34 (Untergrenze für ImapFlow).
6. Offen aus `1.1.2`: ob das Parser-Verhalten an Mailparser gemeldet und ob
   für `1.1.1` ein Sicherheitshinweis veröffentlicht wird.

Die Freigaben für die Releases `1.1.0`, `1.1.1` und `1.1.2` galten nicht für
diesen Stand; die Freigaben für `1.2.0` gelten nicht für spätere Releases.
