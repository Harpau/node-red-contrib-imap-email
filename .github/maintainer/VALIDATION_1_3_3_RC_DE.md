# Lokale Abnahme: Version 1.3.3

Stand: 1. Januar 2027. Testpaket
`@compeso/node-red-contrib-imap-email@1.3.3-rc.1`, gebaut aus Commit `97b9221`
auf dem Branch `claude/ack-server-answer`
([PR #48](https://github.com/Harpau/node-red-contrib-imap-email/pull/48), baut
auf [PR #47](https://github.com/Harpau/node-red-contrib-imap-email/pull/47)
auf). Bei diesem Stand waren beide PRs offen, `package.json` im Repository stand
auf `1.3.2` und der Changelog-Eintrag unter „Unreleased“.

Ergänzt am 2. Januar 2027: PR #47 ist mit Merge-Commit `c7eeb35` und PR #48 mit
`b028591` in `main`. GitHub hat die Commits von PR #48 nach dem Merge von PR #47
neu aufgesetzt; der Inhalt ist identisch, nur die Nummern sind anders:

| Hier genannt | In `main` | Inhalt |
| --- | --- | --- |
| `97b9221` | `dd42b36` | Korrektur, Stand des Testpakets |
| `70b34f5` | `8560816` | dieses Protokoll |

Der Release-Commit `c3e0b4a` auf dem Branch `claude/release-1.3.3` setzt Version
`1.3.3` und das Release-Datum 02.01.2027; siehe „Release-Stand vom 2. Januar
2027“. Kein Tag, keine Veröffentlichung; eine lesende npm-Abfrage am selben Tag
ergab `1.3.2` als `latest`.

## Anlass

Lehnte der Server eine ACK-Aktion ab, nannte `msg.imapAck.error` den Grund
nicht, zum Beispiel nur `ACK move failed for 7`. README und Hilfe versprechen
die Antwort des Servers. Seit `1.2.0` hatten sie nur andere abgelehnte Befehle,
etwa das Anlegen des Zielordners.

ImapFlow liefert bei abgelehntem STORE, COPY, MOVE und EXPUNGE nur `false` und
gibt den Grund allein an seinen Logger weiter. Der war abgeschaltet.

## Änderungen und zugehörige Commits

| Commit | Inhalt |
| --- | --- |
| `75132f1` (PR #47) | Projekt-Skill, der die Nodes in einem echten Node-RED prüft; nicht im npm-Paket |
| `97b9221` (PR #48) | Neue Datei `lib/imap-rejection.js`; ACK `flag`, `copy`, `move`, `delete` und die Fensterbereinigung des Input-Nodes hängen den Grund des Servers an den Fehler an; Tests, README, Hilfe, Changelog und interne Dokumentation |

Der Anfang der Fehlermeldung bleibt gleich. Ein Flow, der den ganzen Text
vergleicht, muss künftig auf den Anfang prüfen. Laufzeitanforderungen und
Mindestversionen sind wie bei `1.3.2`. Das Paket hat 31 statt 30 Dateien.

## Automatische Prüfung des Stands

Umgebung lokal: Node.js 26.12.1, macOS.

| Prüfung | Ergebnis |
| --- | --- |
| `npm ci --engine-strict` und `npm test` im exportierten Commit `97b9221` | 390/390 Tests bestanden (`1.3.2`: 386) |
| `npm run pack:check` im exportierten Commit | 31 Dateien |
| Neuer Vertragstest für die abgelehnte ACK-Aktion | schlug vor der Korrektur fehl, besteht danach |
| Isolierte Integration mit `1.3.3-rc.1`, Node-RED 4.1.18 und 5.0.10 | je 21/21 Tests bestanden, mit ImapFlow 2.16.0 |
| GitHub-CI auf `97b9221` ([Lauf](https://github.com/Harpau/node-red-contrib-imap-email/actions/runs/53192222970)) | erfolgreich: Node.js 22.0.0, 22.x, 24.x, 26.x mit Produktions-Audit, Node-RED 4.1.18 und 5.0.10 |

## Upgrade und abgelehnte Aktion im Editor

Mit dem Skill aus PR #47 in isolierten Installationen von Node-RED 4.1.18 und
5.0.10, gegen den synthetischen IMAP-Server der Tests. Die Ergebnisse waren auf
beiden Versionen gleich.

| Schritt | Ergebnis |
| --- | --- |
| Veröffentlichtes `1.3.2`, Server lehnt `UID MOVE` ab | `ACK move failed for 1`, ohne Grund |
| Upload von `1.3.3-rc.1` über den Paletten-Manager, Neustart | angenommen; `1.3.3-rc.1` geladen, bestehende Nodes gültig, Account verbunden |
| Dieselbe Ablehnung mit `1.3.3-rc.1` | `ACK move failed for 1:2: NO Quota exceeded` |
| ACK `flag`, `move`, `copy`, `delete` und `set by msg.imap.ackAction` | erfolgreich, im Postfach des Servers kontrolliert |

Die abgelehnten Varianten von `copy`, `flag` und `delete` wurden mit dem Stand
der Korrektur vor dem Bau des Testpakets im Editor beider Versionen geprüft:
`ACK copy failed for 9: NO Quota exceeded`,
`ACK flag add failed for 11: NO Access denied` und
`IMAP delete command was not confirmed for 10: NO Access denied`.

## Test des Maintainers mit dem Testpaket (1. Januar 2027)

Der Maintainer hat das Testpaket in seiner lokalen Node-RED-Installation unter
`~/.node-red` geprüft. Genannt waren ihm drei Punkte; er meldete die ersten
beiden als erfolgreich und den dritten als nicht prüfbar. Der Provider ist hier
bewusst nicht genannt.

| Punkt | Ergebnis |
| --- | --- |
| 1. Bestehender Flow: Nodes nach dem Neustart gültig, Anmeldung | erfolgreich (Meldung des Maintainers) |
| 2. Normalbetrieb: Abruf sowie ACK `flag`, `copy`, `move` und `delete` wie bisher | erfolgreich (Meldung des Maintainers) |
| 3. Abgelehnte Aktion: `msg.imapAck.error` nennt den Grund des Servers | **nicht geprüft**; konnte nicht geprüft werden (Meldung des Maintainers) |

Am selben Tag lesend an der Installation festgestellt:

| Angabe | Wert |
| --- | --- |
| Laufzeit | Node-RED 5.0.11 (global installiert), Node.js 26.12.1 |
| Installierter Stand | `1.3.3-rc.1`; die abgelegte Paketdatei hat die Prüfsumme des Testpakets, alle 31 installierten Dateien sind bytegleich zu seinem Inhalt |
| Aufgelöste Abhängigkeiten | ImapFlow 2.16.0 ohne zweite Kopie, Mailparser 3.15.15, Nodemailer 11.4.1 |

Die eigentliche Korrektur ist damit nur gegen den synthetischen IMAP-Server
belegt, nicht gegen einen echten Provider. Der Test belegt, dass der
Normalbetrieb mit einem echten Postfach weiter funktioniert.

## Tarballs

Testpaket, Datei `compeso-node-red-contrib-imap-email-1.3.3-rc.1.tgz`,
unversioniert im Wurzelverzeichnis, 31 Dateien, 95 186 Bytes komprimiert:
`5ae6b07b8aceae4246274cc7daf2b56935dd9bfe7bad9270f7bb66e24abd04fc`

Commit `97b9221` unverändert gepackt, nicht abgelegt:
`9771f6d2adfe697ea1dc254f58973346d645809cadadc5356c7d1eeb6fb1c4bb`

Beide zweimal gepackt, jedes Mal dieselbe Prüfsumme. Sie unterscheiden sich nur
in der Versionsnummer in `package.json`. Der unveränderte Stand trägt noch die
Nummer `1.3.2`, ist aber nicht das veröffentlichte Paket `1.3.2`. Dieses
Protokoll und `AGENTS.md` werden nicht ausgeliefert.

## Release-Stand vom 2. Januar 2027

Der Maintainer hat am 02.01.2027 die Vorbereitung des Release beauftragt. Der
Release-Commit `c3e0b4a` setzt die Version in Paket und Lockfile, die Überschrift
des Changelog-Eintrags auf `1.3.3 - 2027-01-02` und ergänzt in
`docs/RELEASE_DE.md` den Abschnitt „Release 1.3.3“ sowie einen Verweis in
Abschnitt 5; im Abschnitt „Release 1.3.2“ steht dort „zeigte“ statt „zeigt“.

Tarball nicht abgelegt und mit `npm pack` reproduzierbar; dreimal gepackt, jedes
Mal dieselbe Prüfsumme:
`693898abc793e42ac1420ed7576192ff9a70b278210cf5c4b6544a0689bd7fda`

31 Dateien, 95 520 Bytes komprimiert, 361,4 kB entpackt. Vom getesteten Testpaket
`1.3.3-rc.1` unterscheidet er sich in drei Dateien: der Versionsnummer in
`package.json`, der Überschrift in `CHANGELOG.md` und den genannten Ergänzungen
in `docs/RELEASE_DE.md`. Die übrigen 28 Dateien sind bytegleich, darunter
`nodes/`, `lib/`, `examples/` und das README.

| Prüfung dieses Stands | Ergebnis |
| --- | --- |
| `npm ci --engine-strict` und `npm test` im exportierten Commit | 390/390 Tests bestanden, keine übersprungenen |
| `npm audit --omit=dev`, Repository-Lockfile | 0 Schwachstellen |
| `npm run pack:check` | 31 Dateien |
| Tarball als Verbraucher ohne Repository-Lockfile mit `--engine-strict` | Erfolgreich; Auflösung ImapFlow 2.16.0, Mailparser 3.15.17, Nodemailer 11.4.1; alle 31 Dateien identisch; Produktions-Audit ohne Befund; die drei Node-Dateien laden |
| Isolierte Node-RED-4.1.18- und -5.0.10-Integration mit diesem Tarball | je 21/21 Tests bestanden, mit ImapFlow 2.16.0 |
| Editor von Node-RED 4.1.18 und 5.0.10: abgelehntes ACK `move` | `ACK move failed for 1: NO Quota exceeded` |
| Editor von Node-RED 4.1.18 und 5.0.10: abgelehnte Bereinigung über `Expunge window` | Warnung `IMAP expunge failed for INBOX 2: IMAP delete command was not confirmed for 2: NO Access denied`, Mail bleibt im Postfach; ohne Ablehnung wird sie beim nächsten Abruf entfernt |

Ein echtes Postfach wurde mit dem Release-Stand selbst nicht geprüft; der Test
des Maintainers lief mit dem Testpaket.

Wird an einem anderen Tag veröffentlicht, ist das Datum im Changelog und in
`docs/RELEASE_DE.md` anzupassen; das ändert Tarball und Prüfsumme.

## Nicht geprüft

- Eine abgelehnte ACK-Aktion an einem echten Postfach, siehe Punkt 3 oben.
- Eine falsche Anmeldung an einem echten Postfach; sie gehörte nicht zu den
  genannten Punkten.
- Verbindungsabbruch während einer ACK-Aktion: Hier bleibt es nach Lage des
  Codes bei der Meldung ohne Grund, weil der Server nichts abgelehnt hat.

## Offene Release-Voraussetzungen

1. Erledigt: PR #47 und PR #48 sind in `main`; die GitHub-Actions-Läufe auf den
   PRs und auf `main` waren erfolgreich.
2. Entscheidung des Maintainers, ob der Nachweis am synthetischen Server für die
   Fehlermeldung genügt oder Punkt 3 vor dem Release nachgeholt wird.
3. Der Release-Commit `c3e0b4a` ist vorbereitet und lokal geprüft, siehe oben.
   Offen: PR mit grüner CI nach `main` mergen.
4. Ausdrückliche Freigabe für Tag, GitHub-Release und npm-Veröffentlichung. Die
   Freigaben für `1.3.2` und frühere Releases gelten nicht für `1.3.3`.
