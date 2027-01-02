# PRD / Evolution Plan: @compeso/node-red-contrib-imap-email

Stand 25.10.2026: Release `1.1.1` ist abgeschlossen. PR #11 ist gemergt,
Tag und GitHub-Release sind oeffentlich, npm `latest` zeigte `1.1.1` und die
Registryinstallation ist geprueft; der Node-RED-Katalog zeigt `1.1.1`
(siehe Abschnitt 5). Nachweise stehen im
[Release-Nachweis 1.1.1](RELEASE_1_1_1_DE.md) und im
[RC-Pruefprotokoll 1.1.1](VALIDATION_1_1_1_RC_DE.md). Release `1.1.0` vom
16.09.2026 ist im [Release-Nachweis 1.1.0](RELEASE_1_1_0_DE.md) dokumentiert.
Die jeweilige Freigabe gilt nur fuer den jeweiligen Release.

Stand 28.12.2026: Release `1.1.2` ist abgeschlossen. PR #30 ist gemergt,
Tag und GitHub-Release sind oeffentlich, npm `latest` zeigte `1.1.2` und die
Registryinstallation ist geprueft; der Node-RED-Katalog zeigt `1.1.2`
(siehe Abschnitt 5). Nachweise stehen im
[Release-Nachweis 1.1.2](RELEASE_1_1_2_DE.md) und im
[RC-Pruefprotokoll 1.1.2](VALIDATION_1_1_2_RC_DE.md).

Stand 29.12.2026: Release `1.2.0` ist abgeschlossen. PR #36 ist gemergt,
Tag und GitHub-Release sind oeffentlich, npm `latest` zeigte `1.2.0` und die
Registryinstallation ist geprueft; der Node-RED-Katalog zeigte `1.2.0`
(siehe Abschnitt 5). Nachweise stehen im
[Release-Nachweis 1.2.0](RELEASE_1_2_0_DE.md) und im
[RC-Pruefprotokoll 1.2.0](VALIDATION_1_2_0_RC_DE.md).

Stand 31.12.2026: Release `1.3.0` ist abgeschlossen. PR #38 und #39 sind
gemergt, Tag und GitHub-Release sind oeffentlich, npm `latest` zeigte `1.3.0` und
die Registryinstallation ist geprueft (siehe Abschnitt 5). Nachweise stehen im
[Release-Nachweis 1.3.0](RELEASE_1_3_0_DE.md) und im
[RC-Pruefprotokoll 1.3.0](VALIDATION_1_3_0_RC_DE.md).

Stand 31.12.2026: Release `1.3.1` ist abgeschlossen. PR #41 und #42 sind
gemergt, Tag und GitHub-Release sind oeffentlich, npm `latest` zeigte `1.3.1` und
die Registryinstallation ist geprueft (siehe Abschnitt 5). Nachweise stehen im
[Release-Nachweis 1.3.1](RELEASE_1_3_1_DE.md) und im
[RC-Pruefprotokoll 1.3.1](VALIDATION_1_3_1_RC_DE.md).

Stand 01.01.2027: Release `1.3.2` ist abgeschlossen. PR #44 und #45 sind
gemergt, Tag und GitHub-Release sind oeffentlich, npm `latest` zeigt `1.3.2` und
die Registryinstallation ist geprueft (siehe Abschnitt 5). Nachweise stehen im
[Release-Nachweis 1.3.2](RELEASE_1_3_2_DE.md) und im
[RC-Pruefprotokoll 1.3.2](VALIDATION_1_3_2_RC_DE.md).

Stand 02.01.2027: Version `1.3.3` ist vorbereitet, aber nicht getaggt und nicht
veroeffentlicht (siehe Abschnitt 5). Nachweise stehen im
[RC-Pruefprotokoll 1.3.3](VALIDATION_1_3_3_RC_DE.md).

Dieses Dokument beschreibt die Produktpflege und Weiterentwicklung des
eigenstaendigen Pakets `@compeso/node-red-contrib-imap-email`.

## 1. Produktvision

Das Paket soll eine robuste, gut dokumentierte Node-RED-Erweiterung fuer
IMAP-basierte E-Mail-Verarbeitung sein:

- extern getriggerter Abruf statt verstecktem Polling
- bounded Verarbeitung grosser Postfaecher
- klare At-least-once-Zustellung
- ACK-Aktionen fuer delete, move, copy und flag
- nachvollziehbare Diagnostics ohne sensible Inhalte

## 2. Zielgruppen

### Node-RED-Anwender

Sie wollen E-Mails aus IMAP-Postfaechern in Flows verarbeiten, ohne eigene
IMAP-Logik schreiben zu muessen.

### Betreiber

Sie brauchen berechenbare Last, klare Fehlerausgaenge, keine Secrets im Log
und robuste Wiederanlaeufe.

### Maintainer

Sie brauchen klare Architekturregeln, Tests, CI und reproduzierbare
Paketierung.

## 3. Non-goals

- Exactly-once-Verarbeitung.
- Allgemeiner E-Mail-Client-Ersatz.
- Ein weiterer oeffentlicher Node-RED-Typ ausser account, in und ack.
- Pflicht-Datenbank oder persistenter lokaler Zustandsstore.
- Automatisches npm Publishing aus CI.
- Provider-spezifische OAuth2-Abstraktion ohne separates Design.

## 4. Dauerhafte Anforderungen

### P0: Skalierbarkeit

- Kein unbounded `SEARCH` ueber das gesamte Postfach.
- Kein unbounded `FETCH 1:*` fuer grosse Mailboxen.
- Bounded front-window Strategie beibehalten.
- `batchSize`, `frontWindowSize`, `maxInflight` und `maxUidPerCommand`
  respektieren.

### P0: Zustellsemantik

- At-least-once ist bewusstes Ziel.
- Nicht geACKte Nachrichten bleiben erneut zustellbar.
- Inflight ist volatil und nicht die Quelle der Wahrheit.
- ACK-Erfolg nur nach bestaetigter IMAP-Aktion.

### P0: Sicherheit

- Keine Credentials, Tokens, Raw-Mails oder Attachments im Log.
- Unsichere Delete-/Move-Fallbacks ablehnen.
- Beispiele duerfen keine privaten Endpunkte oder Zugangsdaten enthalten.

### P1: Nutzerfuehrung

- README und Node-RED-Hilfe erklaeren Delivery-Semantik und Grenzen.
- Beispiel-Flow bleibt deaktiviert und nicht destruktiv.
- Fehlerausgaenge sind maschinenlesbar und enthalten genug IMAP-Metadaten.
- Die Startpruefung zeigt Verbindungs-/Anmeldeprobleme ohne
  Trigger an. Ihre Statusereignisse koennen von Status-Nodes beobachtet werden.
- `connected` bedeutet letzter erfolgreicher Check einer authentifizierten
  Sitzung, keine dauerhaft offene Verbindung und keine bestaetigten Mailboxrechte.

### P1: Wartbarkeit

- Tests decken Runtime, Action-Planung, Paketmetadaten, Beispiele und
  Fehlerpfade ab.
- CI prueft Node.js 22 und aktuelle Node.js-Versionen.
- Dokumentation wird bei jeder nutzer-sichtbaren Aenderung aktualisiert.

## 5. Veroeffentlichte Entwicklung und spaetere Ideen

### Historische Entwicklung

- `0.1.0`: erste Entwicklung der drei Nodes, begrenzter Abruf und ACK-Vertrag.
- `0.2.0`: dokumentierte Pre-1.0-Umstellung auf Node.js `>=22.0.0` und Node-RED
  `>=4.0.0`; Node.js 18/20 und Node-RED 3 aus der Support-Matrix entfernt.
- `1.0.0`: erste stabile oeffentliche Version.
- `1.0.1`: Input-Close-Abbruch und Stream-Bereinigung, Netzwerk-Palettengruppe
  und aktualisierte Laufzeitabhaengigkeiten. Details stehen im CHANGELOG.

### Release 1.1.0

- Automatische kurzlebige Verbindungspruefung beim Start aktiver Input-/ACK-Nodes.
- Gemeinsame laufende Probe pro Account-Instanz, 30 Sekunden Gesamtfrist,
  Abbruch beim letzten Verbraucher-Close und Schutz vor spaeten Ergebnissen.
- Fehlerstatus ohne sensible Inhalte; regulaere Verarbeitung bleibt unabhaengig
  und deren Status hat Vorrang. PREAUTH-Grenze und fehlende Mailbox-/ACK-Rechtepruefung
  sind dokumentiert.
- Aktualisierte Laufzeitabhaengigkeiten und CI bei unveraenderten oeffentlichen
  Flow-Vertraegen und Mindestversionen.
- Gepruefte echte Bibliotheksvertraege und Node-RED-Deploy-Matrix mit lokalem
  synthetischem IMAP.
- DELETE fuer ACK und Input-Bereinigung ist mit bestaetigtem STORE,
  Delete-Ergebnis und begrenztem UID-SEARCH abgesichert; echte OK-Abschluesse
  werden ueber das oeffentliche response-Event geprueft. Partielle
  Serveraenderungen werden nicht zurueckgerollt.

Diese Aenderungen wurden am 16.09.2026 als `1.1.0` veroeffentlicht und sind in
`1.0.1` nicht enthalten. Der [Release-Nachweis](RELEASE_1_1_0_DE.md) unterscheidet
Provider-Kandidat, finales Release-Artefakt und deren jeweilige Pruefungen.
Historische Protokolle werden nicht nachtraeglich auf neue Staende umgedeutet.

### Release 1.1.1

- Laufzeitanforderungen auf ImapFlow `^2.9.1` und Mailparser `^3.12.4`
  angehoben; damit sind die am 22./23.10.2026 veroeffentlichten Advisories in
  Nodemailer (Adress-Parser) fuer frische Installationen ausgeschlossen.
  ip-address wird nur ueber das Lockfile aufgeloest, weil es transitiv ueber
  socks/ImapFlow kommt.
- Bibliotheksvertragstests an ImapFlow 2.9.1 angeglichen; der Paket-Loeschhelfer
  behaelt seine explizite STORE-Pruefung als zusaetzliche Absicherung.
- Keine Aenderung an Runtime-Logik, Flow-Vertraegen oder Mindestversionen.
- Am 25.10.2026 als `1.1.1` veroeffentlicht, Katalog aktualisiert. Nachweise
  im [RC-Pruefprotokoll 1.1.1](VALIDATION_1_1_1_RC_DE.md) und im
  [Release-Nachweis 1.1.1](RELEASE_1_1_1_DE.md).

### Release 1.1.2

- Nachrichteninhalt wird in einem Worker-Thread geparst, nicht mehr im
  Node-RED-Thread. Zeitgrenze (`Parse time ms`), Heap-Grenze
  (`Parse memory MB`) und eine feste Startgrenze beenden den Worker; die
  Nachricht geht mit ACK-Token auf den Fehlerausgang, der Abruf laeuft weiter.
- `Max bytes` ist fuer neue Input-Nodes standardmaessig 50 MB; ein gespeichertes
  `0` bleibt unbegrenzt.
- Ein Account ohne TLS verlangt STARTTLS. Die neue Option `Unencrypted` erlaubt
  eine unverschluesselte Verbindung ausdruecklich. Das ist eine bewusste
  Verhaltensaenderung fuer bestehende Accounts ohne TLS und ohne STARTTLS.
- Laufzeitanforderung Mailparser `^3.15.11` wegen der Advisories in domutils;
  ImapFlow `^2.9.1` und die Mindestversionen bleiben.
- Am 28.12.2026 als `1.1.2` veroeffentlicht, Katalog aktualisiert.
  Nachweise im [RC-Pruefprotokoll 1.1.2](VALIDATION_1_1_2_RC_DE.md) und im
  [Release-Nachweis 1.1.2](RELEASE_1_1_2_DE.md).

### Release 1.2.0

- Fehler fuer einen vom Server abgelehnten Befehl enthalten die Antwort des
  Servers in Status, Ausgang 2 und ACK-Ergebnis; `msg.error` traegt
  `responseStatus`, `responseText` und `serverResponseCode`. Eine abgelehnte
  Anmeldung bleibt ein festes `Authentication failed` ohne Servertext.
- Fehler der ACK-Token-Pruefung sind englisch.
- `move` und `copy` erkennen einen vorhandenen Zielordner auch ueber den
  Servertext.
- Hilfe mit vollstaendiger Nachrichtenbeschreibung, vier Beispiel-Flows,
  README fuer Erstnutzer, `CONTRIBUTING.md`.
- Am 29.12.2026 als `1.2.0` veroeffentlicht; der Katalog zeigt `1.2.0`.
  Nachweise im [RC-Pruefprotokoll 1.2.0](VALIDATION_1_2_0_RC_DE.md) und im
  [Release-Nachweis 1.2.0](RELEASE_1_2_0_DE.md).

### Release 1.3.0

- `msg.imap.delivery` kennzeichnet eine erneut ausgegebene Nachricht mit
  `redelivered` und zaehlt mit `attempt` die Zustellungen. Die Zaehlung liegt
  nur im Speicher; das ACK-Token ist unveraendert.
- `msg.email.addresses` liefert die Adress-Header als Listen von Name und
  Adresse. Die Textfelder enthalten alle Adressen, wenn ein Header mehrfach
  vorkommt.
- Editor-Dialoge mit Abschnitten, Hinweis auf den verwendeten Wert bei Zahlen
  ausserhalb des Bereichs, Pruefung von Zielordner und Flags im ACK-Node.
- Am 31.12.2026 als `1.3.0` veroeffentlicht; der Katalog zeigte `1.3.0`.
  Nachweise im
  [RC-Pruefprotokoll 1.3.0](VALIDATION_1_3_0_RC_DE.md) und im
  [Release-Nachweis 1.3.0](RELEASE_1_3_0_DE.md).

### Release 1.3.1

- Die Dialoge zeigen und behalten eine Umgebungsvariable in einem Zahlenfeld.
  Vorher war das Feld leer, und `Fertig` ueberschrieb sie. Hilfe und README
  beschreiben Umgebungsvariablen in Zahlenfeldern.
- Am 31.12.2026 als `1.3.1` veroeffentlicht; der Katalog zeigte `1.3.1`.
  Nachweise im
  [RC-Pruefprotokoll 1.3.1](VALIDATION_1_3_1_RC_DE.md) und im
  [Release-Nachweis 1.3.1](RELEASE_1_3_1_DE.md).

### Release 1.3.2

- Laufzeitanforderung ImapFlow `^2.15.2` statt `^2.9.1`. Aeltere Versionen
  bauen aus einer kurzen Serverantwort auf COPY oder MOVE eine UID-Liste mit
  Milliarden Eintraegen auf; der Node-RED-Prozess blockierte oder endete. Ein
  Update ersetzt jetzt ein aelteres ImapFlow.
- Laufzeitcode, Mailparser `^3.15.11` und Mindestversionen wie `1.3.1`.
- Am 01.01.2027 als `1.3.2` veroeffentlicht; der Katalog zeigt `1.3.2`.
  Nachweise im
  [RC-Pruefprotokoll 1.3.2](VALIDATION_1_3_2_RC_DE.md) und im
  [Release-Nachweis 1.3.2](RELEASE_1_3_2_DE.md).

### Release 1.3.3 (vorbereitet)

- Der Fehler einer vom Server abgelehnten ACK-Aktion (`flag`, `copy`, `move`,
  `delete`) und die Warnung bei abgelehntem `Expunge window` nennen die Antwort
  des Servers. Der Anfang der Meldung bleibt gleich.
- Laufzeitanforderungen und Mindestversionen wie `1.3.2`.
- Noch nicht veroeffentlicht; Nachweise und offene Schritte im
  [RC-Pruefprotokoll 1.3.3](VALIDATION_1_3_3_RC_DE.md).

### Spaetere Ideen ohne Versionszusage

- OAuth2-Token-Quelle zur Laufzeit; Umsetzung nicht entschieden

- zusaetzliche sichere ACK-Varianten nur mit klarer IMAP-Bestaetigung
- bessere Flow-Beispiele fuer typische Verarbeitungspfade
- optionale Dokumentation fuer Provider-Besonderheiten

## 6. Feature-Akzeptanzkriterien

Ein Feature ist erst fertig, wenn:

- Runtime-Code implementiert ist.
- Fehlerpfade betrachtet wurden.
- Tests ergaenzt oder bewusst als nicht noetig begruendet wurden.
- README/Hilfe/Beispiel-Flow aktualisiert sind, falls nutzer-sichtbar.
- `npm test` gruen ist.
- `npm audit --omit=dev` keine Produktions-Befunde meldet.
- `npm run pack:check` plausibel ist.
- keine neuen unbounded IMAP-Operationen eingefuehrt wurden.
- Node.js `>=22.0.0` und Node-RED `>=4.0.0` unterstuetzt bleiben oder eine
  Breaking-Change-Entscheidung dokumentiert ist.

Fuer die Startpruefung sind zusaetzlich die tatsaechlichen Bibliotheksvertraege
und die Node-RED-Deploy-/Credential-/Subflow-Matrix aus
[RELEASE_DE.md](../../docs/RELEASE_DE.md) Pflicht. Reine Runtime-Stubs reichen
dafuer nicht. Node.js 22.0.0 wird mit `--engine-strict` fuer Lockfile und
frische Verbraucherinstallation nachgewiesen.

Release-Bereitschaft setzt einen dokumentierten externen Provider-Test und
aktuelle GitHub-CI-Ergebnisse auf dem finalen Stand voraus. Push und Release
benoetigen ihre eigene Freigabe; historische Tests ersetzen diese Nachweise nicht.

## 7. Breaking-Change-Entscheidung

Breaking Changes benoetigen:

- klare Problembeschreibung
- Migrationshinweise
- CHANGELOG-Eintrag
- Major-Version nach `1.0.0`; vor `1.0.0` eine explizit dokumentierte
  Kompatibilitaetslinie wie `0.2.0`
- aktualisierte Beispiele und Hilfetexte
- bewusste Freigabe vor Release
