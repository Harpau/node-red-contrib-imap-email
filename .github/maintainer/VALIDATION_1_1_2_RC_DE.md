# Lokale Abnahme: vorbereiteter Release-Stand 1.1.2

Stand: 27. Dezember 2026. Paket:
`@compeso/node-red-contrib-imap-email@1.1.2`, vorbereitet auf dem Branch
`claude/release-1.1.2`. Dies ist ein vorbereiteter Stand ohne Veröffentlichung
oder Git-Tag. Eine lesende npm-Abfrage am Prüftag ergab ausschließlich die
veröffentlichten Versionen `1.0.0`, `1.0.1`, `1.1.0` und `1.1.1` mit Dist-Tag
`latest` auf `1.1.1`; `1.1.2` war unbenutzt.

Ergänzt am 28. Dezember 2026 um die Provider-Abnahme des Maintainers und die
CI-Läufe. Der Stand liegt seitdem auf `main` (Merge-Commit `a9c4128`); es gibt
weiterhin keinen Tag `v1.1.2`, und npm `latest` ist `1.1.1`.

Abgeschlossen am 28. Dezember 2026: Version `1.1.2` ist mit Tag `v1.1.2`
(Merge-Commit `097f148`) auf npm und als GitHub-Release veröffentlicht. Die
Zuordnung steht im [Release-Nachweis 1.1.2](RELEASE_1_1_2_DE.md); dieses
Protokoll beschreibt die Stände davor.

Anders als der Kandidat `1.1.1` trägt dieser Stand bereits das Changelog-Datum
27.12.2026 und keine Kandidatenhinweise in den ausgelieferten Dateien. Das ist
eine Entscheidung des Maintainers vom 27.12.2026. Wird an einem anderen Tag
veröffentlicht, sind das Datum in `CHANGELOG.md` und die Überschrift in
`docs/RELEASE_DE.md` anzupassen; beides ändert den Tarball und seine Prüfsumme.
Am 28. Dezember 2026 hat der Maintainer das Datum auf den 28.12.2026
umgestellt; der daraus entstehende Release-Stand steht im Abschnitt
„Release-Datum 28. Dezember 2026“.

## Anlass

- Eine lesende Revision vom 22. Dezember 2026 fand in Version `1.1.1`: Eine
  einzelne eingehende Nachricht konnte `imap email in` dauerhaft anhalten, weil
  ihr Parsen nicht endete, oder die Node-RED-Laufzeit blockieren, weil ihr
  Parsen sehr viel Rechenzeit und Speicher brauchte. Die Nachrichtengröße war
  standardmäßig unbegrenzt. Ein Account ohne TLS lief stillschweigend
  unverschlüsselt weiter und sendete die Zugangsdaten im Klartext, wenn der
  Server kein `STARTTLS` anbot.
- Zwischen dem 21. und dem 24. Dezember 2026 erschienen Advisories der Stufe
  „high“ für domutils `<= 4.0.2` (GHSA-42h4-gpjh-8xhf, GHSA-qx47-vpjg-465w,
  GHSA-f3vc-4w2g-4762, GHSA-5pwf-qwq7-cwxj, GHSA-pvqx-4ghw-x6gp,
  GHSA-67qx-9g9r-35qr), transitiv über Mailparser, html-to-text und
  htmlparser2. Das Repository-Lockfile löste Mailparser `3.15.4` mit domutils
  `3.2.2` auf; `npm audit --omit=dev` und damit der CI-Schritt schlugen fehl.

## Änderungen und zugehörige Commits

Alle Commits kamen mit PR #25 als Merge-Commit `8a3ff14` nach `main`.

| Commit | Inhalt |
| --- | --- |
| `c460b04` | Parsen in einem Worker-Thread mit Zeit- und Heap-Grenze (`Parse time ms`, `Parse memory MB`); `Max bytes` standardmäßig 50 MB für neue Nodes; `STARTTLS`-Pflicht ohne TLS mit der neuen Account-Option `Unencrypted`; Status `invalid account` statt unbehandelter Ausnahme bei falschem Config-Node |
| `03a4a61` | Lockfile: Mailparser 3.15.15, Nodemailer 11.4.1, linkify-it 6.1.2; html-to-text, htmlparser2, domutils und elf weitere Pakete entfallen |
| `e8c916e` | Laufzeitanforderung Mailparser `^3.15.11`; Metadaten-Test und Changelog angepasst |
| `5876284` | Nur Test: Zeitfenster eines Integrationsszenarios an den Start des Parser-Threads angepasst |
| `ed5d816` | Parser-Frist beginnt erst nach Download-Ende und Bereitmeldung des Workers; eigene feste Startgrenze von 30 Sekunden |

Der Commit, der dieses Protokoll einführt, erhöht Paket und Lockfile auf
`1.1.2`, setzt das Changelog-Datum und aktualisiert `docs/RELEASE_DE.md`,
`AGENTS.md` sowie die Maintainer-Dokumente.

Gegenüber dem Release-Tag `v1.1.1` unterscheiden sich im ausgelieferten Paket:

- Runtime: `nodes/imap-email-in.js`, `nodes/imap-email-account.js`,
  `nodes/imap-email-ack.js`, `lib/imap-connection-check.js`; neu
  `lib/mail-parse.js`, `lib/mail-parse-worker.js`, `lib/mail-parser-host.js`.
- Editor und Hilfe: `nodes/imap-email-in.html`, `nodes/imap-email-account.html`.
- Beispiel: `examples/basic-at-least-once-flow.json` (drei Standardwerte).
- Dokumentation: `README.md`, `CHANGELOG.md`, `docs/RELEASE_DE.md`,
  `docs/design-decisions-imap-email.md`, `docs/KNOWN_ISSUES.md`.
- `package.json`: Version und Mailparser-Bereich.

Keine neuen produktiven Abhängigkeiten; die direkten Abhängigkeiten bleiben
ImapFlow und Mailparser. Keine Anhebung der Mindestversionen Node.js 22.0.0 /
Node-RED 4.0.0. Node-Typen, ACK-Token-Format und IMAP-Operationen sind
unverändert.

## Entscheidungen zur Prüfung durch den Maintainer

1. Versionsnummer: `1.1.2` ist als Sicherheits-Patch gewählt. Der Stand enthält
   drei neue Einstellungen, einen geänderten Standardwert und eine bewusste
   Verhaltensänderung. Nach der Regel in
   [LANGFRISTIGE_PFLEGE_EMPFEHLUNG_DE.md](LANGFRISTIGE_PFLEGE_EMPFEHLUNG_DE.md)
   wäre `1.2.0` die Alternative; Paket, Lockfile, Changelog und Dokumente wären
   dann anzupassen.
2. Die `STARTTLS`-Pflicht gilt auch für bestehende Accounts. Ein Account ohne
   TLS an einem Server ohne `STARTTLS` verbindet sich nach dem Update erst
   wieder, wenn `Unencrypted` gesetzt ist.
3. Ein gespeichertes `Max bytes = 0` bleibt unbegrenzt. Bestehende Flows mit
   diesem Wert sind erst nach manueller Änderung begrenzt.
4. Die Startgrenze des Parser-Threads ist fest 30 Sekunden und nicht
   einstellbar. Ein Thread, der nicht startet, wird mit
   `IMAP_EMAIL_PARSE_FAILED` gemeldet, nicht mit `IMAP_EMAIL_PARSE_TIMEOUT`.
5. Die Mailparser-Untergrenze `^3.15.11` schließt die betroffene
   domutils-Kette auch für Verbraucher mit eigenem Lockfile aus.

## Automatische Prüfung des Stands

Umgebung: Node.js 26.12.1, npm 11.20.0, macOS. Kein lokaler Versionsmanager;
Node.js 22.0.0, 22.x und 24.x wurden lokal nicht ausgeführt.

| Prüfung | Ergebnis |
| --- | --- |
| `npm ci --engine-strict --no-audit --no-fund` aus dem Repository-Lockfile | Erfolgreich |
| `npm audit --omit=dev`, Repository-Lockfile | 0 Schwachstellen |
| `npm test` (Unit-, Metadaten-, Beispiel- und echte Bibliotheksvertragstests mit lokalem synthetischem IMAP, synthetischen MIME-Nachrichten und echtem Parser-Worker) | 303/303 Tests bestanden, keine übersprungenen |
| `npm run pack:check` | 27 Dateien, keine Tests, Testschlüssel oder Entwicklungsdateien |
| `git diff --check` | Sauber |
| Frischer Tarball als Verbraucher ohne Repository-Lockfile mit `--engine-strict`, Paket allein | Erfolgreich; Auflösung ImapFlow 2.15.2, Mailparser 3.15.15, Nodemailer 11.4.1, ip-address 10.7.8, socks 2.8.11 |
| `npm audit --omit=dev` dieser Verbraucher-Installation | 0 Schwachstellen |
| Dateivergleich Tarball / Arbeitskopie / isolierte Installationen | Alle 27 ausgelieferten Dateien identisch |
| Isolierte Node-RED-4.1.18-Integration mit diesem Tarball (`npm run test:integration`) | 20/20 Tests bestanden, keine übersprungenen |
| Isolierte Node-RED-5.0.10-Integration mit diesem Tarball | 20/20 Tests bestanden, keine übersprungenen |
| Isolierte Node-RED-4.1.18-Integration mit der niedrigsten erlaubten Mailparser-Version (3.15.11, Nodemailer 11.1.0) | 20/20 Tests bestanden, keine übersprungenen |

Ergänzend am 27.12.2026 vor der Versionsanhebung mit demselben Runtime-Stand:
Parser-Tests dreimal und Integration zweimal unter künstlicher CPU-Last (ein
Lastprozess je Kern), jeweils ohne Fehler; Textausgabe von Mailparser 3.15.4
und 3.15.15 für drei Beispielnachrichten (nur HTML, `multipart/alternative`,
nur Text) identisch.

Die GitHub-CI hat den Runtime-Stand mit PR #25 geprüft: Lauf
[52145064468](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52145064468)
auf `ed5d816` und der Main-Lauf
[52145718029](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52145718029)
auf dem Merge-Commit `8a3ff14`, beide erfolgreich auf Node.js 22.0.0, 22.x,
24.x und 26.x einschließlich Produktions-Audit und Paketprüfung sowie in der
isolierten Integration gegen Node-RED 4.1.18 und 5.0.10. Zwei frühere Läufe
desselben PR schlugen fehl und sind behoben: Lauf 52139197698 am
Produktions-Audit (behoben mit `03a4a61`) und Lauf 52140341831 an einem
Zeitfenster der Integration gegen Node-RED 4.1.18 (behoben mit `5876284`).

Die weiteren Stände dieses Protokolls hat die GitHub-CI ebenfalls geprüft,
jeweils erfolgreich auf allen sieben Jobs:

| Stand | Lauf |
| --- | --- |
| PR #26, Release-Vorbereitung, `0ebe488` | [52147926122](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52147926122) |
| `main` nach PR #26, Merge-Commit `2f7d529` | [52148243060](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52148243060) |
| PR #28, Korrektur für Nodes aus `1.1.1`, `7b9ba5f` | [52157040041](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52157040041) |
| PR #27, Testpaket-Regel in `AGENTS.md`, `7e053c4` | [52157240323](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52157240323) |
| `main` nach PR #28, Merge-Commit `722f275` | [52163612285](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52163612285) |
| `main` nach PR #27, Merge-Commit `a9c4128` | [52163663098](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/52163663098) |

## Geprüfter Tarball

Datei: `compeso-node-red-contrib-imap-email-1.1.2.tgz`, erzeugt mit
`npm pack --pack-destination` außerhalb des Repositorys aus diesem Stand. Die
Datei ist durch `*.tgz` in `.gitignore` absichtlich nicht versioniert.

SHA-256:
`add83a911c83bada2e03b8e7f724fdce5fd5012811ad2acc03e85183225eab54`

27 Dateien, 76,5 kB komprimiert (76 530 Bytes), 285,1 kB entpackt. Der Tarball
enthält weder `.github/` noch `AGENTS.md`; dieses Protokoll und die
Maintainer-Dokumente ändern seine Prüfsumme nicht. Diesen konkreten Tarball
für den Provider-Test verwenden. Spätere Änderungen am Paketinhalt erzeugen
einen anderen Stand.

Überholt am 27.12.2026: Der Upgrade-Test des Maintainers mit diesem Tarball
fand einen Fehler im Editor. Der korrigierte Stand und sein Testpaket stehen im
Abschnitt „Upgrade-Test des Maintainers und Korrektur“. Die Datei bleibt als
Nachweis des ersten Kandidaten liegen und wird nicht mehr installiert.

## Technische Wirkung

- `imap email in` parst Nachrichten nicht mehr im Node-RED-Thread. Der Worker
  hat eine Frist (Standard 30 s, ab Download-Ende und Bereitmeldung) und eine
  Heap-Grenze (Standard 256 MB). Bei Überschreitung wird er beendet; die
  Nachricht geht mit `IMAP_EMAIL_PARSE_TIMEOUT`, `IMAP_EMAIL_PARSE_MEMORY` oder
  `IMAP_EMAIL_PARSE_FAILED` und ACK-Token auf Ausgang 2, der Abruf läuft mit
  der nächsten Nachricht weiter.
- Der Worker startet beim ersten Abruf eines Nodes und nach 30 Sekunden ohne
  Arbeit erneut. Das kostet einmalig einige hundert Millisekunden und zählt
  nicht gegen die Frist.
- Neue Input-Nodes und Flows ohne gespeicherten Wert begrenzen Nachrichten auf
  50 MB (`IMAP_EMAIL_MESSAGE_TOO_LARGE`).
- Ohne TLS-Haken muss die Verbindung per `STARTTLS` aufgewertet werden, sonst
  scheitert sie vor der Anmeldung mit einem TLS-Fehler.
- Frische Installationen erhalten Mailparser `>= 3.15.11` ohne html-to-text,
  htmlparser2 und domutils als eigene Pakete.
- Beide auslösenden Nachrichtenformen verhalten sich mit Mailparser 3.15.15
  unverändert (geprüft am 27.12.2026). Der Worker grenzt sie ein, behebt sie
  aber nicht; die Grenzen bleiben nötig.

## Upgrade-Test des Maintainers und Korrektur (27. Dezember 2026)

Der Maintainer hat den oben identifizierten Tarball über den Paletten-Manager
in seine lokale Node-RED-Installation hochgeladen, in der `1.1.1` installiert
war.

Befund: Der Editor markierte jeden bestehenden `imap email in`-Node als
ungültig; `Parse time ms` und `Parse memory MB` waren leer und rot. Beide
Einstellungen waren neue Pflicht-Zahlenfelder. Ein mit `1.1.1` gespeicherter
Node besitzt sie nicht, und Node-RED ergänzt Editor-Defaults bei bestehenden
Nodes nicht. Zweiter Befund bei der Analyse: Wurde ein solcher Node mit leeren
Feldern gespeichert, las die Laufzeit den leeren Wert als 0 und hob ihn auf
den Mindestwert an, also 1 Sekunde Parser-Frist und 64 MB statt der
Standardwerte. Die automatischen Prüfungen hatten das nicht erfasst, weil sie
die Laufzeit prüfen und kein Test den Editor mit einem älteren Flow öffnete.

Korrektur mit Commit `03e6fde`:

- Editor: Beide Einstellungen akzeptieren einen fehlenden oder leeren Wert; der
  Dialog zeigt dann den Standardwert.
- Laufzeit: Eine fehlende, leere oder mit `null` gespeicherte Zahl verwendet
  den Standardwert. Das gilt für alle Zahlen-Einstellungen der drei Nodes; bei
  `Max bytes` bedeutet ein leerer Wert nicht mehr „unbegrenzt“. Ausdrückliche
  Zahlen einschließlich 0 bleiben unverändert.
- Neuer Test `test/editor-legacy-nodes.test.js` mit den Nodes, wie der
  Beispiel-Flow von `1.1.1` sie speichert; Release-Checkliste und `AGENTS.md`
  verlangen jetzt eine Upgrade-Prüfung.

| Prüfung des korrigierten Stands | Ergebnis |
| --- | --- |
| `npm test` | 314/314 Tests bestanden, keine übersprungenen |
| `npm audit --omit=dev` | 0 Schwachstellen |
| `npm run pack:check` | 27 Dateien |
| Isolierte Integration gegen Node-RED 4.1.18 und 5.0.10 | je 20/20 Tests bestanden |
| Echter Editor von Node-RED 5.0.10 mit dem Beispiel-Flow von `1.1.1`, erster Kandidat | `imap email in` ungültig, zweimal „Ungültige Nummer“; Fehler nachgestellt |
| Derselbe Flow im echten Editor mit dem korrigierten Paket | Alle drei Nodes gültig; der Dialog zeigt 30000 und 256 ohne markierte Felder; nach „Fertig“ sind beide Werte gespeichert; leere Werte gültig, ein Text wie „soon“ ungültig |
| Upload über die Schnittstelle des Paletten-Managers (`POST /nodes`) in eine Node-RED-5.0.10-Instanz mit installiertem erstem Kandidaten | Paket mit gleicher Nummer `1.1.2`: abgelehnt mit „Module already loaded“; Testpaket `1.1.2-rc.2`: angenommen, nach Neustart geladen, alle drei Nodes gültig |

Im echten Editor wurde nur Node-RED 5.0.10 geprüft, nicht 4.1.18.

Nummerierung der Testpakete, Entscheidung des Maintainers vom 27.12.2026: Das
Release bleibt `1.1.2`. Weil Node-RED den Upload einer bereits installierten
Versionsnummer ablehnt, tragen korrigierte Testpakete eine Vorab-Nummer
(`1.1.2-rc.2`, weitere Runden `rc.3` und so weiter). Das Testpaket wird aus
dem exportierten Commit gebaut, in dem nur die Versionsnummer gesetzt ist;
`package.json` im Repository bleibt bei `1.1.2`.

Korrigierter Release-Stand, Tarball aus Commit `03e6fde`, nicht abgelegt und
mit `npm pack` reproduzierbar:
`5852fe9b07066c667e6db6b48053dd7387136516d7017ff14b23489a2eb48734`

Testpaket für die Abnahme, Datei
`compeso-node-red-contrib-imap-email-1.1.2-rc.2.tgz`, unversioniert im
Wurzelverzeichnis:
`f3f6e4da599c9e983170b80aff2a8f6f2019b2700c4aaf1488bb08569a10bb47`

27 Dateien, 77 369 Bytes. Es unterscheidet sich vom Release-Stand in genau
einer Zeile, der Versionsnummer in `package.json`; alle übrigen 26 Dateien sind
bytegleich. Ein später veröffentlichtes `1.1.2` ist damit nicht bytegleich zum
abgenommenen Testpaket.

## Provider-Abnahme des Maintainers (28. Dezember 2026)

Der Maintainer hat das oben identifizierte Testpaket `1.1.2-rc.2` (SHA-256
`f3f6e4d…`) über den Paletten-Manager in seine lokale Node-RED-Installation
unter `~/.node-red` hochgeladen und mit einem echten IMAP-Postfach geprüft.
Das Ergebnis hat er am 28. Dezember 2026 gemeldet. Der Provider wird hier
nicht genannt; Zugangsdaten und Endpunkte sind nicht Bestandteil dieses
Protokolls. Die ersten vier Zeilen wurden am selben Tag lesend an der
Installation festgestellt, die Szenarien stammen aus der Meldung des
Maintainers.

| Punkt | Nachweis |
| --- | --- |
| Laufzeit | Node-RED 5.0.11 (global installiert), Node.js 26.12.1 |
| Installierter Stand | `@compeso/node-red-contrib-imap-email@1.1.2-rc.2`; die von Node-RED unter `nodes/` abgelegte Paketdatei hat die Prüfsumme des Testpakets, alle 27 installierten Dateien sind bytegleich zu seinem Inhalt |
| Aufgelöste Abhängigkeiten | ImapFlow 2.9.1 (aus der bestehenden Installation, niedrigste erlaubte Version), Mailparser 3.15.15, Nodemailer 11.4.1 |
| Produktions-Audit | In der Installation des Maintainers nicht ausgeführt. Dieselbe Auflösung in einem leeren Verzeichnis nachgebaut (Testpaket mit ImapFlow 2.9.1): `npm audit --omit=dev` mit 0 Schwachstellen |
| `imap email in`: Abruf von Nachrichten ohne Anhang | erfolgreich |
| `imap email in`: Abruf von Nachrichten mit Anhang | erfolgreich |
| ACK `flag` mit Setzen von `\Seen` | erfolgreich |
| ACK `delete` | erfolgreich |

Ergebnis laut Maintainer: Alles hat einwandfrei funktioniert.

Nicht gemeldet und damit nicht Bestandteil dieser Abnahme: ACK `copy` und ACK
`move`, ausdrücklich eine HTML-Nachricht, die TLS-Einstellung des Accounts,
ein Account ohne TLS gegen einen Server mit `STARTTLS`, Fehlanmeldung,
überschrittene Parser- und Größengrenzen, partielle Fehler, Throttling und
Lasttest. Eine gesonderte Aussage, dass die bestehenden Nodes nach dem Upload
ohne Änderung gültig waren, liegt nicht vor. Die automatisierte Integration
lief mit Node-RED 4.1.18 und 5.0.10 und ImapFlow 2.15.2, die manuelle Abnahme
mit Node-RED 5.0.11 und ImapFlow 2.9.1.

## Release-Datum 28. Dezember 2026

Entscheidung des Maintainers vom 28.12.2026: Der Changelog-Eintrag und die
Überschrift „Release 1.1.2“ in `docs/RELEASE_DE.md` tragen den 28.12.2026
statt des 27.12.2026 (Commit `97d1a7e`). Sonst ändert sich keine ausgelieferte
Datei.

Release-Stand mit diesem Datum, Tarball nicht abgelegt und mit `npm pack`
reproduzierbar; zweimal gepackt, beide Male dieselbe Prüfsumme:
`46d950676d3a86150530c4f9ba761db69007c21820a32034d20c4b829af0e1e9`

27 Dateien, 77 365 Bytes. Dieser Stand ersetzt den Release-Stand `5852fe9…`
aus dem Abschnitt „Upgrade-Test des Maintainers und Korrektur“. Vom
abgenommenen Testpaket `1.1.2-rc.2` unterscheidet er sich in genau drei
Zeilen: der Versionsnummer in `package.json`, der Überschrift des Eintrags
`1.1.2` in `CHANGELOG.md` und der Überschrift „Release 1.1.2“ in
`docs/RELEASE_DE.md`. Die übrigen 24 Dateien, darunter alle Dateien in
`nodes/` und `lib/`, sind bytegleich.

| Prüfung dieses Stands | Ergebnis |
| --- | --- |
| `npm test` | 314/314 Tests bestanden, keine übersprungenen |
| `npm run pack:check` | 27 Dateien |
| Dateivergleich mit dem Testpaket `1.1.2-rc.2` | 3 Dateien mit je einer geänderten Zeile, 24 Dateien identisch |

Wird an einem anderen Tag veröffentlicht, ist das Datum erneut anzupassen;
das ändert Tarball und Prüfsumme wieder.

## Nicht geprüft

- Node.js 22.0.0, 22.x und 24.x lokal; der Nachweis dafür ist die GitHub-CI.
- Gegen einen echten Provider: ACK `copy` und `move`, Fehlanmeldung,
  überschrittene Parser- und Größengrenzen, ein Account ohne TLS, partielle
  Fehler und Throttling. Die Provider-Abnahme deckt den Abruf mit und ohne
  Anhang sowie ACK `flag` und `delete` ab.
- Langsame Hardware. Die Startzeit des Parser-Threads und die Reserve der
  Startgrenze wurden dort nicht gemessen.
- Verhalten unter Speicherdruck des gesamten Systems; geprüft ist die
  Heap-Grenze des Workers.

## Offene Release-Voraussetzungen

1. Erledigt: Pull Requests #25, #26, #28 und #27 sind in `main` gemergt; die
   GitHub-Actions-Läufe auf den PR-Ständen und auf `main` waren erfolgreich
   (siehe „Automatische Prüfung des Stands“).
2. Durchgeführt am 28. Dezember 2026 im Umfang des Abschnitts
   „Provider-Abnahme des Maintainers“: Abruf mit und ohne Anhang, ACK `flag`
   und `delete` mit dem Testpaket `1.1.2-rc.2`. Vorgesehen waren nach
   Abschnitt 5 der [Release-Checkliste](../../docs/RELEASE_DE.md) und wegen
   der geänderten Runtime mindestens: Account mit TLS, Abruf einer
   HTML-Nachricht und einer Nachricht mit Anhang, ACK `flag`, `copy`, `move`,
   `delete`; falls genutzt, ein Account ohne TLS gegen einen Server mit
   `STARTTLS`. Davon sind ACK `copy` und `move` nicht geprüft. Ob der
   geprüfte Umfang für die Freigabe genügt, entscheidet der Maintainer.
3. Erledigt bis auf den Katalog-Refresh: Der Maintainer hat am 28. Dezember
   2026 Tag `v1.1.2`, npm-Veröffentlichung und GitHub-Release jeweils
   gesondert freigegeben und den Katalog-Refresh ausgenommen. Der Katalog
   zeigte an diesem Tag noch `1.1.1`.
4. Erledigt: Registry-Installation geprüft, zentraler
   [Release-Nachweis 1.1.2](RELEASE_1_1_2_DE.md) angelegt, Dokumente auf den
   veröffentlichten Stand gebracht.
5. Offen: Entscheidung des Maintainers, ob das Parser-Verhalten an Mailparser
   gemeldet und ob für Version `1.1.1` ein Sicherheitshinweis veröffentlicht
   wird.

Die Freigaben für die Releases `1.1.0` und `1.1.1` galten nicht für diesen
Stand; die Freigaben für `1.1.2` gelten nicht für spätere Releases.
