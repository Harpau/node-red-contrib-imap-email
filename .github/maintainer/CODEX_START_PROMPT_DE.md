# Codex-/Chat-Startprompt fuer spaetere Aenderungen

Diesen Prompt zusammen mit dem aktuellen Repository-Stand oder einem
Quellpaket von `@compeso/node-red-contrib-imap-email` verwenden.

---

Du arbeitest an dem Node-RED-Paket
`@compeso/node-red-contrib-imap-email`.

Bitte inspiziere zuerst den aktuellen Stand. Lies mindestens:

- `AGENTS.md`
- `.github/maintainer/RELEASE_1_1_0_DE.md`
- `.github/maintainer/MAINTAINER_BRIEFING_DE.md`
- `package.json`
- `README.md`
- `CHANGELOG.md`
- `docs/design-decisions-imap-email.md`
- `docs/INSTALL_DE.md`
- `docs/RELEASE_DE.md`
- `.github/maintainer/VALIDATION_1_1_0_RC_DE.md`
- `.github/maintainer/VALIDATION_PROVIDER_1_1_0_DE.md`
- `.github/maintainer/VALIDATION_1_1_1_RC_DE.md`
- `.github/maintainer/RELEASE_1_1_1_DE.md`
- `.github/maintainer/VALIDATION_1_1_2_RC_DE.md`
- `.github/maintainer/RELEASE_1_1_2_DE.md`
- `.github/maintainer/VALIDATION_1_2_0_RC_DE.md`
- `.github/maintainer/RELEASE_1_2_0_DE.md`
- `.github/maintainer/VALIDATION_1_3_0_RC_DE.md`
- `.github/maintainer/RELEASE_1_3_0_DE.md`
- `.github/maintainer/VALIDATION_1_3_1_RC_DE.md`
- `.github/maintainer/RELEASE_1_3_1_DE.md`
- `.github/maintainer/VALIDATION_1_3_2_RC_DE.md`
- `.github/maintainer/RELEASE_1_3_2_DE.md`
- `.github/maintainer/VALIDATION_1_3_3_RC_DE.md`
- alle Dateien in `nodes/`
- alle Dateien in `lib/`
- die relevanten Tests in `test/`
- `examples/basic-at-least-once-flow.json`

## Projektkontext

Stand 16.09.2026: **Release `1.1.0` ist abgeschlossen und veroeffentlicht**
(damals npm `latest`, GitHub-Release, Node-RED-Katalog). Enthalten sind Startpruefung,
DELETE-Absicherung und aktualisierte Laufzeitabhaengigkeiten.
Der [Release-Nachweis](RELEASE_1_1_0_DE.md) ist die zentrale Quelle fuer
Commit, Tag, CI, Artefakt-Pruefsummen, Registry-Installation und lokale
Testumgebung. Das voruebergehende npm-README-Anzeigeproblem ist laut Nutzer
erledigt; dafuer keine Reparatur oder weitere Veroeffentlichung planen.

Stand 25.10.2026: **Release `1.1.1` ist abgeschlossen und veroeffentlicht**
(damals npm `latest`, Tag `v1.1.1`, GitHub-Release; Registry-Installation
geprueft).
Enthalten sind die Laufzeitanforderungen ImapFlow `^2.9.1` und Mailparser
`^3.12.4` wegen der Advisories in Nodemailer und ip-address sowie an ImapFlow
2.9.1 angeglichene Vertragstests; Runtime unveraendert. Der Node-RED-Katalog
zeigt nach dem Refresh `1.1.1`. Der
[Release-Nachweis 1.1.1](RELEASE_1_1_1_DE.md) ist die zentrale Quelle; das
[RC-Pruefprotokoll 1.1.1](VALIDATION_1_1_1_RC_DE.md) enthaelt Kandidatenabnahme,
CI-Laeufe und Provider-Abnahme. Paketnummer, Changelog-Datum und historische
Tests allein sind kein Veroeffentlichungsnachweis.

Stand 28.12.2026: **Release `1.1.2` ist abgeschlossen und veroeffentlicht**
(damals npm `latest`, Tag `v1.1.2`, GitHub-Release; Registry-Installation
geprueft). Enthalten sind das
Mail-Parsing in einem Worker-Thread mit Zeit-, Heap- und Startgrenze, die
Standardgrenze von 50 MB fuer die Nachrichtengroesse neuer Input-Nodes, die
STARTTLS-Pflicht fuer Accounts ohne TLS mit der neuen Option `Unencrypted` und
die Laufzeitanforderung Mailparser `^3.15.11` wegen der Advisories in domutils.
Der [Release-Nachweis 1.1.2](RELEASE_1_1_2_DE.md) ist die zentrale Quelle; das
[RC-Pruefprotokoll 1.1.2](VALIDATION_1_1_2_RC_DE.md) enthaelt lokale Nachweise,
Upgrade-Test und die Provider-Abnahme des Testpakets `1.1.2-rc.2` (Abruf mit
und ohne Anhang, ACK `flag` und `delete`; ACK `copy` und `move` nicht
geprueft). Der Node-RED-Katalog zeigt nach dem Refresh `1.1.2`. Nicht
entschieden ist, ob das Parser-Verhalten an Mailparser gemeldet wird.

Stand 29.12.2026: **Release `1.2.0` ist abgeschlossen und veroeffentlicht**
(damals npm `latest`, Tag `v1.2.0`, GitHub-Release; Registry-Installation
geprueft).
Enthalten sind Fehlermeldungen
mit der Antwort des Servers, englische Token-Fehler, eine Korrektur fuer
bereits vorhandene Zielordner bei `move` und `copy`, ergaenzte Hilfetexte,
drei weitere Beispiel-Flows und ein neu gegliedertes README mit
`CONTRIBUTING.md`; Laufzeitanforderungen und Mindestversionen wie `1.1.2`.
Der [Release-Nachweis 1.2.0](RELEASE_1_2_0_DE.md) ist die zentrale Quelle; das
[RC-Pruefprotokoll 1.2.0](VALIDATION_1_2_0_RC_DE.md) enthaelt lokale Nachweise,
das Testpaket `1.2.0-rc.1` und den Test des Maintainers (Upgrade, Fehlertext,
ACK `move` in einen vorhandenen Ordner, Beispiele, Hilfe; ACK `copy`, `flag`
und `delete` mit dieser Version nicht geprueft). Der Node-RED-Katalog zeigte
`1.2.0`. Der damals offene Dependabot-PR #34 (Lockfile auf ImapFlow 2.15.2)
ist seit dem 31.12.2026 gemergt; die Untergrenze hebt `1.3.2`.

Stand 31.12.2026: **Release `1.3.0` ist abgeschlossen und veroeffentlicht**
(damals npm `latest`, Tag `v1.3.0`, GitHub-Release; Registry-Installation
geprueft). Enthalten sind ein
Kennzeichen fuer erneut ausgegebene Nachrichten
(`msg.imap.delivery.redelivered`, `attempt`), strukturierte Adressen
(`msg.email.addresses`), gegliederte Editor-Dialoge mit Hinweisen zu
Wertebereichen und Pruefung von Zielordner und Flags sowie eine Korrektur fuer
mehrfach vorhandene Adress-Header; Laufzeitanforderungen und Mindestversionen
wie `1.2.0`. Der [Release-Nachweis 1.3.0](RELEASE_1_3_0_DE.md) ist die zentrale
Quelle, der Node-RED-Katalog zeigte `1.3.0`; das
[RC-Pruefprotokoll 1.3.0](VALIDATION_1_3_0_RC_DE.md) enthaelt lokale Nachweise,
das Testpaket `1.3.0-rc.1` und die Erfolgsmeldung des Maintainers, der den
Umfang seines Tests nicht genannt hat.

Stand 31.12.2026: **Release `1.3.1` ist abgeschlossen und veroeffentlicht**
(damals npm `latest`, Tag `v1.3.1`, GitHub-Release; Registry-Installation
geprueft).
Enthalten ist die Korrektur fuer Umgebungsvariablen in Zahlenfeldern der
Editor-Dialoge (PR #41); Laufzeit, Laufzeitanforderungen und Mindestversionen
wie `1.3.0`. Der [Release-Nachweis 1.3.1](RELEASE_1_3_1_DE.md) ist die zentrale
Quelle, der Node-RED-Katalog zeigte `1.3.1`; das
[RC-Pruefprotokoll 1.3.1](VALIDATION_1_3_1_RC_DE.md) enthaelt lokale Nachweise,
das Testpaket `1.3.1-rc.1` und die Erfolgsmeldung des Maintainers, der den
Umfang seines Tests nicht genannt hat.

Stand 01.01.2027: **Release `1.3.2` ist abgeschlossen und veroeffentlicht**
(npm `latest`, Tag `v1.3.2`, GitHub-Release; Registry-Installation geprueft).
Enthalten ist die Laufzeitanforderung ImapFlow `^2.15.2` statt `^2.9.1`
(PR #44): Aeltere ImapFlow-Versionen liessen sich mit einer kurzen
Serverantwort auf ACK `copy` oder `move` blockieren oder beenden. Laufzeitcode,
Mailparser `^3.15.11` und Mindestversionen wie `1.3.1`. Der
[Release-Nachweis 1.3.2](RELEASE_1_3_2_DE.md) ist die zentrale Quelle, der
Node-RED-Katalog zeigt `1.3.2`; das
[RC-Pruefprotokoll 1.3.2](VALIDATION_1_3_2_RC_DE.md) enthaelt die Nachstellung,
lokale Nachweise, den Upgrade-Test, das Testpaket `1.3.2-rc.1` und den Test des
Maintainers vom 01.01.2027.

Stand 02.01.2027: Version `1.3.3` ist fuer die Veroeffentlichung **vorbereitet,
aber nicht getaggt und nicht veroeffentlicht**; npm `latest` bleibt `1.3.2`.
Enthalten ist die Antwort des Servers im Fehler einer abgelehnten ACK-Aktion
(PR #48). Laufzeitanforderungen und Mindestversionen wie `1.3.2`. Das
[RC-Pruefprotokoll 1.3.3](VALIDATION_1_3_3_RC_DE.md) enthaelt lokale Nachweise,
den Upgrade-Test, das Testpaket `1.3.3-rc.1`, den Test des Maintainers vom
01.01.2027 und die offenen Release-Voraussetzungen. Tag, npm-Veroeffentlichung,
GitHub-Release und Katalog-Refresh brauchen eigene Freigaben.

Vor Beginn des neuen Auftrags:

1. `git status --short --branch`, `git log -1 --oneline` und
   `git rev-parse 'v1.3.2^{}'` lesen. Der Release-Tag zeigt auf
   `782763b631cf53162694f992f361b02b721991c9`; ein neuerer Arbeitsbaum kann
   zusaetzliche Uebergabedokumentation oder spaetere Aenderungen enthalten.
2. Die bisherigen RC-, Deploy- und Provider-Protokolle als datierte historische
   Nachweise lesen. Ihre damaligen offenen Freigabe-/CI-/Publish-Punkte sind
   fuer `1.1.0` abgeschlossen. Ihre Testergebnisse nicht als neue Tests ausgeben.
3. Bei lokalen Tests den tatsaechlich installierten Paketstand pruefen:
   `~/.node-red` behielt den Provider-Kandidaten mit gleicher Versionsnummer
   und Runtime, aber aelterer Dokumentation. Nicht ungeprueft den finalen
   Registry-Tarball als dort installiert annehmen.
4. Den neuen Nutzerauftrag bestimmen. Die Releases `1.1.0`, `1.1.1`, `1.1.2`,
   `1.2.0`, `1.3.0`, `1.3.1` und `1.3.2` sind abgeschlossen und brauchen keine
   weiteren Schritte. Vor
   jedem Release-Schritt einer neuen Version pruefen, ob ihr Tag und ihre
   npm-Version bereits existieren.
   Die dazu erteilten Freigaben gelten nicht pauschal fuer spaetere Releases;
   vorhandene ausdrueckliche Freigaben im jeweiligen Chat beruecksichtigen.

Das Paket registriert genau diese Node-RED-Typen:

```text
imap-email account
imap-email in
imap-email ack
```

Palette-Labels:

```text
imap email account
imap email in
imap email ack
```

Der Eingangsnode wird extern getriggert und liest IMAP-Nachrichten mit einer
bounded front-window Strategie. Erfolgreiche Verarbeitung wird ueber
`imap-email ack` abgeschlossen.

## Nicht verhandelbare Architekturregeln

1. Keine unbounded IMAP-Operationen ueber grosse Mailboxen einfuehren.
   - Kein globales `SEARCH` ueber das gesamte Postfach.
   - Kein unbounded `FETCH 1:*`.
   - Bounded front-window Strategie beibehalten.

2. At-least-once-Semantik beibehalten.
   - Eine Mail darf doppelt verarbeitet werden.
   - Eine Mail darf nicht still verloren gehen.
   - Ohne erfolgreichen ACK bleibt Inflight erhalten. Partielle Serveraenderungen
     koennen die erneute Zustellung verhindern, etwa Loeschung oder `\Deleted`
     bei entsprechendem Eingangsfilter; keinen automatischen Rollback behaupten.

3. ACK-Aktionen fail-closed halten.
   - `delete` braucht `UIDPLUS`.
   - ACK-Loeschung und Input-Expunge nutzen denselben begrenzten Loeschhelfer:
     STORE bestaetigen, Delete-Ergebnis pruefen, denselben UID-Chunk per SEARCH
     auf Rest-UIDs pruefen; nur ein erfolgreiches leeres UID-Array akzeptieren.
     Keine Wildcards/ALL; Verbindung, Mailbox und UIDVALIDITY validieren.
     Pro Aufruf echte OK-Abschluesse ohne Non-OK ueber das oeffentliche
     `response`-Event verlangen; temporaeren Listener immer entfernen.
   - DELETE-Folgefehler nach bestaetigtem STORE sind partiell und stoppen
     weitere ACK-Chunks derselben Gruppe. Partielle oder Verbindungsfehler bei
     Input-Expunge brechen den Abruf ab; unbestaetigte Entfernungen nicht verbuchen.
   - `move` braucht native `MOVE`-Capability.
   - `copy` kopiert zuerst und aendert danach konfigurierte Flags nur auf der Quelle.
   - Partial-Fehler behalten Inflight; ein COPY-Retry kann eine weitere Kopie erzeugen.
   - `false` und `undefined` aus ImapFlow-Aktionen sind Fehler.

4. Kein persistenter lokaler Status als Pflicht.
   - Inflight-Status ist volatil.
   - Die Mailbox bleibt die dauerhafte Quelle der Wahrheit.

5. Keine Credentials oder sensiblen Inhalte loggen.
   - Kein Passwort.
   - Kein Token.
   - Keine Raw-Mail.
   - Keine Attachments.

6. Node.js `>=22.0.0` und Node-RED `>=4.0.0` bleiben unterstuetzt. Neue
   Laufzeit- oder Node-RED-Anforderungen brauchen eine begruendete
   Breaking-Change-Entscheidung.

7. Bei jeder nutzer-sichtbaren Aenderung aktualisieren:
   - README
   - Node-RED-Hilfetexte in den `.html`-Dateien
   - Beispiel-Flow, falls relevant
   - CHANGELOG, falls release-relevant
   - Tests

8. Die Startpruefung ist kurzlebig, auf 30 Sekunden begrenzt und erzeugt keine
   regulaeren Output-/Stats-Nachrichten. Laufende Proben werden pro Account-Instanz
   geteilt. Regulaere Arbeit und ihre Statusanzeigen bleiben unabhaengig;
   spaete Probe-Ergebnisse duerfen sie nach Close/Redeploy nicht ueberschreiben.

## Arbeitsweise

Bitte arbeite in kleinen, nachvollziehbaren Schritten:

1. Problem analysieren.
2. Relevante Dateien nennen.
3. Minimalen Aenderungsplan vorschlagen.
4. Aenderung umsetzen.
5. Tests ergaenzen oder bewusst begruenden, warum keine Tests noetig sind.
6. Validierung ausfuehren.
7. Geaenderte Dateien, technische Wirkung, Tests, Risiken und empfohlenen
   Commit nennen.

## Validierung

Fuer groessere Abschluesse ausfuehren:

```bash
npm install
npm audit --omit=dev
npm test
npm run pack:check
git diff --check
```

Fuer Aenderungen an Abhaengigkeiten und Startpruefung gelten ausserdem die
Bibliotheksvertraege, strikten Minimum-Installationen und echten
Node-RED-Lifecycle-Tests aus `docs/RELEASE_DE.md`. Externer Provider-Test und
aktuelle GitHub-CI-Ergebnisse sind zusaetzliche Release-Voraussetzungen.
Historische Nachweise nicht als neue Testergebnisse ausgeben.

## Aktuelle Aufgabe

```text
[HIER KONKRETE AENDERUNG / BUGBESCHREIBUNG EINFUEGEN]
```

Rahmenbedingungen:

```text
[HIER VERSION, betroffene Nodes, Beispiele, Fehlermeldungen und gewuenschtes Verhalten ergaenzen]
```
