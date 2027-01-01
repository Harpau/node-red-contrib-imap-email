# Lokale Abnahme: Kandidat 1.3.3

Stand: 1. Januar 2027. Testpaket
`@compeso/node-red-contrib-imap-email@1.3.3-rc.1`, gebaut aus Commit `97b9221`
auf dem Branch `claude/ack-server-answer`
([PR #48](https://github.com/Harpau/node-red-contrib-imap-email/pull/48), baut
auf [PR #47](https://github.com/Harpau/node-red-contrib-imap-email/pull/47)
auf). Beide PRs sind offen. `1.3.3` ist die vorgesehene Nummer: `package.json`
im Repository steht noch auf `1.3.2`, der Changelog-Eintrag unter „Unreleased“.
Kein Tag, keine Veröffentlichung.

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

## Nicht geprüft

- Eine abgelehnte ACK-Aktion an einem echten Postfach, siehe Punkt 3 oben.
- Die Warnung des Input-Nodes bei abgelehnter Bereinigung über `Expunge
  window`; sie nutzt denselben Löschcode, wurde aber nicht einzeln durchgespielt.
- Eine falsche Anmeldung an einem echten Postfach; sie gehörte nicht zu den
  genannten Punkten.
- Verbindungsabbruch während einer ACK-Aktion: Hier bleibt es nach Lage des
  Codes bei der Meldung ohne Grund, weil der Server nichts abgelehnt hat.

## Offene Release-Voraussetzungen

1. PR #47 und danach PR #48 nach `main` mergen.
2. Entscheidung des Maintainers, ob der Nachweis am synthetischen Server für die
   Fehlermeldung genügt oder Punkt 3 vor dem Release nachgeholt wird.
3. Release-Commit: Version `1.3.3` in Paket und Lockfile, Release-Datum im
   Changelog, `docs/RELEASE_DE.md`; danach Prüfungen und Prüfsumme für diesen
   Stand ergänzen.
4. Ausdrückliche Freigabe für Tag, GitHub-Release und npm-Veröffentlichung. Die
   Freigaben für `1.3.2` und frühere Releases gelten nicht für `1.3.3`.
