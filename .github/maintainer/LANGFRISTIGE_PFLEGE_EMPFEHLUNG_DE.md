# Empfehlung fuer die langfristige Pflege

## 1. Repository als Quelle der Wahrheit

Das GitHub-Repository `Harpau/node-red-contrib-imap-email` ist die Quelle der
Wahrheit. Tarballs und ZIPs sind nur Artefakte fuer Tests, Releases oder
Uebergaben.

Empfohlener Arbeitsfluss:

```text
Issue -> Branch -> Aenderung -> Tests -> Pull Request -> CI -> Merge -> Tag -> Release
```

Ein `npm publish` erfolgt nie automatisch und nur nach ausdruecklicher
menschlicher Freigabe.

## 2. Branch-Strategie

Einfach halten:

```text
main      immer gruener, releasefaehiger Stand
codex/*   Codex-Arbeitszweige
topic/*   manuelle Features oder Bugfixes
```

`main` ist auf GitHub geschuetzt. Aenderungen gelangen nur ueber einen Pull
Request nach `main`, und der Check `Required checks` muss gruen sein; eine
Freigabe durch eine zweite Person ist nicht verlangt. Die Regel gilt auch fuer
Administratoren, Force-Pushes und das Loeschen des Branches sind gesperrt.
Tags sind nicht betroffen. Im Notfall laesst sich der Schutz in den
Repository-Einstellungen voruebergehend abschalten; das danach wieder
einschalten.

## 3. Semver-Leitlinie

Historische Entwicklung bis `1.0.0`:

```text
0.1.x  Haertung, Bugfixes, Dokumentation
0.2.x  Pre-1.0-Kompatibilitaetsumstellung auf Node.js >=22 und Node-RED >=4
1.0.0  erste oeffentliche stabile Version nach Node-RED-Test
```

Fuer die stabile Linie ab `1.0.0`:

```text
Patch  Bugfixes ohne API- oder Flow-Vertragsaenderung
Minor  kompatible neue Features
Major  Breaking Changes
```

Stand 16.09.2026: Release `1.1.0` mit Startpruefung, DELETE-Absicherung und
aktualisierten Laufzeitabhaengigkeiten ist abgeschlossen. PR #5 ist gemergt,
Tag und GitHub-Release sind oeffentlich; npm `latest` und Node-RED-Katalog
zeigten `1.1.0`. Die Registryinstallation ist geprueft. Alle Zuordnungen und
Nachweise stehen zentral im [Release-Nachweis](RELEASE_1_1_0_DE.md).
Die damaligen Freigaben gelten nicht fuer spaetere Veroeffentlichungen.

Stand 25.10.2026: Patch-Release `1.1.1` (Laufzeitanforderungen ImapFlow
`^2.9.1` und Mailparser `^3.12.4` wegen Advisories in Nodemailer und
ip-address) ist abgeschlossen: PR #11 gemergt, Tag und GitHub-Release
oeffentlich, npm `latest` zeigte `1.1.1`, Registryinstallation geprueft, der
Node-RED-Katalog zeigt `1.1.1`. Nachweise:
[Release-Nachweis 1.1.1](RELEASE_1_1_1_DE.md) und
[RC-Pruefprotokoll 1.1.1](VALIDATION_1_1_1_RC_DE.md). Die Freigaben gelten
nicht fuer spaetere Veroeffentlichungen.

Stand 28.12.2026: Patch-Release `1.1.2` (Parser-Worker mit Grenzen,
Standardgrenze fuer die Nachrichtengroesse, STARTTLS-Pflicht ohne TLS,
Mailparser `^3.15.11` wegen Advisories in domutils) ist abgeschlossen: PR #30
gemergt, Tag und GitHub-Release oeffentlich, npm `latest` zeigte `1.1.2`,
Registryinstallation geprueft, der Node-RED-Katalog zeigt `1.1.2`. Nachweise:
[Release-Nachweis 1.1.2](RELEASE_1_1_2_DE.md) und
[RC-Pruefprotokoll 1.1.2](VALIDATION_1_1_2_RC_DE.md). Die Version ist als
Sicherheits-Patch nummeriert, obwohl sie neue Einstellungen und eine bewusste
Verhaltensaenderung enthaelt; die Einordnung ist im RC-Pruefprotokoll als
Entscheidung des Maintainers vermerkt. Die Freigaben gelten nicht fuer
spaetere Veroeffentlichungen.

Stand 29.12.2026: Minor-Release `1.2.0` (Fehlermeldungen mit Servertext,
weitere Beispiele, neu gegliedertes README) ist abgeschlossen: PR #36
gemergt, Tag und GitHub-Release oeffentlich, npm `latest` zeigte `1.2.0`,
Registryinstallation geprueft, der Node-RED-Katalog zeigte `1.2.0`. Nachweise:
[Release-Nachweis 1.2.0](RELEASE_1_2_0_DE.md) und
[RC-Pruefprotokoll 1.2.0](VALIDATION_1_2_0_RC_DE.md). Der damals offene
Dependabot-PR #34 (Lockfile auf ImapFlow 2.15.2) ist seit dem 31.12.2026
gemergt; die Untergrenze hebt `1.3.2`. Die Freigaben gelten nicht fuer
spaetere Veroeffentlichungen.

Stand 31.12.2026: Minor-Release `1.3.0` (Kennzeichen fuer Wiederzustellungen,
strukturierte Adressen, gegliederte und pruefende Editor-Dialoge) ist
abgeschlossen: PR #38 und #39 gemergt, Tag und GitHub-Release oeffentlich, npm
`latest` zeigte `1.3.0`, Registryinstallation geprueft, der Node-RED-Katalog
zeigte `1.3.0`. Nachweise: [Release-Nachweis 1.3.0](RELEASE_1_3_0_DE.md) und
[RC-Pruefprotokoll 1.3.0](VALIDATION_1_3_0_RC_DE.md). Die Freigaben gelten nicht
fuer spaetere Veroeffentlichungen.

Stand 31.12.2026: Patch-Release `1.3.1` (Umgebungsvariablen in Zahlenfeldern der
Editor-Dialoge bleiben erhalten) ist abgeschlossen: PR #41 und #42 gemergt, Tag
und GitHub-Release oeffentlich, npm `latest` zeigte `1.3.1`,
Registryinstallation geprueft, der Node-RED-Katalog zeigte `1.3.1`. Nachweise:
[Release-Nachweis 1.3.1](RELEASE_1_3_1_DE.md) und
[RC-Pruefprotokoll 1.3.1](VALIDATION_1_3_1_RC_DE.md). Die Freigaben gelten nicht
fuer spaetere Veroeffentlichungen.

Stand 01.01.2027: Patch-Release `1.3.2` (Laufzeitanforderung ImapFlow `^2.15.2`
statt `^2.9.1`, damit eine kurze Serverantwort den Prozess nicht blockiert) ist
abgeschlossen: PR #44 und #45 gemergt, Tag und GitHub-Release oeffentlich, npm
`latest` zeigt `1.3.2`, Registryinstallation geprueft, der Node-RED-Katalog
zeigt `1.3.2`. Nachweise: [Release-Nachweis 1.3.2](RELEASE_1_3_2_DE.md) und
[RC-Pruefprotokoll 1.3.2](VALIDATION_1_3_2_RC_DE.md). Die Freigaben gelten nicht
fuer spaetere Veroeffentlichungen.

Stand 02.01.2027: Patch-Release `1.3.3` (der Fehler einer abgelehnten ACK-Aktion
nennt die Antwort des Servers) ist vorbereitet, aber nicht getaggt und nicht
veroeffentlicht. Nachweise und offene Schritte:
[RC-Pruefprotokoll 1.3.3](VALIDATION_1_3_3_RC_DE.md).

## 4. Pull-Request-Pruefung

Jeder PR sollte beantworten:

- Was aendert sich fuer Nutzer?
- Bleibt At-least-once erhalten?
- Gibt es ein Risiko fuer grosse Postfaecher?
- Werden Credentials und Mail-Inhalte geschuetzt?
- Bleiben Node.js >=22.0.0 und Node-RED >=4.0.0 installierbar?
- Sind README, Hilfetexte, Beispiele oder CHANGELOG betroffen?
- Sind Tests, Produktions-Audit und Paketpruefung erfolgreich?
- Sind echte Bibliotheksvertraege und relevante Node-RED-Lifecycle-Faelle geprueft?

## 5. Sinnvolle Labels

```text
bug
feature
documentation
imap-provider
performance
diagnostics
security
breaking-change
good-first-issue
needs-repro
```

## 6. Security

Das Paket ist oeffentlich. `SECURITY.md` im Repository beschreibt den Meldeweg
fuer Schwachstellen ueber die private Schwachstellenmeldung von GitHub; diese
Funktion muss in den Repository-Einstellungen aktiviert bleiben. Issues und
Templates sollen weiterhin klar sagen:

- keine Passwoerter, Tokens oder privaten Hostnamen posten
- Flow-Ausschnitte nur ohne Credentials teilen
- Raw-Mails und Attachments nur anonymisiert beschreiben

## 7. CI

Der Standard-Workflow prueft:

- Node.js 22.0.0, aktuelles 22.x, 24.x und 26.x
- `npm ci --engine-strict --no-audit --no-fund`
- `npm audit --omit=dev`
- `npm test`
- `npm run pack:check`
- isolierte Node-RED-Integration aus einem frisch gepackten Tarball im
  eigenen Job `integration` gegen die gepinnten Versionen der 4.x- und
  5.x-Linie (derzeit `4.1.18` und `5.0.10`; Pins manuell anheben)

Der Job `required` mit dem Check-Namen `Required checks` ist nur gruen, wenn
die Jobs `test` und `integration` vollstaendig erfolgreich waren. Der
Branch-Schutz von `main` verlangt genau diesen einen Check, weil die Namen der
Matrix-Jobs Versionsnummern tragen und sich bei jeder Pin-Anhebung aendern.
Den Namen nicht aendern, ohne den Branch-Schutz anzupassen, und neue Jobs in
`needs` des Jobs `required` aufnehmen.

Der Workflow laeuft bei Push auf `main`, bei Tags `v*`, bei Pull Requests, auf
manuellen Start und zusaetzlich woechentlich zeitgesteuert auf `main` (montags
04:23 UTC). Der Wochenlauf meldet neue Advisories im Produktions-Audit und
Upstream-Versionen, die die frische Installation im Job `integration` brechen,
auch ohne Push. GitHub deaktiviert zeitgesteuerte Workflows in oeffentlichen
Repositories nach 60 Tagen ohne Repository-Aktivitaet; der Workflow wird dann
unter Actions wieder aktiviert.

Dependabot schlaegt woechentlich Versions-Updates fuer GitHub Actions und die
npm-Produktionsabhaengigkeiten vor. Fuer npm gilt eine Wartezeit von sieben
Tagen nach Veroeffentlichung einer Version (`cooldown`), damit schnelle
Folgeversionen zuerst zur Ruhe kommen. Minor- und Patch-Versionen von ImapFlow
kommen als eigener Pull Request ausserhalb der Gruppe `npm-production`:
Neue Installationen loesen ohnehin die neueste ImapFlow-Version innerhalb des
Bereichs aus `package.json` auf, bestehende behalten bei einem Update ihre
installierte Version, solange sie zum Bereich passt (siehe Release `1.3.2`);
das Lockfile bestimmt nur die CI-Installation,
und erst der Pull Request fuehrt die Bibliotheksvertragstests gegen die neue
Version aus. Solche Updates vor dem Merge weiterhin manuell pruefen,
einschliesslich Protokollkompatibilitaet; eine gruene CI ersetzt keine
Provider-Abnahme. Major-Versionen von ImapFlow bleiben ignoriert, weil sie
einen neuen Bereich in `package.json` und ein Release erfordern.
Security-Updates sind von Wartezeit und Ignore-Regel nicht betroffen.

CI darf keine Veroeffentlichungsschritte enthalten. Aktuelle GitHub-Laeufe
werden erst nach freigegebenem Push als Nachweis verwendet; alte PR-Laeufe
und lokale Ausfuehrung der Kommandos werden getrennt ausgewiesen.

## 8. Praxistests und Release-Nachweise

Vor technischem Abschluss der Startpruefung ist die isolierte echte
Node-RED-Deploy-Matrix mit lokalem synthetischem IMAP verpflichtend:
Full-/Partial-Deploy, Credential-only-Aenderungen, deaktivierte Flows,
geteilte Accounts, Subflows, Statusprioritaet und Redeploy-Abbruch.

Vor dem Release zusaetzlich in der vorgesehenen Zielinstallation mit einem
dedizierten externen Testpostfach pruefen:

- Installation in lokalem Node-RED
- Import des deaktivierten Beispiel-Flows
- Verbindung mit dediziertem Testpostfach
- `imap-email in` mit bounded Front-Window
- ACK `flag`, `copy`, `move` und `delete` gegen passende Server-Capabilities
- Verhalten nach Node-RED-Neustart

Tarball-Pruefsumme, Git-/Paketstand, Runtime-Versionen, Datum und Ergebnisse
ohne Secrets festhalten. Historische Provider-Tests gelten nicht fuer neue
Aenderungen. Der verbindliche Ablauf inklusive Versionswahl, Freigabe, npm
und Refresh des bestehenden Node-RED-Eintrags steht in
[RELEASE_DE.md](../../docs/RELEASE_DE.md).

## 9. Codex-Nutzung

Bei jeder Codex-Aufgabe die wichtigsten Regeln wiederholen:

```text
Keine unbounded IMAP-Operationen.
Keine Secrets loggen.
At-least-once bleibt erhalten.
ACK-Erfolg nur nach bestaetigter IMAP-Aktion.
Node.js >=22.0.0 und Node-RED >=4.0.0 bleiben unterstuetzt.
```

Grosse Aenderungen in kleine, reviewbare Commits schneiden.

Nach jedem Release den Einstieg fuer den naechsten Chat aktualisieren:
aktueller Repository-Stand, veroeffentlichtes Artefakt und noch offene Arbeit
getrennt benennen und den zentralen Release-Nachweis verlinken. Historische
Pruefprotokolle behalten Datum, Artefaktbezug und urspruenglichen Pruefumfang.
