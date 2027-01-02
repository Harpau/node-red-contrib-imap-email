# Release-Checkliste

Diese wiederverwendbare Checkliste beschreibt Pruefung und Veroeffentlichung
von `@compeso/node-red-contrib-imap-email`. Ihre Pruefpunkte sind Anforderungen,
keine pauschale Bestaetigung bereits abgeschlossener Schritte. Vorhandene
menschliche Freigaben gelten fuer den jeweils ausdruecklich genehmigten Umfang.

## Release 1.1.0 am 16. September 2026

Release `1.1.0` ist abgeschlossen: PR #5 ist gemergt, `v1.1.0` und der
GitHub-Release sind oeffentlich. npm `latest` und der Node-RED-Katalog zeigten
`1.1.0`; die Installation aus der Registry ist geprueft. Die ausdrueckliche
menschliche Freigabe galt fuer diesen Release.

Der zentrale [Release-Nachweis 1.1.0](https://github.com/Harpau/node-red-contrib-imap-email/blob/main/.github/maintainer/RELEASE_1_1_0_DE.md)
im Quellrepository dokumentiert Commit, veroeffentlichten Tarball, Pruefsummen,
GitHub-CI, Installation und Katalogaktualisierung. Er ordnet auch die
historischen RC- und Provider-Protokolle ihrem jeweiligen Artefakt zu.
Spaetere Aenderungen dieser Checkliste im Repository sind kein Bestandteil
des bereits veroeffentlichten Tarballs.

## Release 1.1.1 am 25. Oktober 2026

Kompatibles Wartungsrelease: Laufzeitanforderungen auf ImapFlow `^2.9.1` und
Mailparser `^3.12.4` angehoben wegen der am 22. und 23.10.2026
veroeffentlichten Advisories in Nodemailer und ip-address,
Bibliotheksvertragstests an ImapFlow 2.9.1 angeglichen und Dokumentation
aktualisiert. Runtime-Logik, Flow-Vertraege und die Mindestversionen
Node.js `>=22.0.0` / Node-RED `>=4.0.0` sind gegenueber `1.1.0` unveraendert.

Die lokale Kandidatenabnahme, die GitHub-CI auf PR #9 und `main` sowie die
Provider-Abnahme vom 25.10.2026 sind im Quellrepository dokumentiert:

- `.github/maintainer/VALIDATION_1_1_1_RC_DE.md`: lokale Kandidatenpruefungen,
  CI-Laeufe und Provider-Abnahme des Kandidaten-Tarballs.
- `.github/maintainer/RELEASE_1_1_1_DE.md`: finaler Release-Stand, Tarball und
  tatsaechlich ausgefuehrte Veroeffentlichungsschritte.

Release `1.1.1` ist abgeschlossen: PR #11 ist gemergt, `v1.1.1` und der
GitHub-Release sind oeffentlich, npm `latest` zeigte `1.1.1` und die
Installation aus der Registry ist geprueft. Der Release-Tarball unterscheidet
sich vom provider-geprueften Kandidaten nur in Dokumentationsdateien; die
automatischen Pruefungen wurden fuer ihn wiederholt. Der Node-RED-Katalog
wurde aktualisiert und zeigt `1.1.1`. Die ausdrueckliche menschliche
Freigabe galt fuer diesen Release. Spaetere Aenderungen dieser Checkliste im
Repository sind kein Bestandteil des veroeffentlichten Tarballs.

## Release 1.1.2 am 28. Dezember 2026

Sicherheits- und Wartungsrelease: Nachrichten werden in einem Worker-Thread
mit Zeit- und Heap-Grenze geparst, neue Input-Nodes begrenzen die
Nachrichtengroesse standardmaessig auf 50 MB, ein Account ohne TLS verlangt
`STARTTLS`, und die Laufzeitanforderung an Mailparser steigt wegen der
Advisories in domutils auf `^3.15.11`. Neu sind die Einstellungen
`Parse time ms`, `Parse memory MB` und `Unencrypted`. ImapFlow `^2.9.1` und die
Mindestversionen Node.js `>=22.0.0` / Node-RED `>=4.0.0` sind gegenueber
`1.1.1` unveraendert.

Verhaltensaenderung fuer Bestandsnutzer: Ein Account ohne TLS an einem Server
ohne `STARTTLS` verbindet sich erst wieder, wenn `Unencrypted` gesetzt ist.

Die lokale Abnahme, die GitHub-CI, der Upgrade-Test und die Provider-Abnahme
vom 28.12.2026 sind im Quellrepository dokumentiert:

- `.github/maintainer/VALIDATION_1_1_2_RC_DE.md`: lokale Pruefungen,
  CI-Laeufe, Upgrade-Test und Provider-Abnahme des Testpakets `1.1.2-rc.2`.
- `.github/maintainer/RELEASE_1_1_2_DE.md`: finaler Release-Stand, Tarball und
  tatsaechlich ausgefuehrte Veroeffentlichungsschritte.

Release `1.1.2` ist abgeschlossen: PR #30 ist gemergt, `v1.1.2` und der
GitHub-Release sind oeffentlich, npm `latest` zeigte `1.1.2` und die
Installation aus der Registry ist geprueft. Der Release-Tarball unterscheidet
sich vom provider-geprueften Testpaket nur in der Versionsnummer und zwei
Datumszeilen; die automatischen Pruefungen wurden fuer ihn wiederholt. Der
Node-RED-Katalog wurde aktualisiert und zeigt `1.1.2`. Die ausdrueckliche
menschliche Freigabe galt fuer diesen Release. Spaetere Aenderungen dieser
Checkliste im Repository sind kein Bestandteil des veroeffentlichten Tarballs.

## Release 1.2.0 am 29. Dezember 2026

Kompatibles Funktionsrelease: Fehler fuer einen vom Server abgelehnten Befehl
enthalten die Antwort des Servers im Node-Status, auf Ausgang 2 und im
ACK-Ergebnis; `msg.error` traegt zusaetzlich `responseStatus`, `responseText`
und `serverResponseCode`. Die Fehler der ACK-Token-Pruefung sind englisch.
`move` und `copy` erkennen einen bereits vorhandenen Zielordner auch ueber den
Servertext. Die Hilfe beschreibt beide Ausgaenge von `imap email in` und das
Format von `msg.imap.ackAction`, es gibt drei weitere Beispiel-Flows, und das
README ist fuer Erstnutzer neu gegliedert. ImapFlow `^2.9.1`, Mailparser
`^3.15.11` und die Mindestversionen Node.js `>=22.0.0` / Node-RED `>=4.0.0`
sind gegenueber `1.1.2` unveraendert.

Aenderung fuer Bestandsnutzer: Der Fehlertext eines abgelehnten Befehls beginnt
weiter mit `Command failed`, ist aber laenger. Ein Flow, der den Text exakt
vergleicht, muss den Anfang pruefen; die Fehlercodes sind unveraendert.

Die lokale Abnahme, die GitHub-CI und der Test des Maintainers vom 29.12.2026
mit dem Testpaket `1.2.0-rc.1` sind im Quellrepository dokumentiert:

- `.github/maintainer/VALIDATION_1_2_0_RC_DE.md`: lokale Pruefungen,
  CI-Laeufe, Testpaket `1.2.0-rc.1` und Test des Maintainers.
- `.github/maintainer/RELEASE_1_2_0_DE.md`: finaler Release-Stand, Tarball und
  tatsaechlich ausgefuehrte Veroeffentlichungsschritte.

Release `1.2.0` ist abgeschlossen: PR #36 ist gemergt, `v1.2.0` und der
GitHub-Release sind oeffentlich, npm `latest` zeigte `1.2.0` und die
Installation aus der Registry ist geprueft. Der Release-Tarball unterscheidet
sich vom getesteten Testpaket in der Versionsnummer, der Changelog-Ueberschrift
und diesem Abschnitt der Checkliste; die automatischen Pruefungen wurden fuer
ihn wiederholt. Der Node-RED-Katalog zeigt `1.2.0`. Die ausdrueckliche
menschliche Freigabe galt fuer diesen Release. Spaetere Aenderungen dieser
Checkliste im Repository sind kein Bestandteil des veroeffentlichten Tarballs.

## Release 1.3.0 am 31. Dezember 2026

Kompatibles Funktionsrelease: `msg.imap.delivery` kennzeichnet mit
`redelivered` und `attempt` eine Nachricht, die nach abgelaufener
`Retry after ms` erneut ausgegeben wird. `msg.email.addresses` liefert die
Adress-Header als Listen von Name und Adresse; die Textfelder bleiben und
enthalten jetzt auch dann alle Adressen, wenn ein Header mehrfach vorkommt. Die
Dialoge sind in Abschnitte gegliedert und nennen bei einer Zahl ausserhalb des
Bereichs den verwendeten Wert. ImapFlow `^2.9.1`, Mailparser `^3.15.11` und die
Mindestversionen Node.js `>=22.0.0` / Node-RED `>=4.0.0` sind gegenueber `1.2.0`
unveraendert, ebenso das ACK-Token.

Aenderung fuer Bestandsnutzer: Der Editor markiert einen `imap email ack` Node
als ungueltig, wenn bei `move` oder `copy` der Zielordner fehlt oder wenn Flags
ungueltig oder widerspruechlich sind. Die Laufzeit hat diese Einstellungen schon
vorher abgelehnt. Die Zustellzahl liegt nur im Speicher und beginnt nach einem
Neustart von Node-RED neu; `redelivered: false` beweist keine Erstzustellung.

Die lokale Abnahme, die GitHub-CI und der Test des Maintainers vom 30.12.2026
mit dem Testpaket `1.3.0-rc.1` sind im Quellrepository dokumentiert:

- `.github/maintainer/VALIDATION_1_3_0_RC_DE.md`: lokale Pruefungen,
  CI-Laeufe, Testpaket `1.3.0-rc.1` und Test des Maintainers.
- `.github/maintainer/RELEASE_1_3_0_DE.md`: finaler Release-Stand, Tarball und
  tatsaechlich ausgefuehrte Veroeffentlichungsschritte.

Release `1.3.0` ist abgeschlossen: PR #39 ist gemergt, `v1.3.0` und der
GitHub-Release sind oeffentlich, npm `latest` zeigte `1.3.0` und die
Installation aus der Registry ist geprueft. Der Release-Tarball unterscheidet
sich vom getesteten Testpaket in der Versionsnummer, der Changelog-Ueberschrift
und diesem Abschnitt der Checkliste; die automatischen Pruefungen wurden fuer
ihn wiederholt. Der Node-RED-Katalog zeigte `1.3.0`. Die
ausdrueckliche menschliche Freigabe galt fuer diesen Release. Spaetere
Aenderungen dieser Checkliste im Repository sind kein Bestandteil des
veroeffentlichten Tarballs.

## Release 1.3.1 am 31. Dezember 2026

Kompatible Fehlerbehebung im Editor: Steht in einem Zahlenfeld eine
Umgebungsvariable wie `${BATCH_SIZE}`, zeigen die drei Dialoge sie an und
behalten sie beim Schliessen mit `Fertig`. Vorher war das Feld leer, und
`Fertig` ueberschrieb die Variable mit einem leeren Wert. Dasselbe gilt fuer
andere gespeicherte Werte, die der Browser nicht als Zahl annimmt. Hilfe und
README beschreiben Umgebungsvariablen in Zahlenfeldern. Dateien in `lib/` und
`nodes/*.js`, ImapFlow `^2.9.1`, Mailparser `^3.15.11` und die Mindestversionen
Node.js `>=22.0.0` / Node-RED `>=4.0.0` sind gegenueber `1.3.0` unveraendert.

Fuer Bestandsnutzer: Das Update stellt eine bereits ueberschriebene Variable
nicht wieder her. In ein Feld, das leer ist oder eine Zahl enthaelt, laesst der
Browser keine Variable eintippen; sie kommt ueber einen Import oder die
Flow-Datei in den Node.

Die lokale Abnahme, die GitHub-CI und der Test des Maintainers vom 31.12.2026
mit dem Testpaket `1.3.1-rc.1` sind im Quellrepository dokumentiert:

- `.github/maintainer/VALIDATION_1_3_1_RC_DE.md`: lokale Pruefungen,
  CI-Laeufe, Testpaket `1.3.1-rc.1` und Test des Maintainers.
- `.github/maintainer/RELEASE_1_3_1_DE.md`: finaler Release-Stand, Tarball und
  tatsaechlich ausgefuehrte Veroeffentlichungsschritte.

Release `1.3.1` ist abgeschlossen: PR #42 ist gemergt, `v1.3.1` und der
GitHub-Release sind oeffentlich, npm `latest` zeigte `1.3.1` und die
Installation aus der Registry ist geprueft. Der Release-Tarball unterscheidet
sich vom getesteten Testpaket nur in der Versionsnummer; die automatischen
Pruefungen wurden fuer ihn wiederholt. Der Node-RED-Katalog zeigte `1.3.1`. Die
ausdrueckliche menschliche Freigabe galt fuer diesen Release. Spaetere
Aenderungen dieser Checkliste im Repository sind kein Bestandteil des
veroeffentlichten Tarballs.

## Release 1.3.2 am 1. Januar 2027

Kompatibles Wartungsrelease: Laufzeitanforderung ImapFlow `^2.15.2` statt
`^2.9.1`. ImapFlow vor `2.15.2` baut aus einer kurzen Serverantwort, die
Milliarden Nachrichten nennt, eine UID-Liste auf. Eine solche Antwort auf das
COPY oder MOVE von `imap email ack` blockierte den Node-RED-Prozess fuer
Sekunden und belegte Gigabytes Speicher oder beendete ihn; nachgestellt mit
ImapFlow `2.9.1` und `2.15.0`, mit `2.15.2` nicht mehr. Eine Advisory ist dazu
nicht veroeffentlicht. Ein Bibliotheksvertragstest fuer die uebergrosse
COPYUID-Antwort ist neu. Dateien in `lib/` und `nodes/`, Mailparser `^3.15.11`
und die Mindestversionen Node.js `>=22.0.0` / Node-RED `>=4.0.0` sind
gegenueber `1.3.1` unveraendert.

Fuer Bestandsnutzer: Das Update ersetzt ein aelteres ImapFlow. Fruehere Updates
behielten das installierte ImapFlow, solange es zu `^2.9.1` passte; eine
Installation, die mit `1.1.1` begann, kann deshalb bis zu diesem Update
ImapFlow `2.9.1` verwenden.

Die lokale Abnahme, die Nachstellung, der Upgrade-Test, die GitHub-CI und der
Test des Maintainers vom 01.01.2027 mit dem Testpaket `1.3.2-rc.1` sind im
Quellrepository dokumentiert:

- `.github/maintainer/VALIDATION_1_3_2_RC_DE.md`: lokale Pruefungen,
  Nachstellung, Upgrade-Test, Testpaket `1.3.2-rc.1` und Test des Maintainers.
- `.github/maintainer/RELEASE_1_3_2_DE.md`: finaler Release-Stand, Tarball,
  CI-Laeufe und tatsaechlich ausgefuehrte Veroeffentlichungsschritte.

Release `1.3.2` ist abgeschlossen: PR #45 ist gemergt, `v1.3.2` und der
GitHub-Release sind oeffentlich, npm `latest` zeigte `1.3.2` und die
Installation aus der Registry ist geprueft. Der Release-Tarball unterscheidet
sich vom getesteten Testpaket in der Versionsnummer, der Ueberschrift des
Changelog-Eintrags und dieser Checkliste; die automatischen Pruefungen wurden
fuer ihn wiederholt. Der Node-RED-Katalog zeigte `1.3.2`. Die ausdrueckliche
menschliche Freigabe galt fuer diesen Release. Spaetere Aenderungen dieser
Checkliste im Repository sind kein Bestandteil des veroeffentlichten Tarballs.

## Release 1.3.3 am 2. Januar 2027

Kompatible Fehlerbehebung: Lehnt der Server das Aendern von Flags, COPY, MOVE
oder das Loeschen ab, nennen `msg.imapAck.error`, die Statistiken und die Warnung
von `imap email ack` seine Antwort, zum Beispiel
`ACK move failed for 7: NO Quota exceeded` statt `ACK move failed for 7`. Seit
`1.2.0` hatten sie nur andere abgelehnte Befehle. Dasselbe gilt fuer die Warnung
von `imap email in`, wenn die Bereinigung ueber `Expunge window` abgelehnt wird.
ImapFlow `^2.15.2`, Mailparser `^3.15.11` und die Mindestversionen Node.js
`>=22.0.0` / Node-RED `>=4.0.0` sind gegenueber `1.3.2` unveraendert.

Aenderung fuer Bestandsnutzer: Der Anfang des Fehlertextes bleibt gleich, der
Text ist aber laenger. Ein Flow, der den ganzen Text vergleicht, muss den Anfang
pruefen.

Die lokale Abnahme, der Upgrade-Test und der Test des Maintainers vom 01.01.2027
mit dem Testpaket `1.3.3-rc.1` sind im Quellrepository dokumentiert. Eine
abgelehnte ACK-Aktion ist nur am synthetischen IMAP-Server belegt; mit einem
echten Postfach konnte sie nicht geprueft werden:

- `.github/maintainer/VALIDATION_1_3_3_RC_DE.md`

Tag, npm-Veroeffentlichung, GitHub-Release und Katalog-Refresh erfolgen nur
nach gesonderter menschlicher Freigabe; ein Changelog-Datum allein bestaetigt
keine erfolgreiche npm-Veroeffentlichung. Die Freigaben frueherer Releases
gelten dafuer nicht.

## 1. Stand und Voraussetzungen

- Version in Paket, Lockfile, Changelog und Dokumentation konsistent halten.
  Git-Commit, Working-Tree-Aenderungen und Tarball-Pruefsumme dokumentieren;
  die Paketnummer allein belegt keinen getesteten oder veroeffentlichten Stand.
- Lokale Tests, Provider-Abnahme, aktuelle GitHub-CI und erteilte Freigaben
  dem konkreten Release-Stand zuordnen. Historische Nachweise behalten ihren
  urspruenglichen Pruefumfang.
- Paketname: `@compeso/node-red-contrib-imap-email`.
- Repository, Homepage und Issues zeigen auf
  `https://github.com/Harpau/node-red-contrib-imap-email`.
- Gespeicherte Typen: `imap-email account`, `imap-email in`, `imap-email ack`.
  Palette-Labels: `imap email account`, `imap email in`, `imap email ack`.
- Support-Matrix: Node.js `>=22.0.0`, Node-RED `>=4.0.0`. Eine eingesetzte
  Node-RED-Version kann selbst ein hoeheres Node.js-Patchlevel verlangen.
- README, Hilfetexte, Beispiele und Changelog passen zum zu pruefenden Code.
  Keine Zugangsdaten, Tokens oder privaten Endpunkte im Paket oder Pruefprotokoll.
- [Bekannte Probleme](KNOWN_ISSUES.md) in die Release-Entscheidung einbeziehen.
  Der historische DELETE-Fehler wird seit `1.1.0` durch einen gemeinsamen
  Loeschhelfer abgesichert. Seine Regressionstests und finale Abnahme muessen
  zum aktuellen Code passen; ein erfolgreicher Verbindungscheck oder das
  historische Deploy-Pruefprotokoll liefert hierzu keinen Nachweis.

## 2. Automatische Pruefung

Im Repository:

```bash
npm install
npm audit --omit=dev
npm test
npm run pack:check
git diff --check
```

Erwartung: keine fehlgeschlagenen Tests, keine Produktions-Audit-Befunde und
plausibler Paketinhalt. Das Paket enthaelt `nodes/`, `lib/`, `examples/`,
`docs/`, `README.md`, `CHANGELOG.md`, `LICENSE` und `package.json`.

Zusaetzlich in sauberer Testumgebung:

- `npm ci` und Tests auf Node.js 22.x, 24.x und 26.x.
- Unter genau Node.js 22.0.0: `npm ci --engine-strict` und Tests.
  Warnungen oder ein Lauf nur auf aktuellem 22.x belegen das Minimum nicht.
- Echte Bibliotheksvertraege mit lokalem synthetischem IMAP pruefen:
  Verbindungsoptionen, Authentifizierung, Verify-/Close-Verhalten,
  Download-Streams und ACK-Ergebnisse einschliesslich Fehlerfaellen.
- Mailparser mit synthetischen MIME-Nachrichten fuer Header, Body und
  Attachments pruefen. Client-Doubles allein belegen keine Upstream-Kompatibilitaet.
- Fuer den Parser-Worker pruefen: Zeit- und Heap-Grenze beenden den Worker,
  der aufrufende Thread bleibt reaktionsfaehig, die Frist beginnt erst nach
  Download-Ende und Bereitmeldung des Workers, ein Worker, der nicht startet,
  laeuft in die eigene Startgrenze, und nach einem Abbruch parst ein neuer
  Worker die naechste Mail. Der Node-RED-Thread darf Mailparser nicht laden.
  Die Heap-Grenze mit einem echten Worker auf jeder unterstuetzten
  Node.js-Version nachweisen.
- Fuer den Account pruefen: ohne TLS und ohne `Unencrypted` sendet der Client
  gegen einen Server ohne `STARTTLS` keine Zugangsdaten und scheitert mit
  TLS-Fehler; mit `Unencrypted` verbindet er sich.
- Fuer die Startpruefung Timeout, Redeploy-Abbruch, spaete Ereignisse,
  Ressourcenfreigabe und vollstaendige Status-/Logfolgen pruefen.
- Fuer ACK `delete` und Input-Fensterbereinigung pruefen: abgelehnter initialer
  STORE verhindert EXPUNGE; EXPUNGE-Fehler, verbliebene UIDs und Aenderungen von
  Verbindung, Mailbox oder UIDVALIDITY verhindern Erfolg. Nach bestaetigtem
  STORE sind Folgefehler partiell; Inflight bleibt, weitere ACK-Chunks derselben
  Gruppe stoppen. Bei partiellen oder Verbindungsfehlern bricht Input den Abruf
  ab und zaehlt unbestaetigte UIDs nicht als entfernt. Tatsaechlichen
  Serverzustand mitpruefen, einschliesslich Teilloeschung ohne Rollback.
- UIDPLUS-Pflicht und ausschliesslich auf denselben begrenzten UID-Chunk
  eingeschraenktes Bestaetigungs-SEARCH auch mit der echten Bibliothek nachweisen.
  Nur ein erfolgreiches leeres UID-Array bestaetigt die Entfernung; NO, BAD und
  Throttling duerfen nicht als leerer Erfolg gelten. Kein ALL, keine Wildcards
  und kein mailboxweites SEARCH/FETCH.
- Den temporaeren `response`-Event-Guard mit echter Bibliothek pruefen: pro
  STORE-/Delete-/SEARCH-Aufruf mindestens ein OK und kein Non-OK-Abschluss,
  einschliesslich von ImapFlow sonst als Erfolg behandelter NO-Sondertexte.
  Der Listener muss bei Erfolg und Fehler entfernt werden; keine Raw-Logs
  oder gespeicherten Servertexte/Tags hinzufuegen. Der Grund einer Ablehnung
  kommt getrennt davon aus `lib/imap-rejection.js` und darf nur am Fehler haengen.

## 3. Frischen Tarball als Verbraucher installieren

```bash
npm pack
```

Genau diesen Tarball in einem separaten, frischen Node-RED-User-Verzeichnis
installieren; keine bestehende produktive Installation fuer Tests veraendern:

```bash
cd /path/to/isolated-node-red-user-directory
npm install --engine-strict /path/to/compeso-node-red-contrib-imap-email-<version>.tgz
npm audit --omit=dev
```

Danach die isolierte Node-RED-Instanz mit diesem User-Verzeichnis starten.
Paketinstallation und Produktions-Audit ausserdem als frischer Verbraucher
mit `npm install --engine-strict` ohne Repository-Lockfile unter Node.js 22.0.0
pruefen. Eine vollstaendige Node-RED-Installation wird mit der fuer sie
erforderlichen Node.js-Version betrieben. Fuer beide Abhaengigkeitsaufloesungen,
Repository und Verbraucher, Versionen und Audit-Ergebnis dokumentieren.

## 4. Echte Node-RED-Deploy-Pruefung: technischer Abschluss

Diese Pruefung ist auch ohne externen Provider verpflichtend. Einen lokalen
synthetischen IMAP-Server auf Loopback und temporaeren Ports verwenden.
Mindestens die unterstuetzte Node-RED-4.x-Linie, die aktuelle 5.x-Linie und
die vorgesehene Zielinstallation pruefen. Die GitHub-CI fuehrt die
Integrationssuite im Job `integration` gegen die gepinnten Versionen
Node-RED `4.1.18` und `5.0.10` aus; Dependabot aktualisiert diese Pins nicht,
sie werden manuell angehoben. Synthetische Credentials ebenfalls ueber den
Node-RED-Credential-Pfad einsetzen.

Die Integrationssuite verwendet eine separate Installation von Node-RED und
des frisch gepackten Moduls. Beispiel fuer eine temporaere Installation auf
macOS/Linux, aus dem Repository mit einer passenden Node.js-Version starten:

```bash
imap_test_dir="$(mktemp -d)"
npm pack --pack-destination "$imap_test_dir"
npm install --prefix "$imap_test_dir" --engine-strict --no-audit --no-fund node-red@4.1.18 "$imap_test_dir"/compeso-node-red-contrib-imap-email-*.tgz
NODE_RED_TEST_DIR="$imap_test_dir" npm run test:integration
```

`NODE_RED_TEST_DIR` zeigt auf das Installationsverzeichnis, das beide Pakete
unter `node_modules` enthaelt. Die Suite verwaltet ihre isolierten User-Verzeichnisse
fuer Testflows separat. Fuer die 5.x-Linie im Beispiel `node-red@5.0.10`
einsetzen. Fuer die reproduzierbare Einrichtung die verwendete
Node-RED-Version festhalten; reale Credentials werden nicht benoetigt.

- Drei Typen laden und deaktivierten Beispiel-Flow importieren.
- Upgrade pruefen: Einen Flow, den die zuletzt veroeffentlichte Version
  gespeichert hat, im Editor der neuen Version oeffnen. Bestehende Nodes muessen
  ohne Aenderung gueltig sein; neu hinzugekommene Einstellungen zeigen im
  Dialog ihren Standardwert, und die Laufzeit verwendet ihn. Node-RED ergaenzt
  fehlende Eigenschaften bestehender Nodes nicht selbst.
- Erststart und vollstaendiger Deploy ohne Inject: ein echter Status-Node sieht
  `checking connection` und Ergebnis; es entstehen keine Probe-Output-/Stats-Nachrichten.
- Beide Modi `Modified Nodes` und `Modified Flows`: Credential-only-Wechsel
  gueltig -> ungueltig -> gueltig, Secret loeschen, unveraendertes gespeichertes
  Passwort, Account-Wechsel und Aenderung eines Node-Feldes pruefen.
- Weiterlaufende Nodes erhalten keine neue Probe. Bei `Modified Flows` duerfen
  unveraenderte Nodes desselben neu gestarteten Flows erneut pruefen.
- Gemeinsame Accounts teilen eine laufende Probe. Unbenutzte Accounts und
  ausschliesslich deaktivierte Nodes/Flows erzeugen null Probeverbindungen.
- Zwei Subflow-Instanzen mit gemeinsamem globalem Account und mit getrennten
  lokalen Account-Instanzen pruefen; Verbindungen serverseitig zaehlen.
- Redeploy waehrend langsamer Probe beendet alte Verbraucher zeitnah und ohne
  spaete Statusmeldungen oder Warnungen. Ein abgebrochener geplanter Start
  erzeugt keinen Client. 30-Sekunden-Gesamtfrist und kuerzere Teilfristen pruefen.
- Sofortige regulaere Verarbeitung sowie Verarbeitung nach einer fehlgeschlagenen
  Probe bleiben moeglich. ACK-Konfigurationsfehler und regulaere Statusmeldungen
  werden nicht von der Probe ueberschrieben.
- Download und `flag`, `copy`, `move`, `delete` samt Fehlerfaellen mit
  synthetischen Nachrichten pruefen. Probe- und Arbeitsverbindungen getrennt zaehlen.
- Im gepackten Modul muss der Parser-Worker starten: Der Download einer
  synthetischen Nachricht liefert den geparsten Body. `lib/mail-parse.js`,
  `lib/mail-parse-worker.js` und `lib/mail-parser-host.js` gehoeren in den Tarball.
- Den neuen DELETE-Schutz im gepackten Modul pruefen: kein erfolgreicher ACK
  bei abgelehntem STORE oder unbestaetigter Entfernung; partielle Fehler und
  der Abbruch der Input-Fensterbereinigung muessen am Node-Ausgang sichtbar sein.

Erfolg bestaetigt eine vom Server akzeptierte authentifizierte Sitzung. Bei
`PREAUTH` wird das konfigurierte Secret nicht erneut herausgefordert. Die Probe
waehlt keine Mailbox aus und prueft keine ACK-Berechtigungen. Normaler Close vor
Connect-Resolve, Logout-OK/NO/BAD, Socket-Close und haengender Logout muessen
zum dokumentierten oeffentlichen Bibliotheksvertrag passen.

Ausstehende Tests dieses Abschnitts verhindern den technischen Abschluss.

## 5. Externer Provider-Test vor dem Release

Mit einem dedizierten Testpostfach den fertigen Tarball pruefen: gueltige und
falsche Anmeldung, Deploy, Empfang sowie ACK `flag`, `copy`, `move`, `delete`.
Destruktive Aktionen nur auf ausdruecklich dafuer vorgesehenen Testnachrichten
ausfuehren. Credentials ausschliesslich in Node-RED eingeben und weder im Chat
noch im Repository oder Pruefprotokoll speichern.

Protokollieren: Paket-/Git-Stand, Tarball-Pruefsumme, Node.js-/Node-RED-Version,
Zeitpunkt, gepruefte Szenarien, Ergebnis und offene Punkte. Historischer Nachweis:
Strato und IONOS wurden am 2026-06-17 manuell erfolgreich getestet.
Dieser alte Test bestaetigt keine spaeteren Aenderungen. Die Provider-Abnahme
des Kandidaten `1.1.1` vom 2026-10-25 ist im RC-Pruefprotokoll 1.1.1
dokumentiert. Die Provider-Abnahme fuer `1.1.2` vom 2026-12-28 steht im
RC-Pruefprotokoll 1.1.2. Der Test des Maintainers mit dem Testpaket
`1.2.0-rc.1` vom 2026-12-29 steht im RC-Pruefprotokoll 1.2.0, der mit
`1.3.0-rc.1` vom 2026-12-30 im RC-Pruefprotokoll 1.3.0, der mit
`1.3.1-rc.1` vom 2026-12-31 im RC-Pruefprotokoll 1.3.1, der mit
`1.3.2-rc.1` vom 2027-01-01 im RC-Pruefprotokoll 1.3.2 und der mit
`1.3.3-rc.1` vom 2027-01-01 im RC-Pruefprotokoll 1.3.3. Fehlt die
externe Testumgebung, bleibt der
Provider-Test als offene Release-Voraussetzung stehen.

## 6. Release vorbereiten und gesondert freigeben

1. Semver waehlen: Patch fuer kompatible Fehlerbehebung, Minor fuer kompatible
   Funktion, Major fuer oeffentliche Vertragsaenderungen. Paket, Lockfile,
   Changelog und Hilfen auf denselben Stand bringen.
2. Finalen Stand erneut pruefen und einen frischen Tarball erzeugen. Den
   Provider-Nachweis aus Abschnitt 5 dem geprueften Stand zuordnen.
3. Den konkreten Release-Stand aus allen Nachweisen bestimmen. Jede nachtraegliche
   Aenderung am Paketinhalt erfordert einen neuen Tarball und passende Pruefungen.
   Kandidatenhinweise entfernen und Release-Datum im freigegebenen Ablauf
   setzen; der freigegebene Tarball muss dem geprueften Stand entsprechen.
4. Release-Commit mit sauberem Working-Tree vorbereiten und unabhaengig pruefen.
5. Nach gesonderter Push-Freigabe aktuelle GitHub-Actions-Laeufe auf dem finalen
   Stand abwarten. Alte PR-Laeufe und lokale Tests ersetzen diesen Nachweis nicht.
   `main` ist geschuetzt: Der Release-Commit gelangt ueber einen Pull Request
   mit gruenem Check `Required checks` nach `main`, direkte Pushes werden
   abgelehnt. Tags sind davon nicht betroffen.
6. Konkreten Stand, Version, Tarball und Nachweise mit der menschlichen
   Veroeffentlichungsfreigabe abgleichen; eine bestehende ausdrueckliche
   Freigabe fuer diesen Umfang beruecksichtigen. npm-Zugang fuer `@compeso`, erforderliche
   Authentifizierung und eine noch nicht verwendete Versionsnummer pruefen;
   niemals Zugangsdaten oder Tokens in Dokumentation uebernehmen.

## 7. Erst nach Veroeffentlichungsfreigabe

- Freigegebenen Tarball als oeffentliches Paket
  `@compeso/node-red-contrib-imap-email` auf npm veroeffentlichen.
- Git-Tag/GitHub-Release dem freigegebenen Commit und der gleichen Version
  zuordnen; diese Schritte ebenfalls nur im freigegebenen Umfang ausfuehren.
- Installation der veroeffentlichten Version in einer frischen Testinstanz
  kontrollieren. Der normale Installationsweg lautet:

  ```bash
  npm install @compeso/node-red-contrib-imap-email
  ```

- Den bestehenden [Node-RED-Katalogeintrag](https://flows.nodered.org/node/@compeso/node-red-contrib-imap-email)
  angemeldet ueber `request refresh` aktualisieren und Version/README kontrollieren.
  Ein npm-Update allein aktualisiert die Flow Library nicht automatisch;
  siehe [offizielle Paketierungsanleitung](https://nodered.org/docs/creating-nodes/packaging).

Weder diese Checkliste noch erfolgreiche Tests erlauben eine automatische
Veroeffentlichung.

## 8. Nach dem Release: Nachweise und Uebergabe

- Einen zentralen Release-Nachweis mit Datum, Paketversion, Merge-Commit,
  Tag, veroeffentlichtem Tarball und dessen Pruefsumme abschliessen. Erfolgreiche
  Veroeffentlichung, Registryinstallation und Katalog-Refresh erst nach
  tatsaechlicher Kontrolle bestaetigen.
- CI-Links ihrem konkreten Commit und Ereignis (PR, Hauptbranch oder Tag)
  zuordnen. Lokale Tests und Provider-Abnahme mit dem jeweils geprueften
  Artefakt und ihren Grenzen auffuehren; Kandidat und finaler Tarball duerfen
  nicht allein wegen gleicher Versionsnummer gleichgesetzt werden.
- Maintainer-Briefing, Startprompt und Entwicklungsplan auf den abgeschlossenen
  Release aktualisieren und den zentralen Nachweis verlinken. Fuer spaetere
  Chats aktuellen Branch, Commit und uncommittierte Aenderungen erneut lesen.
  Repository-Dokumentation kann nach dem Release weiterentwickelt werden;
  sie aendert weder den Tag noch den veroeffentlichten Tarball.
- Historische Pruefprotokolle unveraendert lassen. Neue Tests oder Aenderungen
  separat dokumentieren; fruehere Freigaben gelten nur fuer ihren ausdruecklich
  genehmigten Umfang.
- Bei einer abweichenden README-Anzeige zuerst den Inhalt des veroeffentlichten
  Tarballs und die Registry-Metadaten sowie spaeter die Anzeige kontrollieren.
  Sind die Inhalte vollstaendig, keine neue Paketversion allein zur Korrektur
  der Anzeige veroeffentlichen. Beim Release `1.1.0` behob sich die anfaenglich
  fehlende npm-README-Anzeige ohne Paketaenderung.
