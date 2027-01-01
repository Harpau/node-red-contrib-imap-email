# Lokale Abnahme: Version 1.3.2

Stand: 1. Januar 2027. Paket:
`@compeso/node-red-contrib-imap-email@1.3.2`, Commit `716fab8` auf dem Branch
`claude/imapflow-min-2.15.2`
([PR #44](https://github.com/Harpau/node-red-contrib-imap-email/pull/44)). Bei
diesem Stand war die Version ein unveröffentlichter Kandidat ohne
Release-Datum, nicht getaggt. Eine lesende npm-Abfrage am 31.12.2026 ergab
`1.3.1` als neueste Version und Dist-Tag `latest`; `1.3.2` war unbenutzt.

Ergänzt am 1. Januar 2027: PR #44 ist mit Merge-Commit `d63ceff` in `main`. Der
Release-Commit `e085189` auf dem Branch `claude/release-1.3.2`
([PR #45](https://github.com/Harpau/node-red-contrib-imap-email/pull/45)) setzt
das Release-Datum 01.01.2027; siehe „Release-Stand vom 1. Januar 2027“. Eine
lesende npm-Abfrage am selben Tag ergab vor der Veröffentlichung weiter `1.3.1`
als `latest`.

Veröffentlicht am 1. Januar 2027: Version `1.3.2` ist mit Tag `v1.3.2` auf
npm als `latest` verfügbar, der GitHub-Release ist öffentlich, und der Eintrag
im Node-RED-Katalog zeigt `1.3.2`. Den veröffentlichten Stand ordnet der
[Release-Nachweis 1.3.2](RELEASE_1_3_2_DE.md) zu; dieses Protokoll beschreibt
den Prüfstand davor.

## Anlass

Dependabot-PR #34 hob das Lockfile von ImapFlow 2.15.0 auf 2.15.2 und wurde am
31.12.2026 gemergt (Merge-Commit `d934e79`). Die dort zitierten Release-Notes
nennen ImapFlow 2.15.2 ein Sicherheits-Release: Ein IMAP-Server konnte den
Prozess mit kurzen Antworten, die Millionen Nachrichten nennen (VANISHED,
COPYUID, ESEARCH), blockieren oder beenden. Das Changelog im Paket ImapFlow
2.15.2 nennt den Fix „bound what short server responses can cost“.

Eine Advisory ist dazu nicht veröffentlicht: Die GitHub-Advisory-Datenbank hatte
am 31.12.2026 keinen Eintrag für ImapFlow, und `npm audit` meldet für ImapFlow
2.15.0 nichts.

Das Lockfile wird nicht ausgeliefert. Die deklarierte Anforderung `^2.9.1` ließ
ältere Versionen zu, und ein Update des Pakets ersetzt ein installiertes
ImapFlow nicht, solange es zur Anforderung passt. In der Installation des
Maintainers lag bei der lesenden Kontrolle am 31.12.2026 ImapFlow 2.9.1, die
niedrigste erlaubte Version.

## Nachstellung

Der synthetische IMAP-Server der Tests beantwortet `UID COPY` oder `UID MOVE`
mit der einen Zeile `OK [COPYUID 123 1:4294967295 1:4294967295] completed`. Je
Lauf ein eigener Prozess, Node.js 26.12.1, `messageCopy()` und `messageMove()`
direkt aufgerufen:

| ImapFlow | Heap-Grenze | Ergebnis |
| --- | --- | --- |
| 2.9.1 | 512 MB | Prozess endet mit „JavaScript heap out of memory“, bei copy und bei move |
| 2.15.0 | 512 MB | wie 2.9.1 |
| 2.15.0 | Standard | copy kehrt nach 14,5 s zurück; 2,5 GB Heap, UID-Map mit 16 777 216 Einträgen. So lange ist der Prozess blockiert. |
| 2.15.2 | 512 MB | Antwort nach 1 ms, keine UID-Map, 13 MB Heap, bei copy und bei move |
| 2.16.0 | 512 MB | wie 2.15.2 |

Das Paket liest die UID-Map nicht. ACK `copy` und `move` werten nur aus, ob der
Aufruf gelingt; mit ImapFlow 2.15.2 und 2.16.0 gelingen beide.

Nicht belegt: Eine unaufgeforderte Zeile `* VANISHED 1:4294967295` beim Abruf
verhielt sich mit 2.9.1, 2.15.0 und 2.15.2 gleich (2 bis 3 Sekunden,
16 777 216 `expunge`-Ereignisse, Abruf erfolgreich). Dieser Versuch zeigt keinen
Unterschied. ESEARCH wurde nicht nachgestellt.

## Änderungen und zugehörige Commits

| Commit | Inhalt |
| --- | --- |
| `990130a` | ImapFlow `^2.15.2` statt `^2.9.1`, Version `1.3.2` in Paket und Lockfile, Metadaten-Test, neuer Bibliotheksvertragstest für die übergroße COPYUID-Antwort |
| `716fab8` | Changelog-Abschnitt `1.3.2` ohne Release-Datum; `docs/KNOWN_ISSUES.md` nennt die neue Anforderung und die ImapFlow-Version des Lockfiles |

Gegenüber dem Tag `v1.3.1` sind `nodes/`, `lib/`, `examples/` und `README.md`
unverändert. Mailparser `^3.15.11`, Node.js `>=22.0.0` und Node-RED `>=4.0.0`
bleiben. ImapFlow 2.15.2 und 2.16.0 verlangen Node.js `>=20.0.0`. Das Paket hat
weiterhin 30 Dateien.

Das Lockfile löst ImapFlow 2.15.2 auf, die neue Untergrenze. Die Unit-Tests
laufen damit auf der niedrigsten erlaubten Version; die Integration installiert
das Paket ohne Lockfile und läuft auf der neuesten.

## Automatische Prüfung des Stands

Umgebung: Node.js 26.12.1, macOS. Die ersten vier Zeilen liefen im exportierten
Commit `716fab8`.

| Prüfung | Ergebnis |
| --- | --- |
| `npm ci --engine-strict --no-audit --no-fund` | Erfolgreich; ImapFlow 2.15.2, Mailparser 3.15.15, Nodemailer 11.4.1 |
| `npm audit --omit=dev`, Repository-Lockfile | 0 Schwachstellen |
| `npm test` | 386/386 Tests bestanden (vorher 385), keine übersprungenen |
| `npm run pack:check` | 30 Dateien |
| Neuer Vertragstest mit ImapFlow 2.15.2 | bestanden in 56 ms |
| Neuer Vertragstest gegen ImapFlow 2.15.0 in einer Arbeitskopie | hängt; nach mehr als 6 Minuten beendet |
| Tarball `1.3.2` als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Auflösung ImapFlow 2.16.0, Mailparser 3.15.17, Nodemailer 11.4.1; alle 30 Dateien identisch; Produktions-Audit ohne Befund |
| Isolierte Integration mit dem Tarball `1.3.2`, Node-RED 4.1.18 und 5.0.10 | je 21/21 Tests bestanden, mit ImapFlow 2.16.0 |
| Isolierte Integration mit dem Testpaket `1.3.2-rc.1`, Node-RED 4.1.18 und 5.0.10 | je 21/21 Tests bestanden, mit ImapFlow 2.16.0 |

## Upgrade einer bestehenden Installation

Nachgebaut in einem leeren Verzeichnis mit den npm-Argumenten, die Node-RED für
die Installation eines Moduls verwendet (`--save --save-prefix=~ --omit=dev
--engine-strict`):

| Schritt | Paket | Installiertes ImapFlow |
| --- | --- | --- |
| Ausgangsstand: `1.1.1` aus der Registry, ImapFlow nur als Abhängigkeit des Pakets | `1.1.1` | 2.9.1 |
| Update auf das veröffentlichte `1.3.1` | `1.3.1` | 2.9.1, unverändert |
| Installation des Testpakets aus der Datei | `1.3.2-rc.1` | 2.16.0 |

Nach dem letzten Schritt sind alle 30 installierten Dateien identisch zum
Testpaket, und der Produktions-Audit ist ohne Befund.

## Test des Maintainers mit dem Testpaket (1. Januar 2027)

Der Maintainer hat das Testpaket über den Paletten-Manager in seine lokale
Node-RED-Installation unter `~/.node-red` hochgeladen und am 1. Januar 2027 die
vier Punkte, die ihm zum Testen genannt waren, als erfolgreich gemeldet. Der
Provider ist hier bewusst nicht genannt. Die Angaben zu Laufzeit, installiertem
Stand und Abhängigkeiten wurden am selben Tag lesend an der Installation
festgestellt.

| Punkt | Nachweis |
| --- | --- |
| Upload | Meldung des Maintainers: Der Paletten-Manager nimmt das Paket an; nach dem Neustart sind die bestehenden Nodes ohne Änderung gültig |
| Anmeldung und Abruf | Meldung des Maintainers: Der Account verbindet sich, der Abruf läuft wie bisher |
| ACK `copy` und `move` | Meldung des Maintainers: erfolgreich |
| ACK `flag` und `delete` | Meldung des Maintainers: erfolgreich |
| Laufzeit | Node-RED 5.0.11 (global installiert), Node.js 26.12.1 |
| Installierter Stand | `1.3.2-rc.1`; die abgelegte Paketdatei hat die Prüfsumme des Testpakets, alle 30 installierten Dateien sind bytegleich zu seinem Inhalt |
| Aufgelöste Abhängigkeiten | ImapFlow 2.16.0 statt vorher 2.9.1, ohne zweite Kopie; Mailparser 3.15.15 und Nodemailer 11.4.1 |

Eine falsche Anmeldung gehörte nicht zu den genannten Punkten und ist nicht
gemeldet.

## Tarballs

Stand aus `716fab8`, nicht abgelegt und mit `npm pack` reproduzierbar; zweimal
gepackt, beide Male dieselbe Prüfsumme:
`e73d947c6092f9629ed4654e8684b91d7adbff728db6e23eb3b271c0ef4bb83c`

Testpaket, Datei `compeso-node-red-contrib-imap-email-1.3.2-rc.1.tgz`,
unversioniert im Wurzelverzeichnis, gebaut aus dem exportierten Commit
`716fab8`:
`bd5fad6ab9208689fc2f3d871df93ea6cf5841b2fb2b010a1ff9530e0f484da2`

Beide haben 30 Dateien, 93 590 und 93 596 Bytes komprimiert. Sie unterscheiden
sich nur in der Versionsnummer in `package.json`. Dieses Protokoll und
`AGENTS.md` werden nicht ausgeliefert.

Der Release-Commit setzt das Datum im Changelog und ergänzt
`docs/RELEASE_DE.md`; Tarball und Prüfsumme dieses Stands stehen im folgenden
Abschnitt.

## Release-Stand vom 1. Januar 2027

Der Maintainer hat am 01.01.2027 die Vorbereitung des Release beauftragt. Der
Release-Commit `e085189` setzt die Überschrift des Changelog-Eintrags auf
`1.3.2 - 2027-01-01`, entfernt dort den Kandidatenhinweis und ergänzt in
`docs/RELEASE_DE.md` den Abschnitt „Release 1.3.2“ sowie einen Verweis in
Abschnitt 5; im Abschnitt „Release 1.3.1“ steht dort „zeigte“ statt „zeigt“.
Sonst ändert sich keine ausgelieferte Datei.

Release-Stand mit diesem Datum, Tarball nicht abgelegt und mit `npm pack`
reproduzierbar; dreimal gepackt, jedes Mal dieselbe Prüfsumme:
`d2b663f68bca4a2b811c23441f8f45cb4c2eda922b068753e7733437598ba343`

30 Dateien, 93 887 Bytes komprimiert, 355,5 kB entpackt. Dieser Stand ersetzt
den Stand `e73d947c…`. Vom getesteten Testpaket `1.3.2-rc.1` unterscheidet er
sich in drei Dateien: der Versionsnummer in `package.json`, der Überschrift und
dem entfernten Kandidatenhinweis in `CHANGELOG.md` und den genannten
Ergänzungen in `docs/RELEASE_DE.md`. Die übrigen 27 Dateien sind bytegleich;
`nodes/`, `lib/`, `examples/` und das README sind zudem identisch zum Tag
`v1.3.1`.

| Prüfung dieses Stands | Ergebnis |
| --- | --- |
| `npm ci --engine-strict` und `npm test` im exportierten Commit | 386/386 Tests bestanden, keine übersprungenen |
| `npm audit --omit=dev`, Repository-Lockfile | 0 Schwachstellen |
| `npm run pack:check` | 30 Dateien |
| Tarball als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Auflösung ImapFlow 2.16.0, Mailparser 3.15.17, Nodemailer 11.4.1; alle 30 Dateien identisch; Produktions-Audit ohne Befund; die drei Node-Dateien laden |
| Isolierte Node-RED-4.1.18- und -5.0.10-Integration mit diesem Tarball | je 21/21 Tests bestanden, mit ImapFlow 2.16.0 |

Ein echtes Postfach wurde mit dem Release-Stand selbst nicht geprüft; der Test
des Maintainers lief mit dem Testpaket.

Wird an einem anderen Tag veröffentlicht, ist das Datum erneut anzupassen; das
ändert Tarball und Prüfsumme wieder.

## Nicht geprüft

- Node.js 22.0.0, 22.x und 24.x lokal; der Nachweis dafür ist die GitHub-CI.
- Eine falsche Anmeldung an einem echten Postfach mit ImapFlow 2.15.2 oder
  neuer.
- Der echte Editor über die Meldung des Maintainers hinaus, dass die
  bestehenden Nodes gültig sind; `nodes/` ist gegenüber `1.3.1` unverändert.
- Die Änderungen in ImapFlow zwischen 2.9.1 und 2.16.0 im Einzelnen. Nachweis
  sind die Vertragstests mit 2.15.2 und die Integration mit 2.16.0.
- VANISHED- und ESEARCH-Antworten, siehe Nachstellung.

## Offene Release-Voraussetzungen

1. Erledigt: PR #44 ist mit Merge-Commit `d63ceff` in `main`; die
   GitHub-Actions-Läufe auf dem PR-Stand `e32500e` und auf `main` waren
   erfolgreich.
2. Erledigt: Test des Maintainers mit `1.3.2-rc.1` am 1. Januar 2027, siehe
   oben: Upload, Anmeldung, Empfang sowie ACK `flag`, `copy`, `move` und
   `delete` erfolgreich; nach dem Upload liegt in der Installation ImapFlow
   2.16.0. Von den Punkten in Abschnitt 5 der
   [Release-Checkliste](../../docs/RELEASE_DE.md) ist die falsche Anmeldung
   nicht gemeldet.
3. Erledigt: PR #45 mit dem Release-Commit `e085189` ist mit Merge-Commit
   `782763b` in `main`; die GitHub-Actions-Läufe auf dem PR-Stand `3d31a4f`,
   auf `main` und für den Tag waren erfolgreich.
4. Erledigt: Der Maintainer hat Tag `v1.3.2` und GitHub-Release jeweils
   gesondert freigegeben und die npm-Veröffentlichung selbst ausgeführt. Die
   Registry-Installation ist geprüft.
5. Erledigt: Der Eintrag im Node-RED-Katalog zeigte bei der lesenden Kontrolle
   um 16:50 UTC `1.3.2`; der [Release-Nachweis 1.3.2](RELEASE_1_3_2_DE.md) ist
   angelegt.

Die Freigaben für frühere Releases galten nicht für `1.3.2`; die Freigaben für
`1.3.2` gelten nicht für spätere Releases.
