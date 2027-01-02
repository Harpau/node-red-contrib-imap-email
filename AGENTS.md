# AGENTS.md

## Projektziel

Dieses Repository ist ein eigenständiges Node-RED npm-Paket.

## Aktueller Stand und Einstieg für neue Chats

Stand 02.01.2027: Version `1.3.3` ist für die Veröffentlichung vorbereitet,
aber nicht getaggt und nicht veröffentlicht; npm `latest` bleibt `1.3.2`.
Inhalt: Lehnt der Server eine ACK-Aktion ab, nennt `msg.imapAck.error` seinen
Grund (PR #48). Laufzeitanforderungen und Mindestversionen wie 1.3.2. Paket,
Lockfile und CHANGELOG tragen `1.3.3` mit Datum 02.01.2027. Der Maintainer hat
mit dem Testpaket `1.3.3-rc.1` am 01.01.2027 bestehende Nodes, Anmeldung, Abruf
und die vier ACK-Aktionen erfolgreich geprüft; eine abgelehnte Aktion konnte er
nicht prüfen, sie ist nur am synthetischen Server belegt (siehe
[RC-Prüfprotokoll 1.3.3](.github/maintainer/VALIDATION_1_3_3_RC_DE.md)). Wird an
einem anderen Tag veröffentlicht, sind das Datum im CHANGELOG und in
`docs/RELEASE_DE.md` anzupassen. Tag, npm-Veröffentlichung, GitHub-Release und
Katalog-Refresh brauchen eigene Freigaben. Seit PR #47 prüft der Projekt-Skill
`.claude/skills/verify-node-red-imap-email` die Nodes in einem echten Node-RED.

Stand 01.01.2027: Version `1.3.2` ist auf npm als `latest` veröffentlicht,
Tag `v1.3.2` und GitHub-Release sind öffentlich, die Installation aus der
Registry ist geprüft. Inhalt: Laufzeitanforderung ImapFlow `^2.15.2` statt
`^2.9.1` (PR #44). ImapFlow vor 2.15.2 baut aus einer kurzen Serverantwort,
die Milliarden Nachrichten nennt, eine UID-Liste auf; eine solche Antwort auf
ACK `copy` oder `move` blockierte den Node-RED-Prozess für Sekunden oder
beendete ihn (nachgestellt mit ImapFlow 2.9.1 und 2.15.0). Ein Update ersetzt
jetzt ein älteres ImapFlow; frühere Updates behielten es. `nodes/` und `lib/`
wie 1.3.1; Mailparser `^3.15.11` und die Mindestversionen bleiben. Alle
Zuordnungen stehen im
[Release-Nachweis 1.3.2](.github/maintainer/RELEASE_1_3_2_DE.md). Der
Maintainer hat mit dem Testpaket `1.3.2-rc.1` am 01.01.2027 Upload, Anmeldung,
Abruf sowie ACK `flag`, `copy`, `move` und `delete` erfolgreich geprüft; in
seiner Installation liegt danach ImapFlow 2.16.0 (siehe
[RC-Prüfprotokoll 1.3.2](.github/maintainer/VALIDATION_1_3_2_RC_DE.md)). Der
Node-RED-Katalog zeigt `1.3.2`; der Release ist abgeschlossen. Offen ist die
Entscheidung über eine OAuth2-Token-Quelle zur Laufzeit. Die Freigaben für
1.3.2 gelten nicht für spätere Releases.

Stand 31.12.2026: Version `1.3.1` wurde auf npm veröffentlicht (damals
`latest`), Tag `v1.3.1` und GitHub-Release sind öffentlich, die Installation
aus der Registry ist geprüft. Inhalt: Die Dialoge zeigen und behalten eine
Umgebungsvariable wie `${BATCH_SIZE}` in einem Zahlenfeld; vorher überschrieb
„Fertig“ sie mit einem leeren Wert (PR #41). Laufzeit, Laufzeitanforderungen und
Mindestversionen wie 1.3.0. Alle Zuordnungen stehen im
[Release-Nachweis 1.3.1](.github/maintainer/RELEASE_1_3_1_DE.md). Der
Maintainer hat seinen Test mit dem Testpaket `1.3.1-rc.1` als erfolgreich
gemeldet, ohne den Umfang zu nennen (siehe
[RC-Prüfprotokoll 1.3.1](.github/maintainer/VALIDATION_1_3_1_RC_DE.md)). Der
Node-RED-Katalog zeigte `1.3.1`; der Release ist abgeschlossen. Der
Dependabot-PR #34 (Lockfile auf ImapFlow 2.15.2) ist seit dem 31.12.2026
gemergt. Die Freigaben für 1.3.1 gelten nicht für spätere Releases.

Stand 31.12.2026: Version `1.3.0` wurde auf npm veröffentlicht (damals
`latest`), Tag `v1.3.0` und GitHub-Release sind öffentlich, die Installation
aus der Registry ist geprüft. Inhalt: Kennzeichen für erneut ausgegebene Nachrichten
(`msg.imap.delivery.redelivered`, `attempt`), strukturierte Adressen
(`msg.email.addresses`), gegliederte Editor-Dialoge mit Hinweisen zu
Wertebereichen und Prüfung von Zielordner und Flags, eine Korrektur für
mehrfach vorhandene Adress-Header; Laufzeitanforderungen und Mindestversionen
wie 1.2.0. Alle Zuordnungen stehen im
[Release-Nachweis 1.3.0](.github/maintainer/RELEASE_1_3_0_DE.md). Der
Maintainer hat seinen Test mit dem Testpaket `1.3.0-rc.1` als erfolgreich
gemeldet und als Provider-Abnahme anerkannt, ohne den Umfang zu nennen (siehe
[RC-Prüfprotokoll 1.3.0](.github/maintainer/VALIDATION_1_3_0_RC_DE.md)). Der
Node-RED-Katalog zeigte `1.3.0`; der Release ist abgeschlossen. Die Freigaben
für 1.3.0 gelten nicht für spätere Releases.

Stand 29.12.2026: Version `1.2.0` wurde auf npm veröffentlicht (damals
`latest`), Tag `v1.2.0` und GitHub-Release sind öffentlich, die Installation
aus der Registry ist geprüft. Inhalt: Fehlermeldungen mit der Antwort
des Servers (`msg.error.responseStatus`, `responseText`,
`serverResponseCode`), englische Token-Fehler, eine Korrektur für bereits
vorhandene Zielordner bei `move` und `copy`, ergänzte Hilfetexte, drei weitere
Beispiel-Flows und ein für Erstnutzer neu gegliedertes README mit
`CONTRIBUTING.md`; Laufzeitanforderungen und Mindestversionen wie 1.1.2. Alle
Zuordnungen stehen im
[Release-Nachweis 1.2.0](.github/maintainer/RELEASE_1_2_0_DE.md). Der Test des
Maintainers mit dem Testpaket `1.2.0-rc.1` steht im
[RC-Prüfprotokoll 1.2.0](.github/maintainer/VALIDATION_1_2_0_RC_DE.md):
Upgrade, Fehlertext, `move` in einen vorhandenen Ordner, Beispiele und Hilfe
erfolgreich; ACK `copy`, `flag` und `delete` mit dieser Version nicht geprüft.
Der Node-RED-Katalog zeigte `1.2.0`; der Release ist abgeschlossen. Die Freigaben für 1.2.0 gelten
nicht für spätere Releases.

Stand 28.12.2026: Version `1.1.2` wurde auf npm veröffentlicht (damals
`latest`), Tag `v1.1.2` und GitHub-Release sind öffentlich, die Installation
aus der Registry ist geprüft. Inhalt: Mail-Parsing in einem Worker-Thread mit Zeit-,
Heap- und Startgrenze, Standardgrenze 50 MB für die Nachrichtengröße neuer
Input-Nodes, STARTTLS-Pflicht für Accounts ohne TLS mit der neuen Option
`Unencrypted` und Laufzeitanforderung Mailparser `^3.15.11` wegen der
Advisories in domutils. Alle Zuordnungen stehen im
[Release-Nachweis 1.1.2](.github/maintainer/RELEASE_1_1_2_DE.md). Die
Provider-Abnahme des Maintainers mit dem Testpaket `1.1.2-rc.2` steht im
[RC-Prüfprotokoll 1.1.2](.github/maintainer/VALIDATION_1_1_2_RC_DE.md): Abruf
mit und ohne Anhang, ACK `flag` und `delete` erfolgreich; ACK `copy` und
`move` nicht geprüft. Der Node-RED-Katalog ist aktualisiert und zeigt `1.1.2`;
der Release ist abgeschlossen. Nicht entschieden ist, ob das Parser-Verhalten
an Mailparser gemeldet wird. Die Freigaben für 1.1.2 gelten nicht für spätere
Releases.

Stand 25.10.2026: Version `1.1.1` wurde auf npm veröffentlicht (damals
`latest`), Tag `v1.1.1` und GitHub-Release sind öffentlich, die Installation
aus der Registry ist geprüft. Inhalt: Laufzeitanforderungen ImapFlow `^2.9.1` und
Mailparser `^3.12.4` wegen der Advisories in Nodemailer und ip-address sowie
an ImapFlow 2.9.1 angeglichene Vertragstests; Runtime unverändert. Der
Node-RED-Katalog ist aktualisiert und zeigt `1.1.1`; der Release ist
abgeschlossen. Alle Zuordnungen stehen im
[Release-Nachweis 1.1.1](.github/maintainer/RELEASE_1_1_1_DE.md). Release
`1.1.0` vom 16.09.2026 ist historisch dokumentiert; das damalige
npm-README-Anzeigeproblem hat sich laut Nutzer erledigt. Die Freigaben für
1.1.0 und 1.1.1 gelten nicht für spätere Releases.

Vor neuen Änderungen lesen:

- [RC-Prüfprotokoll 1.3.3](.github/maintainer/VALIDATION_1_3_3_RC_DE.md): lokale
  Nachweise des vorbereiteten Stands 1.3.3, Upgrade-Test, Testpaket
  `1.3.3-rc.1`, Test des Maintainers und offene Release-Voraussetzungen.
- [Release-Nachweis 1.3.2](.github/maintainer/RELEASE_1_3_2_DE.md): verbindliche
  Zuordnung von Commit, Tag, CI, Tarball, npm-Veröffentlichung,
  Registry-Installation, GitHub-Release und Katalog.
- [RC-Prüfprotokoll 1.3.2](.github/maintainer/VALIDATION_1_3_2_RC_DE.md): lokale
  Nachweise, Nachstellung, Upgrade-Test, Testpaket `1.3.2-rc.1` und Test des
  Maintainers.
- [Release-Nachweis 1.3.1](.github/maintainer/RELEASE_1_3_1_DE.md): verbindliche
  Zuordnung von Commit, Tag, CI, Tarball, npm-Veröffentlichung,
  Registry-Installation, GitHub-Release und Katalog.
- [RC-Prüfprotokoll 1.3.1](.github/maintainer/VALIDATION_1_3_1_RC_DE.md): lokale
  Nachweise, Testpaket `1.3.1-rc.1` und Test des Maintainers.
- [Release-Nachweis 1.3.0](.github/maintainer/RELEASE_1_3_0_DE.md): verbindliche
  Zuordnung von Commit, Tag, CI, Tarball, npm-Veröffentlichung,
  Registry-Installation, GitHub-Release und Katalog.
- [RC-Prüfprotokoll 1.3.0](.github/maintainer/VALIDATION_1_3_0_RC_DE.md): lokale
  Nachweise, Testpaket `1.3.0-rc.1` und Test des Maintainers.
- [Release-Nachweis 1.2.0](.github/maintainer/RELEASE_1_2_0_DE.md): verbindliche
  Zuordnung von Commit, Tag, CI, Tarball, npm-Veröffentlichung,
  Registry-Installation, GitHub-Release und Katalog.
- [RC-Prüfprotokoll 1.2.0](.github/maintainer/VALIDATION_1_2_0_RC_DE.md): lokale
  Nachweise, Testpaket `1.2.0-rc.1` und Test des Maintainers.
- [Release-Nachweis 1.1.2](.github/maintainer/RELEASE_1_1_2_DE.md): verbindliche
  Zuordnung von Commit, Tag, CI, Tarball, npm-Veröffentlichung,
  Registry-Installation, GitHub-Release und Katalog-Refresh.
- [RC-Prüfprotokoll 1.1.2](.github/maintainer/VALIDATION_1_1_2_RC_DE.md): lokale
  Nachweise, Upgrade-Test, Testpaket `1.1.2-rc.2` und Provider-Abnahme.
- [Release-Nachweis 1.1.1](.github/maintainer/RELEASE_1_1_1_DE.md): verbindliche
  Zuordnung von Commit, Tag, CI, Tarball, npm-Veröffentlichung,
  Registry-Installation und Katalog-Refresh.
- [Release-Nachweis 1.1.0](.github/maintainer/RELEASE_1_1_0_DE.md): historische
  Zuordnung von Commit, Tag, CI, Tarball, Veröffentlichung und lokaler Testinstallation.
- [Maintainer-Briefing](.github/maintainer/MAINTAINER_BRIEFING_DE.md): Architektur
  und unveränderliche Anforderungen.
- [Startprompt](.github/maintainer/CODEX_START_PROMPT_DE.md): Einstieg und Prüfablauf.
- [RC-Prüfprotokoll 1.1.1](.github/maintainer/VALIDATION_1_1_1_RC_DE.md): lokale
  Nachweise des Kandidaten 1.1.1, CI-Läufe und Provider-Abnahme.

Historische RC-/Provider-Protokolle beschreiben ihren damaligen Prüfstand.
Dort noch offene Schritte nicht als heute offene Release-Aufgaben behandeln.
Aktuellen Git-Arbeitsbaum und installierte Paketdateien prüfen; gleiche
Versionsnummern allein belegen keinen identischen Artefaktstand.

## Paket

- GitHub-Repository: Harpau/node-red-contrib-imap-email
- npm-Paketname: @compeso/node-red-contrib-imap-email
- Internes Node-RED-Typpräfix: imap-email
- Sichtbare Node-Namen:
  - imap email account
  - imap email in
  - imap email ack

## Zielarchitektur

Das Paket stellt flexible IMAP-Nodes für Node-RED bereit.

Die Verarbeitung muss für sehr große Postfächer geeignet sein. Der Eingangsnode darf nicht unbeschränkt das gesamte Postfach durchsuchen. Eine bounded-front-window-Logik oder eine gleichwertig sichere, begrenzte Strategie ist verbindlich.

## Öffentliche Nodes

### imap-email account

Interner Node-RED-Typ:
- imap-email account

Sichtbarer Name:
- imap email account

Zweck:
- gemeinsame IMAP-Kontokonfiguration
- Host, Port, TLS, Zertifikatsprüfung, Benutzername, Passwort
- ohne TLS ist STARTTLS Pflicht; eine unverschlüsselte Verbindung nur mit der ausdrücklichen Option Unencrypted
- optionaler statischer OAuth2-Access-Token; automatische Beschaffung und Erneuerung sind nicht implementiert
- gemeinsame kurzlebige Startprüfung für aktive Input-/ACK-Nodes; höchstens 30 Sekunden, keine dauerhafte Verbindung und keine Mailbox-/ACK-Rechteprüfung

### imap-email in

Interner Node-RED-Typ:
- imap-email in

Sichtbarer Name:
- imap email in

Zweck:
- extern getriggerter IMAP-Eingangsnode
- bounded front-window fetch
- portionsweise Ausgabe von E-Mails
- geeignet für große Postfächer
- Ausgabe von msg.imap.ackToken zur späteren Verarbeitung mit imap-email ack

Selektionsoptionen:
- Deleted: ignore / only deleted / not deleted
- Seen: ignore / only seen / not seen
- Answered: ignore / only answered / not answered
- Flagged: ignore / only flagged / not flagged

Konfigurationskonzepte:
- Batch size
- Front window
- Max inflight
- Retry after ms
- UIDs/command
- Attachments optional
- Raw source optional
- Diagnostics off/stats/debug
- Max bytes (Standard 50 MB für neue Nodes, 0 = unbegrenzt)
- Parse time ms und Parse memory MB (Grenzen des Parser-Workers)

Nachrichteninhalt ist ungeprüfte Fremdeingabe. Das Parsen läuft in einem
Worker-Thread mit Zeit-, Heap- und Startgrenze und darf nicht in den
Node-RED-Thread zurückverlegt werden. Eine Nachricht, die eine Grenze
überschreitet, geht mit ACK-Token auf den Fehlerausgang; der Abruf läuft weiter.

### imap-email ack

Interner Node-RED-Typ:
- imap-email ack

Sichtbarer Name:
- imap email ack

Zweck:
- einheitlicher Abschlussnode für erfolgreich oder fehlerhaft verarbeitete Mails
- mehrere unterschiedlich konfigurierte imap email ack Nodes sollen in einem Flow parallel einsetzbar sein

Öffentliche Aktionen:
- `delete`: Mail löschen, nur mit `UIDPLUS` und bestätigter begrenzter Entfernung
- `move`: Mail in Zielordner verschieben, nur mit nativer `MOVE`-Capability
- `copy`: Mail kopieren und konfigurierte Flags danach auf der Quelle ändern
- `flag`: Mail behalten und Flags setzen oder entfernen
- Modus `set by msg.imap.ackAction`: eine der genannten Aktionen aus der Nachricht wählen

Erfolgreiche Aktionen schließen die Inflight-Verarbeitung ab. Fehlgeschlagene
Aktionen behalten Inflight für einen Retry; partielle Serveränderungen werden
nicht zurückgerollt. Es gibt keinen eigenen öffentlichen `keep`- oder `retry`-
Befehl; erneute Ausgabe hängt von Inflight-Frist, Mailbox und Auswahlfiltern ab.

Konfigurierbare Flags:
- \Seen
- \Answered
- \Flagged
- \Deleted

## Nicht-Ziele

- Keine Registrierung anderer öffentlicher Node-RED-Typen als imap-email account, imap-email in und imap-email ack.
- Keine Veröffentlichung unter einem anderen Paketnamen als @compeso/node-red-contrib-imap-email.
- Keine öffentliche Veröffentlichung, solange Dokumentation, Tests und Beispiele nicht konsistent sind.
- Keine unbeschränkte Suche über sehr große Postfächer.
- Keine Speicherung von Zugangsdaten, Tokens oder privaten Endpunkten in Tests, Beispielen oder Dokumentation.

## Versions- und Kompatibilitätsregeln

- Node.js-Mindestversion: >=22.0.0
- Node-RED-Mindestversion: >=4.0.0
- Neue Laufzeit- oder Node-RED-Anforderungen nur nach Begründung einführen.
- Die Entwicklungsfassung begann mit Version 0.1.0.
- Version 0.2.0 dokumentiert die Pre-1.0-Kompatibilitätsumstellung auf Node.js >=22.0.0 und Node-RED >=4.0.0.
- Versionen 1.0.0, 1.0.1, 1.1.0, 1.1.1, 1.1.2, 1.2.0, 1.3.0, 1.3.1 und 1.3.2 sind veröffentlicht. Für künftige Releases gelten die aktuellen Prüfungen in docs/RELEASE_DE.md; historische Nachweise ersetzen keine neue Abnahme geänderter Laufzeit.
- Version 1.1.1 (25.10.2026) hebt die Laufzeitanforderungen auf ImapFlow ^2.9.1 und Mailparser ^3.12.4 bei unveränderten Mindestversionen Node.js >=22.0.0 und Node-RED >=4.0.0.
- Version 1.1.2 (28.12.2026) hebt die Laufzeitanforderung auf Mailparser ^3.15.11 bei unverändertem ImapFlow ^2.9.1 und unveränderten Mindestversionen. Sie ändert die Runtime (Parser-Worker, Größengrenze, STARTTLS-Pflicht).
- Version 1.2.0 (29.12.2026) bringt Fehlermeldungen mit Servertext, weitere Beispiele und ein neu gegliedertes README; Laufzeitanforderungen und Mindestversionen wie 1.1.2.
- Version 1.3.0 (31.12.2026) bringt Wiederzustellungs-Kennzeichen, strukturierte Adressen und gegliederte, prüfende Editor-Dialoge; Laufzeitanforderungen und Mindestversionen wie 1.2.0.
- Version 1.3.1 (31.12.2026) behält Umgebungsvariablen in Zahlenfeldern beim Schließen eines Dialogs; Laufzeit, Laufzeitanforderungen und Mindestversionen wie 1.3.0.
- Version 1.3.2 (01.01.2027) hebt die Laufzeitanforderung auf ImapFlow ^2.15.2 bei unverändertem Mailparser ^3.15.11 und unveränderten Mindestversionen; Laufzeitcode wie 1.3.1.
- Version 1.3.3 ist für die Veröffentlichung vorbereitet, aber noch nicht veröffentlicht: Der Fehler einer vom Server abgelehnten ACK-Aktion nennt dessen Antwort; Laufzeitanforderungen und Mindestversionen wie 1.3.2.

## package.json-Regeln

- package.json name muss lauten: @compeso/node-red-contrib-imap-email
- repository, homepage und bugs müssen auf Harpau/node-red-contrib-imap-email zeigen, sofern nicht ausdrücklich anders vorgegeben.
- package.json muss eine gültige "node-red"-Sektion enthalten.
- Alle Einträge in "node-red.nodes" müssen auf existierende JavaScript-Dateien zeigen.
- Alle Node-RED-Typen in package.json, JavaScript und HTML müssen konsistent sein.
- publishConfig.access darf public bleiben.
- Kein npm publish ohne ausdrückliche menschliche Freigabe.

## Node-RED-Regeln

- RED.nodes.registerType(...) darf nur die öffentlichen Typen dieses Pakets verwenden.
- HTML-Dateien müssen dieselben Typnamen verwenden wie die passenden JavaScript-Dateien.
- data-template-name, data-help-name und RED.nodes.registerType(...) müssen konsistent sein.
- Palette-Labels dürfen benutzerfreundlich imap email account, imap email in und imap email ack heißen.
- Interne Typen sollen imap-email account, imap-email in und imap-email ack heißen.
- Beispiel-Flows gehören in examples.
- README.md muss Installation, Konfiguration, Beispiel-Flows, Delivery-Semantik, große Postfächer und Grenzen dokumentieren.

## Testregeln

Vor jedem größeren Abschluss ausführen:

- npm install
- npm test
- npm run pack:check

Wenn npm run pack:check nicht verfügbar ist:

- npm pack --dry-run

Tests müssen insbesondere abdecken:

- package.json-Metadaten
- Node-RED-Registry
- Laden aller Node-Dateien
- Konsistenz zwischen package.json, JS und HTML
- Beispiele im examples-Ordner
- bounded front-window Verhalten
- UID-Range-/Chunking-Logik
- Selektionslogik für Deleted, Seen, Answered und Flagged
- Ack-Aktionsplanung
- Abgelehnte ACK-Befehle (STORE, COPY, MOVE, EXPUNGE) nennen die Antwort des Servers; der dafür genutzte ImapFlow-Logger erhält weder Protokollverkehr noch Anmeldedaten
- Batch-/Flush-Verhalten von imap email ack
- Fehlerpfade ohne echte IMAP-Zugangsdaten
- Startprüfung einschließlich geteilter Probe, Timeout, Close/Redeploy und Statuspriorität
- bestätigte begrenzte Löschung für ACK und Input-Fensterbereinigung; keine mailboxweite Suche und kein Erfolg bei unbestätigter Entfernung
- Parser-Worker: Zeit-, Heap- und Startgrenze, Frist erst nach Download-Ende und Bereitmeldung, kein Laden von Mailparser im Node-RED-Thread
- Standardgrenze für die Nachrichtengröße und Fehlerausgabe mit ACK-Token bei überschrittenen Grenzen
- STARTTLS-Pflicht für Accounts ohne TLS und die Option Unencrypted
- Editor-Dialoge: Wertebereiche und Flag-Regeln stimmen mit der Laufzeit überein; eine Zahl außerhalb des Bereichs erzeugt nur einen Hinweis und macht den Node nicht ungültig; eine Umgebungsvariable in einem Zahlenfeld wird angezeigt, bleibt beim Schließen erhalten und gilt als gültig
- Wiederzustellungs-Kennzeichen: Zählung über abgelaufene Inflight-Einträge hinweg, begrenzt nach Zeit und Anzahl, Ende mit erfolgreichem ACK, unverändertes ACK-Token
- Strukturierte Adressen: Aufbau im Parser-Worker, Gruppen, mehrfache und fehlende Header
- ImapFlow-Untergrenze: Eine übergroße COPYUID-Antwort baut keine UID-Map auf; ACK `copy` und `move` gelingen damit
- Upgrade bestehender Flows: Nodes, die eine frühere Version gespeichert hat, bleiben im Editor gültig; neue Einstellungen akzeptieren fehlende und leere Werte und verwenden dann ihren Standardwert

Bei Änderungen an Startprüfung, IMAP-Bibliotheksverträgen oder Lifecycle zusätzlich
die isolierte Node-RED-Integration mit frisch gepacktem Modul ausführen:
`NODE_RED_TEST_DIR=/path/to/isolated-install npm run test:integration`.
Einrichtung und vollständige Abnahmematrix stehen in `docs/RELEASE_DE.md`.

## Testpakete für den Nutzer

Zum Testen neuer Versionen dem Nutzer immer ein lokales Paket bereitstellen,
das er über den Node-RED-Paletten-Manager installieren kann. Keinen
npm-Befehl für die Node-RED-Installation des Nutzers als Ersatz angeben.

- Mit `npm pack --pack-destination <Verzeichnis außerhalb des Repositorys>`
  packen und die Datei als `compeso-node-red-contrib-imap-email-<version>.tgz`
  im Wurzelverzeichnis des Repositorys ablegen. `*.tgz` steht in `.gitignore`;
  die Datei wird nicht versioniert.
- Dort bereits liegende Tarballs nicht überschreiben, verschieben oder löschen.
  Sie sind Prüfnachweise, und die Node-RED-Installation des Nutzers kann per
  Pfad auf sie verweisen. Ein einfaches `npm pack` im Wurzelverzeichnis
  überschreibt die Datei der aktuellen Paketversion.
- Dem Nutzer Version, SHA-256 und den Weg nennen: Menü, „Palette verwalten“,
  Reiter „Installieren“, Knopf „Upload Modul tgz-Datei“, danach Node-RED neu
  starten.
- Node-RED lehnt den Upload ab, wenn dieselbe Versionsnummer bereits
  installiert ist („Module already loaded“). Ein korrigiertes Testpaket für
  eine schon ausgelieferte Testversion bekommt deshalb eine Vorab-Nummer:
  `<version>-rc.2`, weitere Runden `rc.3` und so weiter. Das Release behält
  seine Nummer. Das Testpaket aus dem exportierten Commit bauen
  (`git archive`), nur dort die Versionsnummer setzen und prüfen, dass es sich
  vom Release-Stand allein in `package.json` unterscheidet; `package.json` im
  Repository nicht ändern.

## Arbeitsweise für Codex

- Zuerst analysieren.
- Dann planen.
- Erst danach ändern.
- Große Aufgaben in kleine, reviewbare Änderungen aufteilen.
- Vor riskanten Änderungen erklären, welche Dateien betroffen sind.
- Nach Änderungen immer liefern:
  - geänderte Dateien
  - technische Wirkung
  - Testergebnis
  - offene Risiken
  - empfohlener nächster Commit
- Keine neuen produktiven Abhängigkeiten hinzufügen, ohne vorher den Grund zu erklären.
- Keine Veröffentlichung auf npm oder flows.nodered.org ohne ausdrückliche menschliche Freigabe für den konkreten Release durchführen. Die Freigaben für die abgeschlossenen Releases 1.1.0, 1.1.1, 1.1.2, 1.2.0, 1.3.0, 1.3.1 und 1.3.2 erlauben keine weiteren Veröffentlichungen, auch nicht für die vorbereitete Version 1.3.3.
