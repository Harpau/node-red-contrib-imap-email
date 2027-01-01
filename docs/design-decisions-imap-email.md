# Design Decisions: imap email

Status: Architektur- und Verhaltensdokumentation.

Diese Datei beschreibt die getroffenen Designentscheidungen fuer das Paket
`@compeso/node-red-contrib-imap-email`. Sie ist absichtlich eine technische
Entscheidungsvorlage und keine Release-Ankuendigung.

## 1. Ziel des Pakets

Das Paket `@compeso/node-red-contrib-imap-email` ist ein eigenstaendiges
Node-RED npm-Paket fuer IMAP-basierte E-Mail-Verarbeitung.

Die gespeicherten Node-RED-Flow-Typen des Pakets sind:

```text
imap-email account
imap-email in
imap-email ack
```

Die sichtbaren Palette-Labels sind benutzerfreundlich `imap email account`,
`imap email in` und `imap email ack`.

Das Paket ist fuer grosse Postfaecher geeignet. Der Eingangsnode darf keine
unbeschraenkten Mailbox-Scans ausfuehren. Die bounded-window-Strategie ist ein
zentrales Architekturprinzip.

Der Node `imap-email ack` ist ein einheitlicher Abschlussnode fuer erfolgreiche
oder fachlich behandelte Mails. Nutzer koennen mehrere unterschiedlich
konfigurierte `imap-email ack` Nodes parallel in einem Flow verwenden.

## 2. Nicht-Ziele

Nicht Teil dieser Spezifikation:

- Keine unbeschraenkte IMAP-Suche ueber ganze Postfaecher.
- Kein automatisches Auffuellen eines Batches durch Scannen immer weiterer
  Mailbox-Fenster.
- Keine echte Exactly-once-Zustellung.
- Keine persistente lokale Inflight-Datenbank.
- Keine Speicherung von Zugangsdaten, Tokens oder privaten Endpunkten in
  Beispielen, Tests oder Dokumentation.
- Keine npm- oder flows.nodered.org-Veroeffentlichung ohne ausdrueckliche
  menschliche Freigabe.
- Keine OAuth2-Tokenbeschaffung oder automatische OAuth2-Tokenaktualisierung in
  dieser Phase.

## 3. `imap-email in` Spezifikation

### 3.1 Grundverhalten

`imap-email in` ist ein extern getriggerter Eingangsnode. Jede eingehende
Nachricht startet hoechstens einen Fetch-Zyklus.

Der Node liest pro Trigger nur begrenzte Cursor-Fenster des Postfachs, zum
Beispiel `1:500` und danach `501:1000`. In der initialen `cursor-window` Phase
duerfen innerhalb eines Triggers mehrere solche Fenster gelesen werden, solange
Batch-/Inflight-Kapazitaet frei ist und das Zeitbudget `scanTimeLimitMs` nicht
erreicht wurde. Jedes einzelne Fenster bleibt durch `frontWindowSize` begrenzt.

Innerhalb der Fenster werden Kandidaten anhand von IMAP-Flags,
Inflight-Zustand, Batchgroesse und Kapazitaet gefiltert. Selektive Filter
duerfen deshalb dazu fuehren, dass ein Trigger weniger als `batchSize` oder auch
gar keine Nachrichten ausgibt. Die Filter loesen keinen unbeschraenkten
Mailbox-Scan aus.

### 3.2 Flag-Filter

Die Flag-Selektion verwendet pro Flag eine Tri-State-Auswahl:

```text
ignore   Flag-Zustand ist egal
require  Flag muss vorhanden sein
exclude  Flag darf nicht vorhanden sein
```

Unterstuetzte Kriterien:

```text
deleted   -> \Deleted
seen      -> \Seen
answered  -> \Answered
flagged   -> \Flagged
```

Empfohlene gespeicherte Konfigurationsfelder:

```text
deletedSelection
seenSelection
answeredSelection
flaggedSelection
```

Die Runtime normalisiert diese Felder intern zu einem gemeinsamen
Selection-Objekt:

```js
{
  deleted: "exclude",
  seen: "ignore",
  answered: "ignore",
  flagged: "ignore"
}
```

### 3.3 Defaults

Die Defaults:

```text
deletedSelection   exclude
seenSelection      ignore
answeredSelection  ignore
flaggedSelection   ignore
```

### 3.4 Adaptive Scan-Strategie

`imap-email in` verwendet genau eine adaptive Scan-Strategie. Nach einem
Node-RED-Neustart, ungueltigem `newUidCursor` oder UIDVALIDITY-Wechsel startet
der Node in der Betriebsphase `cursor-window`. Diese Phase liest begrenzte
Sequenzfenster:

```text
windowStart = scanCursor
windowEnd   = min(mailbox.exists, scanCursor + frontWindowSize - 1)
range       = windowStart:windowEnd
```

Erlaubt ist ein Fetch dieses Fensters mit `flags: true`, `uid: true` und den
bereits benoetigten leichten Metadaten.

Der Cursor ist ein fluechtiger Runtime-Zustand pro Node. Nach einem
erfolgreich gelesenen Fenster wird er auf `windowEnd + 1` gesetzt. Wenn das Ende
der Mailbox erreicht ist, wrappt der Cursor auf `1`. Enthaelt das Fenster mehr
ausgabefaehige Kandidaten als in die verbleibende Batch-/Inflight-Kapazitaet
passen, bleibt der Cursor auf `windowStart`. Bei leerer Mailbox, ungueltigem
Cursor oder geaenderter UIDVALIDITY wird er ebenfalls auf `1` zurueckgesetzt.

Der Cursor ist bewusst volatil. Nach einem Node-RED-Neustart beginnt der
Scan-Cursor wieder bei Sequenz `1`. Eine Persistenz ueber Node-RED Context ist
nicht vorgesehen.

Die `cursor-window` Phase ist speicherbegrenzt: Es wird immer nur ein Fenster
gestreamt und verworfen, bevor das naechste Fenster gelesen wird.
Gespeichert werden nur Kandidaten bis `batchSize` bzw. bis zur verfuegbaren
`maxInflight`-Kapazitaet. Die Phase nutzt die volle `frontWindowSize`:

```text
windowSize = frontWindowSize
range      = scanCursor : min(mailbox.exists, scanCursor + windowSize - 1)
```

Nach jedem vollstaendig gelesenen Fenster wird der Node-Status aktualisiert.
Leere Fenster werden verworfen. Die `cursor-window` Phase laeuft weiter, bis
`batchSize`, `maxInflight`-Kapazitaet, Mailbox-Ende oder `scanTimeLimitMs`
erreicht ist. `scanTimeLimitMs=0` bedeutet: nur ein Cursor-Fenster lesen.
Enthaelt ein Fenster mehr ausgabefaehige Kandidaten als in die verbleibende
Batch-/Inflight-Kapazitaet passen, wird der Scan-Cursor auf dem Fensteranfang
gehalten. Dieses Fenster wird dann bei einem spaeteren Trigger erneut gelesen,
statt Kandidaten hinter dem Cursor zurueckzulassen. Wird das Mailbox-Ende ohne
Kandidatenueberlauf erreicht, wird `newUidCursor` auf den pro Trigger fixierten
`uidNextSnapshot` gesetzt.

Wenn die Mailbox leer ist und ein gueltiges `UIDNEXT` vorliegt, gilt das
Mailbox-Ende als erreicht und `newUidCursor` wird sofort auf dieses `UIDNEXT`
gesetzt.

Sobald `newUidCursor` gueltig ist, wechselt der Node in die Betriebsphase
`new-uid-priority`. Pro Trigger wird zuerst ein UID-Fenster fuer neu
eingegangene Nachrichten gelesen:

```text
uidWindowStart = newUidCursor
uidWindowEnd   = min(uidNextSnapshot - 1, newUidCursor + ceil(frontWindowSize / 2) - 1)
```

Das logische New-UID-Fenster bleibt durch diese halbe `frontWindowSize`
begrenzt. Die tatsaechlichen UID-Fetch-Kommandos innerhalb dieses logischen
Fensters werden zusaetzlich durch `maxUidPerCommand` begrenzt. Wenn die
Batch-/Inflight-Kapazitaet an einer Chunk-Grenze voll ist, rueckt
`newUidCursor` nur auf die naechste noch nicht gelesene UID vor, nicht auf das
Ende des logischen Fensters.

Danach wird, sofern noch Batch-/Inflight-Kapazitaet frei ist, ein zyklisches
Bestandsfenster mit der kleineren Haelfte von `frontWindowSize` gelesen. Neue
UIDs werden zuerst und in aufsteigender UID-Reihenfolge ausgegeben. Wenn ein
New-UID-Fenster ueberlaeuft, wird `newUidCursor` auf die erste nicht mehr in
die Batch passende UID gesetzt. Wenn ein Bestandsfenster ueberlaeuft, wird der
Bestands-Cursor auf dem Fensteranfang gehalten. Die Strategie garantiert
dadurch keine global strikt aelteste ungelesene Nachricht ueber das gesamte
Postfach. Deckt das New-UID-Fenster bereits alle aktuell im Postfach
existierenden Nachrichten ab, wird das redundante Bestandsfenster ausgelassen.

Die Diagnose trennt Betriebsphase und konkretes Fenster:

```text
phase             = cursor-window | new-uid-priority
windowPhasesRead  = geordnete eindeutige Fensterarten des Triggers
```

`windowPhasesRead` enthaelt die geordneten eindeutigen Fensterarten des
Triggers (`cursor`, `new-uid`, `backlog`). Das letzte Array-Element ist die
zuletzt gelesene Fensterart.

Nicht erlaubt:

- IMAP `SEARCH` ueber das gesamte Postfach.
- Unbegrenztes Lesen weiterer Fenster ohne Zeit- oder Strategielimit.
- Dynamische Erhoehung von `frontWindowSize` durch Message-Input.
- Ein zweiter Limit-Parameter wie `maxWindowsPerCycle`.

### 3.6 Kandidatenfilterung

Die Kandidatenbildung soll in dieser Reihenfolge erfolgen:

1. Cursor-Fenster lesen.
2. Ungueltige UIDs verwerfen.
3. Deleted-Tracking und optionale Expunge-Logik anwenden.
4. Flag-Selection auf die im Cursor-Fenster gelesenen Flags anwenden.
5. Aktive Inflight-Nachrichten verwerfen.
6. Kandidaten auf `batchSize` und verfuegbare `capacity` begrenzen.
7. Full-Fetch fuer die ausgewaehlten UIDs ausfuehren.
8. Flags nach dem Full-Fetch erneut pruefen, da sie sich zwischen Front-Fetch
   und Full-Fetch geaendert haben koennen.

### 3.7 Stats

Stats enthalten insbesondere:

```text
selection
filteredByFlags
filteredByInflight
scanCursorStart
scanCursorEnd
scanCursorNext
scanCursorReset
scanWrapped
```

`selection` sollte keine Zugangsdaten oder privaten Werte enthalten.

## 4. `imap-email ack` Spezifikation

### 4.1 Grundziel

`imap-email ack` ist der einheitliche Abschlussnode fuer erfolgreich oder
anderweitig fachlich behandelte Mails.

Mehrere unterschiedlich konfigurierte Nodes sollen parallel verwendbar sein:

```text
imap-email in
  -> fachliche Verarbeitung
      -> imap-email ack Variante A
      -> imap-email ack Variante B
      -> imap-email ack Variante C
```

### 4.2 Modi

Die Modi werden neutral und aktionsorientiert benannt:

```text
delete
move
copy
flag
set by msg.imap.ackAction
```

Empfohlene interne Werte:

```text
delete      delete
move        move
copy        copy
flag        flag
set by msg.imap.ackAction message
```

### 4.3 Semantik der Modi

`delete`

- Loescht die Mail per UID.
- Ist die Default-Aktion fuer erfolgreich verarbeitete Mails.
- Wird nur ausgefuehrt, wenn der Server `UIDPLUS` unterstuetzt, damit kein
  unsicheres plain `EXPUNGE` verwendet wird.
- Seit Version `1.1.0` bestaetigt der gemeinsame Loeschhelfer zuerst
  das Setzen von `\Deleted`, dann das Delete-Ergebnis und zuletzt per streng
  UID-begrenztem SEARCH, dass keine UID des Chunks verbleibt. Verbindung, ausgewaehlter
  Mailbox-Pfad und UIDVALIDITY muessen waehrenddessen gueltig bleiben.
- Entfernt den Inflight-Eintrag erst nach erfolgreicher IMAP-Aktion.

`move`

- Verschiebt die Mail per UID in einen Zielordner.
- Der Zielordner wird automatisch angelegt, falls der Server ihn als fehlend
  meldet.
- Wird nur ausgefuehrt, wenn der Server native `MOVE`-Capability unterstuetzt.
- Kann vor dem Verschieben Flags setzen oder entfernen.
- Entfernt den Inflight-Eintrag erst nach erfolgreicher IMAP-Aktion.

`copy`

- Kopiert die Mail per UID in einen Zielordner.
- Der Zielordner wird automatisch angelegt, falls der Server ihn als fehlend
  meldet.
- Fuehrt optionale Flag-Aenderungen erst nach erfolgreichem Copy auf der
  Quellmail aus.
- ACK-Flag-Aenderungen adressieren nicht die Zielkopie. Bereits vorhandene
  Quellflags koennen serverseitig Bestandteil der Kopie sein.
- Behaelt die Quellmail im Postfach.
- Wenn Copy erfolgreich war und danach eine Quell-Flag-Aenderung fehlschlaegt,
  ist der Fehler partiell; ein Retry kann eine weitere Zielkopie erzeugen.
- Entfernt den Inflight-Eintrag erst nach erfolgreicher IMAP-Aktion.

`flag`

- Setzt oder entfernt IMAP-Flags per UID.
- Unterstuetzt benannte Aktionen fuer `\Seen`, `\Answered` und `\Flagged`
  sowie freie IMAP-Systemflags und Custom Keywords.
- Zum Loeschen einer Mail ist der Modus `delete` vorgesehen. `\Deleted` kann
  als freies Flag gesetzt werden, ersetzt aber nicht die Delete-Aktion.
- Behaelt die Mail im Postfach.
- Entfernt den Inflight-Eintrag erst nach erfolgreicher Flag-Aktion.
- Wenn keine Flag-Aenderung konfiguriert ist, wird die Mail unveraendert im
  Postfach behalten und trotzdem als erfolgreich abgeschlossen behandelt.

`set by msg.imap.ackAction`

- Aktion, Zielordner und Flag-Aenderungen werden aus einer Message-Property
  gelesen.
- Default-Pfad:

```text
msg.imap.ackAction
```

Beispiel:

```js
msg.imap.ackAction = {
  action: "flag",
  flags: {
    seen: "set",
    answered: "ignore",
    flagged: "clear"
  }
};
```

### 4.4 Action Model

Der statische Plan und der Message-basierte Plan werden in dieselbe interne
Struktur normalisiert:

```js
{
  action: "delete" | "move" | "copy" | "flag",
  disposition: "delete" | "move" | "copy" | "keep",
  targetMailbox: "Archive",
  flags: {
    add: ["\\Seen"],
    remove: ["\\Flagged", "$Todo"]
  }
}
```

### 4.5 Kombinationsregeln

Erlaubt:

- `flag` ohne Flag-Aenderungen.
- `flag` mit Flag-Aenderungen.
- `move` ohne Flag-Aenderungen.
- `move` mit Flag-Aenderungen.
- `copy` ohne Flag-Aenderungen.
- `copy` mit Flag-Aenderungen.
- `delete` ohne Flag-Aenderungen.

Nicht erlaubt:

- `delete` mit Flag-Aenderungen.
- `set` und `clear` fuer dasselbe Flag gleichzeitig.
- `move` ohne gueltigen Zielordner.
- `copy` ohne gueltigen Zielordner.
- `message`-Modus ohne gueltiges Action-Objekt.

`flag` ohne Flag-Aenderung ist technisch erlaubt, muss aber dokumentiert
werden: Die Mail bleibt im Postfach und kann erneut erscheinen, falls
`imap-email in` sie weiter selektiert.

### 4.6 Reihenfolge der IMAP-Aktionen

Bei erfolgreicher Tokenvalidierung und Mailbox-Sperre:

1. UIDVALIDITY pruefen.
2. UID-Mengen in handhabbare Chunks aufteilen.
3. Bei `move` und `copy`: Zielordner bei Bedarf anlegen.
4. Bei `flag` und `move`: Flags fuer den Chunk setzen oder entfernen.
5. Bei `move`: den Chunk verschieben.
6. Bei `copy`: den Chunk kopieren.
7. Bei `copy`: optionale Flags auf der Quellmail setzen oder entfernen.
8. Bei `delete`: `\Deleted` fuer den Chunk setzen und Erfolg pruefen, loeschen
   und Ergebnis pruefen, danach denselben Chunk per UID-begrenztem SEARCH auf Rest-UIDs
   pruefen. Verbindung und Mailbox-Identitaet vor und zwischen diesen Schritten
   sowie nach dem SEARCH kontrollieren.
9. Erfolgreiche Chunk-Mails abschliessen und Inflight entfernen.
10. Fehlgeschlagene Chunk-Mails auf Output 2 ausgeben und Inflight behalten.

Chunks bleiben die Performance-Grenze. Innerhalb eines fehlgeschlagenen Chunks
wird nicht auf einzelne UIDs heruntergebrochen.
Ein initialer STORE-Fehler loest kein EXPUNGE aus. Folgefehler nach bestaetigtem
STORE sind partiell; weitere Chunks derselben ACK-Gruppe werden nicht ausgefuehrt.
Fruehere Seiteneffekte werden nicht zurueckgerollt.

## 5. Message Contracts

### 5.1 `msg.imap.ackToken`

`msg.imap.ackToken` ist der zentrale Vertrag zwischen `imap-email in` und
`imap-email ack`.

Das Token ist eine opake, signierte Bearer-Capability. Flows sollen es
unveraendert weiterreichen, aber nicht selbst bauen, veraendern, protokollieren
oder an externe Systeme ausgeben.

Aktuelle Felder:

```js
{
  version: 2,
  accountId: "...",
  queueKey: "...",
  host: "...",
  port: 993,
  secure: true,
  user: "...",
  mailbox: "INBOX",
  uid: 123,
  uidValidity: "456",
  issuedAt: 1710000000000,
  nonce: "...",
  signature: "..."
}
```

Es gibt keinen Fallback auf `msg.imap.uid`, `msg.imap.mailbox`,
`msg.imap.uidValidity` oder alternative Scope-Aliasse. Das ACK-Token ist der
verbindliche Vertrag. Unsignierte Legacy-Tokens werden als Pre-1.0-
Sicherheitsumstellung abgelehnt. `queueKey` ist ein internes Scope-Feld und
keine stabile oeffentliche API.

Nach erfolgreichem ACK wird fuer die abgeschlossene Inflight-Generation ein
prozesslokaler Completion-Guard gespeichert. Dieser Guard blockiert alte
Token-Generationen nur bounded/best-effort: Guards haben eine TTL von
30 Minuten und werden pro Queue hart auf 120000 Eintraege begrenzt. Nach TTL
oder Cap-Trim darf eine extrem alte Fetch-Generation wieder markieren. Das ist
ein bewusster Speicher-Sicherheits-Tradeoff passend zur ebenfalls
prozesslokalen Inflight-Semantik; es ersetzt keine Exactly-once-Garantie.

Laeuft die Inflight-Frist ohne ACK ab, entfernt der naechste Abruf den Eintrag.
Ein prozesslokaler Merker behaelt dabei die Zahl der Zustellungen, damit
`msg.imap.delivery` die Wiederholung ausweist (`redelivered`, `attempt`). Der
Merker ist bounded/best-effort: TTL 7 Tage ab dem Abruf, der den Ablauf
feststellt, und hoechstens 120000 Eintraege pro Queue. Ein erfolgreicher ACK
beendet die Zaehlung. Das ACK-Token enthaelt die Zahl nicht; sein Vertrag ist
unveraendert.

### 5.2 `msg.imap.flags`

`msg.imap.flags` ist ein Array von IMAP-Flag-Strings:

```js
msg.imap.flags = ["\\Seen", "\\Flagged"];
```

Zusaetzlich wird `msg.imap.flagState` als Convenience-Objekt ausgegeben:

```js
msg.imap.flagState = {
  deleted: false,
  seen: true,
  answered: false,
  flagged: true
};
```

`msg.imap.flags` enthaelt dabei die vollstaendige Server-Flag-Liste. Das
Boolean-Objekt bildet nur die vom Node unterstuetzten Standardflags ab.

### 5.3 `msg.email.header`

`msg.email.header` enthaelt die geparsten Mail-Header als JSON-serialisierbares
Objekt ohne `Object`-Prototyp. Nutzer sollen `Object.hasOwn(...)` statt
`header.hasOwnProperty(...)` verwenden. Headernamen wie `__proto__`,
`constructor` und `prototype` werden unter neutralisierten, kollisionsfreien
Namen ausgegeben, damit downstream kein Prototype-Pollution-Risiko entsteht.

### 5.4 `msg.email.addresses`

`msg.email.addresses` enthaelt `from`, `to`, `cc`, `bcc` und `replyTo` als Listen
von `{ name, address }`; fehlt ein Header, ist die Liste leer. Mitglieder einer
Adressgruppe tragen zusaetzlich den Gruppennamen in `group`. Die Listen
entstehen im Parser-Worker. Die Textfelder `msg.email.from`, `to`, `cc` und
`bcc` bleiben daneben unveraendert bestehen.

### 5.5 `msg.imap.ackAction`

Im Modus `set by msg.imap.ackAction` wird fest `msg.imap.ackAction` gelesen. Der
Property-Pfad ist nicht konfigurierbar.

Das Objekt beschreibt die Aktion, den Zielordner fuer `move` und `copy` und
Flags fuer `flag`, `move` und `copy`. Die benannten Flag-Aktionen sind auf
`seen`, `answered` und `flagged` begrenzt; freie Flags koennen ueber `add` und
`remove` gesetzt werden:

```js
{
  action: "delete" | "move" | "copy" | "flag",
  targetMailbox: "Archive",
  flags: {
    seen: "ignore" | "set" | "clear",
    answered: "ignore" | "set" | "clear",
    flagged: "ignore" | "set" | "clear",
    add: ["$Processed"],
    remove: ["\\Draft"]
  }
}
```

Das Objekt wird durch den internen Normalizer validiert. Eine externe
JSON-Schema-Validierung ist nicht vorgesehen.

### 5.6 `msg.imapAck`

Erfolg:

```js
msg.imapAck = {
  ok: true,
  action: "delete",
  disposition: "delete",
  mailbox: "INBOX",
  targetMailbox: "",
  uid: 123,
  uidValidity: "456",
  flags: {
    add: [],
    remove: []
  },
  range: "123",
  completed: true
};
```

Fehler:

```js
msg.imapAck = {
  ok: false,
  action: "move",
  disposition: "move",
  mailbox: "INBOX",
  targetMailbox: "NodeRED.failed",
  uid: 123,
  uidValidity: "456",
  flags: {
    add: [],
    remove: []
  },
  range: "123",
  partial: true,
  error: "move failed after flags",
  completed: false
};
```

## 6. UI-Konfiguration

### 6.1 `imap-email in`

UI-Bereich: `Selection`.

Felder:

```text
Deleted   Any | Only with flag | Only without flag
Seen      Any | Only with flag | Only without flag
Answered  Any | Only with flag | Only without flag
Flagged   Any | Only with flag | Only without flag
```

Interne Werte:

```text
Any               ignore
Only with flag    require
Only without flag exclude
```

Defaults:

```text
Deleted   Only without flag
Seen      Any
Answered  Any
Flagged   Any
```

`Expunge window` und `Expunge limit` werden nur angezeigt, wenn `Deleted =
Only without flag` gesetzt ist. Runtime-seitig ist Expunge ebenfalls auf
`deletedSelection=exclude` beschraenkt.
Input-Fensterbereinigung verwendet denselben `UIDPLUS`-gebundenen Loeschhelfer
wie ACK und bleibt auf Kandidaten des aktuellen Fensters und UID-Chunks begrenzt.
Partielle oder Verbindungsfehler brechen den aktuellen Abruf ab. Unbestaetigte
UIDs zaehlen nicht als expunged und werden nicht aus der Registry entfernt;
bereits bestaetigte Chunks und sonstige Serveraenderungen bleiben bestehen.
Ein spaeterer Trigger kann die Bereinigung erneut versuchen.

UI-Bereich fuer Groessen- und Parser-Grenzen:

```text
Max bytes        Default 52428800 (50 MB), 0 = unbegrenzt
Chunk bytes      Default 65536
Parse time ms    Default 30000, erlaubt 1000 bis 600000
Parse memory MB  Default 256, erlaubt 64 bis 4096
```

`Max bytes = 0` bleibt fuer gespeicherte Flows "unbegrenzt". Neue Nodes und
Flows ohne gespeicherten Wert erhalten 50 MB.

### 6.2 `imap-email ack`

Hauptfeld:

```text
Mode
```

Optionen:

```text
delete
move
copy
flag
set by msg.imap.ackAction
```

Zusaetzliche Felder:

```text
Target folder              sichtbar bei move und copy
Seen action                sichtbar bei flag, move und copy, ignore | set | clear
Answered action            sichtbar bei flag, move und copy, ignore | set | clear
Flagged action             sichtbar bei flag, move und copy, ignore | set | clear
Flags to set               sichtbar bei flag, move und copy
Flags to clear             sichtbar bei flag, move und copy
```

Bei `set by msg.imap.ackAction` ersetzt die Message-Aktion die statische Aktion
einschliesslich Flags und Zielordner. Der Node liest dabei fest
`msg.imap.ackAction`.

### 6.3 `imap-email account`

```text
TLS          implizites TLS ab dem ersten Byte, Default an
Unencrypted  nur sichtbar ohne TLS, Default aus
```

Ohne implizites TLS verlangt der Account die Aufwertung per `STARTTLS`, bevor
Zugangsdaten gesendet werden (`doSTARTTLS: true`). Bietet der Server kein
`STARTTLS` an, schlaegt die Verbindung fehl. Nur mit ausdruecklich gesetztem
`Unencrypted` bleibt das fruehere Verhalten: `STARTTLS` wird genutzt, wenn der
Server es anbietet, sonst laeuft die Verbindung unverschluesselt weiter.
Begruendung: Die Capability-Liste kommt im Klartext an; ein Angreifer im
Netzwerk kann `STARTTLS` daraus entfernen und so Zugangsdaten im Klartext
erzwingen. Die Startpruefung verwendet dieselbe Regel.

## 7. Runtime-Verhalten

### 7.1 `imap-email in`

- Ein Trigger startet hoechstens einen Fetch-Zyklus.
- Wenn bereits ein Fetch-Zyklus laeuft, wird kein paralleler Fetch gestartet.
- Es werden nur begrenzte Cursor-Fenster gelesen; pro Trigger koennen mehrere
  Fenster gelesen werden, solange Batch-/Inflight-Kapazitaet, Mailbox-Ende und
  `scanTimeLimitMs` dies erlauben.
- Flag-Selektion wird auf die in den begrenzten Fenstern gelesenen Flags
  angewendet.
- Full-Fetch-Flags werden erneut validiert.
- Ausgegebene Nachrichten werden im volatile Inflight-Registry markiert.

### 7.2 `imap-email ack`

- Eingehende Nachrichten werden intern gebatcht.
- Token werden aus `msg.imap.ackToken` extrahiert.
- Alle Token-Scope-Felder (`accountId`, `host`, `port`, `secure`, `user` und
  `queueKey`) muessen vorhanden sein und zur konfigurierten Account-Node und zur
  Token-Mailbox passen.
- Tokens muessen v2-signiert sein. Manipulierte, unsignierte oder nicht mehr
  aktuelle Inflight-Generationen werden vor einer IMAP-Aktion abgelehnt.
- Vor der IMAP-Aktion wird das Token atomar in der Runtime-Registry geclaimed.
  Doppelte ACKs, parallele ACK-Nodes und Replay-Versuche koennen dadurch nicht
  dieselbe Inflight-Generation mehrfach ausfuehren.
- Nachrichten werden nach Mailbox, UIDVALIDITY und Action-Plan gruppiert.
- Grosse UID-Mengen werden in handhabbare IMAP-Kommandos
  aufgeteilt.
- `delete` wird nur mit Server-Capability `UIDPLUS` ueber `lib/imap-delete.js`
  ausgefuehrt. Derselbe Helfer schuetzt die Input-Fensterbereinigung.
- Der Helfer akzeptiert ausschliesslich numerische UID-Mengen mit maximal 5000
  UIDs, ohne Wildcards oder Suchabfragen. Die Aufrufer halten zusaetzlich
  `maxUidPerCommand` ein. STORE und Delete muessen `true` liefern; erst ein
  erfolgreiches SEARCH mit leerem UID-Array bestaetigt die Entfernung.
- Die Nachkontrolle nutzt die oeffentliche SDK-Methode
  `client.search({ uid: range }, { uid: true })`, die `UID SEARCH UID <range>`
  erzeugt. `false`, `undefined`, andere Nicht-Arrays und Rest-UIDs sind Fehler.
  Eine leere/wildcardhaltige Abfrage oder `ALL` ist nicht erlaubt. Insbesondere
  darf Throttling nicht als leerer Erfolg gewertet werden.
- Pro awaited STORE-/Delete-/SEARCH-Aufruf beobachtet ein temporaerer
  `prependListener` das oeffentlich typisierte `response`-Event: mindestens
  ein tagged OK und kein Non-OK-Abschluss sind erforderlich. Dies faengt auch
  NO-Sonderfaelle ab, die die Bibliothek als erfolgreichen Methodenwert liefert.
  Der Helfer arbeitet auf dem exklusiven Arbeitsclient unter Mailbox-Lock;
  der Listener wird in `finally` entfernt. Er haelt nur zwei Boolean-Werte
  waehrend des Aufrufs, keine Tags, Servertexte oder Raw-Logs.
- Eine unbrauchbare/geschlossene Verbindung, fehlende ausgewaehlte Mailbox oder
  Aenderung von Mailbox-Pfad/UIDVALIDITY verhindert eine Erfolgsbestaetigung.
- Folgefehler nach bestaetigtem DELETE-STORE sind partiell. Inflight bleibt;
  weitere Chunks derselben Gruppe stoppen. Es erfolgt kein Rollback.
- Gegenueber `messageDelete()` allein entstehen zwei zusaetzliche Kommandos
  je Chunk: der gepruefte STORE und UID-begrenztes SEARCH ohne Nachrichteninhalte.
  Es entsteht weder eine mailboxweite Suche noch eine neue produktive Abhaengigkeit.
- `move` wird nur mit nativer Server-Capability `MOVE` ausgefuehrt.
- `copy` behaelt die Quellmail, kopiert zuerst in die Zielmailbox und fuehrt
  optionale Flag-Aenderungen danach nur auf der Quellmail aus.
- Wenn `copy` erfolgreich war und eine anschliessende Quell-Flag-Aenderung
  fehlschlaegt, wird der Fehler als partiell markiert; Inflight bleibt fuer
  Retry erhalten.
- Rueckgaben `false` oder `undefined` von `messageFlagsAdd`,
  `messageFlagsRemove`, `messageMove`, `messageCopy` und `messageDelete`
  zaehlen als fehlgeschlagene IMAP-Aktion.
- Den Grund einer Ablehnung gibt ImapFlow bei diesen Methoden nur an die
  oeffentliche Option `logger` weiter. `lib/imap-rejection.js` nimmt dort
  ausschliesslich NO-/BAD-Antworten an, solange ein solcher Aufruf laeuft:
  Status, Antwortcode und Text der ersten Ablehnung, die danach nur am
  geworfenen Fehler haengen. Es gibt keinen Protokollverkehr und keine
  Anmeldedaten; die Startpruefung behaelt `logger: false`. Kuerzung und
  Bereinigung des Textes bleiben in `describeImapError`.
- Erfolgreiche Chunks entfernen nur exakt passende Inflight-Eintraege mit
  gleicher UID, UIDVALIDITY, Nonce, issuedAt und Signatur.
- Fehlgeschlagene Chunks geben den Claim frei und behalten Inflight fuer die
  enthaltenen Mails.

### 7.3 Verbindungspruefung beim Start (seit 1.1.0)

Jeder aktive Input-/ACK-Node fordert nach Registrierung seiner Handler eine
asynchrone Probe an. Der verzoegerte Start ist abbrechbar, sodass Close vor
Ausfuehrung keinen Client erzeugt. Ein Account verwaltet hoechstens eine laufende
Probe fuer seine Verbraucher. Nach Abschluss wird der Slot geloescht; spaeter
gestartete Nodes pruefen erneut. Der Zustand wird nicht accountuebergreifend
oder persistent gespeichert. Unbenutzte oder ausschliesslich deaktiviert
verwendete Accounts pruefen nicht.

Der Probe-Client verwendet dieselben Kontodaten und TLS-Einstellungen wie
regulaere Clients, einschliesslich Access-Token-Prioritaet. Nur der Probe-Client
erhaelt `verifyOnly: true`; `includeMailboxes` bleibt deaktiviert. Der notwendige
Protokollaufbau darf `LIST "" ""` als NAMESPACE-Fallback enthalten, aber kein
Wildcard-LIST, SELECT, SEARCH, FETCH oder schreibende Mailbox-Aktion.

Erfolg ist der erfolgreiche Abschluss der oeffentlichen Verify-/Connect-Operation
mit akzeptierter authentifizierter Sitzung. Bei PREAUTH prueft der Server das
Secret nicht erneut. Normaler Close kann dem erfolgreichen Connect-Resolve
vorausgehen. Intern geschluckte reine Logout-Bereinigungsfehler nach Anmeldung
werden nicht nachtraeglich als Authentifizierungsfehler gewertet; eine bestaetigte
LOGOUT-Antwort wird nicht garantiert. Echte Bibliotheksvertraege sichern diese
Unterscheidung ab.

Die feste Gesamtfrist von 30 Sekunden umfasst DNS/TLS, Authentifizierung und
Bereinigung. Kuerzere konfigurierte Teilfristen bleiben wirksam. Timeout oder
letzte Verbraucher-Abmeldung schliessen den Client und machen den Slot ungueltig.
Spaete Ereignisse duerfen weder neue Proben noch alte Statusanzeigen veraendern;
Timer, Listener und Referenzen werden bereinigt. Regulaere Verbindungen bleiben
von der Probe und ihrer Frist getrennt.

`checking connection` und `connected` bzw. klassifizierte Fehler werden nur
angezeigt, solange keine regulaere Statusaenderung die Startphase ersetzt hat.
ACK-Konfigurationsfehler haben ebenfalls Vorrang. Node-RED-Status-Nodes koennen
die Ereignisse beobachten; die Probe sendet keine Output-/Stats-Nachrichten.
Ein Fehlschlag sperrt keine spaetere regulaere Arbeit. Hoechstens eine sichere
Warnung pro geteilter Fehlprobe; absichtliche Abbrueche warnen nicht.

Die konkrete Abnahmematrix mit echten Node-RED-Deploys und lokalem synthetischem
IMAP steht in [RELEASE_DE.md](RELEASE_DE.md). Das veroeffentlichte `1.0.1`
enthaelt diese Startpruefung noch nicht.

## 8. Fehlerverhalten

### 8.1 Allgemein

Keine Mail darf als erfolgreich behandelt werden, wenn die konfigurierte
IMAP-Aktion fehlgeschlagen ist.

Fehler werden ueber Output 2 ausgegeben und in `msg.imapAck.ok = false`
sichtbar gemacht.

Ein historischer zusammengesetzter DELETE-Fehler in ImapFlow lieferte nach
abgelehntem Setzen von `\Deleted` und erfolgreichem UID EXPUNGE trotzdem `true`.
Der gemeinsame Loeschhelfer seit Version `1.1.0` bestaetigt deshalb die einzelnen
Schritte und die Entfernung fuer den begrenzten UID-Chunk. Historische Evidenz
und Grenzen stehen in [KNOWN_ISSUES.md](KNOWN_ISSUES.md). Die Startpruefung prueft
keine DELETE-Berechtigungen; ihre fruehere Abnahme belegt diesen spaeteren Fix nicht.

### 8.2 Fehler bei `imap-email in`

- Operative Fetch-Fehler gehen auf Output 2.
- Parse-Fehler gehen auf Output 2 und enthalten nach Moeglichkeit den
  ACK-Token.
- Mailinhalt ist nicht vertrauenswuerdig. Das Parsen laeuft deshalb in einem
  eigenen Worker-Thread (`lib/mail-parser-host.js`, `lib/mail-parse-worker.js`,
  `lib/mail-parse.js`) und nie im Node-RED-Thread. Der Worker wird bei Bedarf
  gestartet, innerhalb eines Abrufs und zwischen Abrufen wiederverwendet und
  nach 30 Sekunden ohne Arbeit oder beim Schliessen des Nodes beendet.
- `Parse time ms` begrenzt die Parse-Dauer je Mail. Die Frist beginnt erst,
  wenn der Download beendet ist und der Worker sich bereit gemeldet hat, je
  nachdem, was spaeter eintritt: Die Uebertragungszeit haengt vom Netzwerk ab,
  die Startzeit des Workers vom Rechner, beides nicht von der Mail.
  `Parse memory MB` begrenzt den Heap des Workers. Bei Ueberschreitung wird der
  Worker beendet; die Mail geht mit `msg.error.code`
  `IMAP_EMAIL_PARSE_TIMEOUT` bzw. `IMAP_EMAIL_PARSE_MEMORY` und ACK-Token auf
  Output 2, der Abruf laeuft mit der naechsten Mail weiter.
- Der Start des Workers hat eine eigene feste Grenze von 30 Sekunden ab dem
  Erzeugen des Threads, auch waehrend der Download noch laeuft. Ohne sie bliebe
  ein Parse-Vorgang offen, wenn der Worker sich nie meldet. Ein Worker, der
  nicht rechtzeitig startet oder unerwartet endet, meldet
  `IMAP_EMAIL_PARSE_FAILED`; der Code `IMAP_EMAIL_PARSE_TIMEOUT` bleibt Mails
  vorbehalten, deren Parsen selbst zu lange dauert.
- Die Heap-Grenze erfasst geparsten Text und HTML. Anhangsbytes liegen
  ausserhalb des Heaps und sind durch `Max bytes` begrenzt.
- Es gibt keinen Rueckfall auf Parsen im Node-RED-Thread, auch nicht, wenn kein
  Worker gestartet werden kann.
- Der Node loescht keine normal verarbeiteten Nachrichten.
- Bei optionaler Fensterbereinigung sind bereits gesetzte Flags oder
  Teilloeschungen bei einem spaeteren Fehler moeglich. Partielle oder
  Verbindungsfehler brechen den Abruf ab, ohne unbestaetigte Entfernung als
  erfolgreich zu verbuchen oder Seiteneffekte zurueckzurollen.

### 8.3 Fehler bei `imap-email ack`

Fehlerfaelle:

- Fehlender oder ungueltiger ACK-Token.
- ACK-Token passt nicht zur konfigurierten Account-Node oder zum ACK-Scope.
- ACK-Token ist nicht signiert, manipuliert, bereits geclaimed oder nicht mehr
  die aktuelle Inflight-Generation.
- Fehlende Zielmailbox bei `move` oder `copy`.
- Ungueltiges Message-Action-Objekt.
- UIDVALIDITY mismatch.
- Fehlende `UIDPLUS`-Capability bei `delete`.
- Fehlende native `MOVE`-Capability bei `move`.
- IMAP-Fehler bei Flag-Aenderung, Move, Copy oder Delete.
- Rest-UIDs oder ungueltiger Verbindungs-/Mailbox-Zustand bei DELETE-Bestaetigung.
- `false` oder `undefined` als Rueckgabe einer ACK-IMAP-Aktion.

Bei Fehlern:

- Output 2.
- `msg.imapAck.ok = false`.
- Inflight bleibt fuer die betroffenen Mails erhalten. `imap-email in` kann sie
  nach Ablauf von `retryAfterMs` erneut ausgeben, sofern sie noch vorhanden ist
  und die Auswahlfilter erfuellt. Ein partieller DELETE-Fehler kann geloeschte
  oder weiterhin mit `\Deleted` markierte Nachrichten hinterlassen.
- Folgefehler nach bestaetigtem DELETE-STORE setzen `msg.imapAck.partial = true`
  und stoppen Folgechunks derselben Gruppe; kein Rollback.
- Stats enthalten Fehlerzaehler, Chunk-Informationen und Fehlermeldung.

## 9. Skalierbarkeitsregeln fuer grosse Postfaecher

`imap-email in`:

- Kein unbounded Mailbox-Scan.
- Kein mailboxweites IMAP `SEARCH`.
- In der initialen `cursor-window` Phase duerfen pro Trigger mehrere bounded
  Cursor-Fenster nacheinander gelesen werden. Diese Phase wird durch
  `scanTimeLimitMs` begrenzt; `scanTimeLimitMs=0` liest genau ein
  Cursor-Fenster.
- Bei Kandidatenueberlauf haelt die adaptive Strategie den Cursor auf dem
  jeweiligen Fensteranfang, statt nicht ausgegebene Kandidaten zu
  ueberspringen.
- In der Betriebsphase `new-uid-priority` werden pro Trigger hoechstens ein
  logisches New-UID-Fenster und ein Bestandsfenster gelesen. Das logische
  New-UID-Fenster kann aus mehreren UID-Fetch-Kommandos bestehen, die jeweils
  durch `maxUidPerCommand` begrenzt sind.
- `frontWindowSize` bleibt die harte Obergrenze fuer ein einzelnes gelesenes
  Fenster. In der `cursor-window` Phase wird die volle Groesse genutzt; in
  `new-uid-priority` wird sie auf New-UID- und Bestandsfenster aufgeteilt.
- `frontWindowRead` und `windowsRead` zaehlen die tatsaechlich gelesenen
  Fetch-Fenster. `uidWindowStart`, `uidWindowEnd` und `uidWindowNext`
  aggregieren bei gechunkten New-UID-Fetches den tatsaechlich gelesenen
  UID-Bereich.
- Der interne Scan-Cursor wrappt am Mailbox-Ende auf `1` und wird bei
  UIDVALIDITY-Wechsel zurueckgesetzt.
- Transiente Fehler im Full-Fetch nach dem Front-Window duerfen Cursor nicht
  ueber die betroffenen Kandidaten hinausschieben.
- `maxUidPerCommand` begrenzt UID-Mengen pro IMAP-Kommando.
- `batchSize` begrenzt die Ausgabe.
- `maxInflight` begrenzt die Anzahl aktiver nicht abgeschlossener Nachrichten.
- Selektive Filter koennen dazu fuehren, dass weniger Nachrichten als
  `batchSize` ausgegeben werden.

`imap-email ack`:

- `batchSize` begrenzt eingehende ACK-Items bis zum Flush.
- `maxBatchesPerFlush` begrenzt Arbeit pro Flush.
- `maxUidPerCommand` begrenzt UID-Mengen pro IMAP-Kommando.
- Gruppierung nach Action-Plan verhindert gemischte Aktionen in einem
  unklaren IMAP-Kommando.
- Chunk-Erfolge und Chunk-Fehler werden getrennt behandelt. Innerhalb eines
  fehlgeschlagenen Chunks wird nicht weiter auf einzelne UIDs heruntergebrochen.

Empfohlene Defaults:

```text
imap-email in:
  batchSize:        50
  frontWindowSize:  500
  maxInflight:      500
  retryAfterMs:     1800000
  scanTimeLimitMs:  10000
  maxUidPerCommand: 500

imap-email ack:
  batchSize:        100
  flushMs:          500
  maxUidPerCommand: 500
  maxBatchesPerFlush: 20
```

## 10. Testplan

### 10.1 `imap-email in`

- Defaults setzen `deletedSelection=exclude` und die uebrigen Flag-Filter auf
  `ignore`.
- `deleted`, `seen`, `answered`, `flagged` jeweils mit `ignore`, `require`,
  `exclude`.
- Kombination mehrerer Flag-Filter.
- Filterung erfolgt nach Cursor-Fetch und vor Full-Fetch.
- Full-Fetch prueft Flags erneut.
- Die `cursor-window` Phase aktualisiert den Status nach jedem gelesenen
  Fenster und respektiert `scanTimeLimitMs`.
- `scanTimeLimitMs=0` liest genau ein Cursor-Fenster.
- In der `cursor-window` Phase haelt ein Kandidatenueberlauf den Cursor auf
  dem Fensteranfang.
- Das Erreichen des Mailbox-Endes ohne Kandidatenueberlauf initialisiert
  `newUidCursor`.
- Eine leere Mailbox mit gueltigem `UIDNEXT` initialisiert `newUidCursor`
  sofort.
- Interner Expunge waehrend der `cursor-window` Phase verwirft eine im selben
  Lauf gesetzte `newUidCursor`-Initialisierung.
- In `new-uid-priority` werden neue UIDs vor dem Bestandsfenster ausgegeben.
- In `new-uid-priority` teilt der laufende Betrieb `frontWindowSize` auf New-
  UID- und Bestandsfenster auf.
- New-UID-Fetches werden durch `maxUidPerCommand` gechunkt, ohne UIDs am
  Chunk-Ende oder bei transienten Full-Fetch-Fehlern zu ueberspringen.
- Der interne Cursor wrappt am Mailbox-Ende.
- Der interne Cursor resetet bei UIDVALIDITY-Wechsel.
- Mock-Client stellt sicher, dass die Nachrichtenselektion kein `SEARCH`
  verwendet. Nur die Loeschbestaetigung darf ein auf den aktuellen UID-Chunk
  begrenztes SEARCH ausfuehren; kein ALL und keine Wildcards.
- Stats enthalten `phase`, `windowPhasesRead`, `selection`, `filteredByFlags`
  und Cursor-Felder.
- HTML defaults, labels und help text sind konsistent.

### 10.2 `imap-email ack`

- Default-Modus `delete` schliesst Mails mit der Delete-Aktion ab, wenn der
  Server `UIDPLUS` unterstuetzt.
- `delete` ohne `UIDPLUS` ruft `messageDelete` nicht auf, geht auf Output 2 und
  behaelt Inflight.
- DELETE-STORE wird explizit bestaetigt; initiales NO verhindert EXPUNGE und
  wird nicht als partiell markiert. EXPUNGE-Fehler oder verbliebene UIDs nach
  bestaetigtem STORE ergeben einen partiellen Fehler mit erhaltenem Inflight.
- Bestaetigungs-SEARCH bleibt auf denselben UID-Chunk begrenzt. NO, BAD und
  Throttling gelten als Fehler. Verbindungsverlust, Mailbox-Wechsel und
  UIDVALIDITY-Wechsel verhindern auch bei leerem Suchergebnis Erfolg.
- Partielle DELETE-Fehler stoppen Folgechunks derselben Gruppe. Serverseitige
  Flags und Teilloeschungen werden nicht zurueckgerollt. Input-Fensterbereinigung
  verwendet dieselben Pruefungen und bricht bei partiellen/Verbindungsfehlern ab.
- `move` ruft Zielordner-Erstellung, optionale Flag-Aenderungen und
  `messageMove` in dieser Reihenfolge.
- `move` ohne native `MOVE`-Capability ruft `messageMove` nicht auf, geht auf
  Output 2 und behaelt Inflight.
- `copy` ruft Zielordner-Erstellung, `messageCopy` und optionale
  Flag-Aenderungen auf der Quellmail in dieser Reihenfolge.
- `copy`-Fehler rufen keine Quell-Flag-Aenderungen auf; Quell-Flag-Fehler nach
  erfolgreichem `messageCopy` werden als partiell markiert.
- `flag` ruft `messageFlagsAdd` und `messageFlagsRemove`.
- `delete` kann nicht mit Flag-Aenderungen kombiniert werden.
- `copy` verlangt eine Zielmailbox und kann mit Flag-Aenderungen kombiniert
  werden.
- Ungueltige Kombinationen werden abgelehnt.
- `set by msg.imap.ackAction` liest Aktion und Flags aus der festen
  Message-Property.
- `set by msg.imap.ackAction` akzeptiert `copy`.
- Ungueltiges Message-Action-Objekt geht auf Output 2.
- Ungueltige Flag-Aktionswerte werden nicht still zu `ignore` normalisiert.
- Freie IMAP-Flags und Custom Keywords koennen gesetzt oder geloescht werden.
- ACK-Token mit falschem Account-/ACK-Scope gehen auf Output 2 und starten
  keine IMAP-Aktion.
- Fehlende ACK-Token-Scope-Felder und nicht unterstuetzte Aliasse wie `inflightKey` werden
  abgelehnt.
- UIDVALIDITY mismatch geht auf Output 2.
- IMAP-Fehler bei Flags, Move, Copy oder Delete entfernt Inflight nicht.
- Rueckgaben `false` oder `undefined` von Flags, Move, Copy oder Delete werden
  als Fehler behandelt.
- Partielle Delete-/Move-/Copy-/Flag-Seiteneffekte werden in `msg.imapAck.partial` und
  Stats sichtbar.
- Grosse UID-Mengen werden gechunkt.
- Erfolgreiche Chunks entfernen Inflight und gehen auf Output 1.
- Fehlgeschlagene Chunks behalten Inflight und gehen auf Output 2.
- Mehrere unterschiedlich konfigurierte `imap-email ack` Nodes koennen gleiche
  Tokenformen verarbeiten.
- Stats enthalten Action-Plan, Chunk-Details, Erfolgszaehler, Fehlerzaehler
  und Timings.

### 10.3 Dokumentation und Packaging

- README beschreibt neue Selection-Optionen.
- README beschreibt Ack-Modi und Message-Action-Objekt.
- Node-RED Help-Texte beschreiben UI, Outputs und Warnungen.
- Beispiel-Flows enthalten keine Credentials.
- `npm test` und `npm run pack:check` muessen erfolgreich sein.

## 11. Entschiedene Folgefragen

- Der Scan-Cursor ist volatil. Nach einem Node-RED-Neustart beginnt der
  Cursor wieder bei Sequenz `1`.
- `msg.imap.flags` wird als vollstaendiges Array der IMAP-Flags ausgegeben.
  Zusaetzlich wird `msg.imap.flagState` als Convenience-Objekt mit `deleted`,
  `seen`, `answered` und `flagged` vorgesehen.
- `set by msg.imap.ackAction` liest fest `msg.imap.ackAction`. Der
  Property-Pfad wird nicht konfigurierbar gemacht.
- `Expunge window` und `Expunge limit` werden in der UI nur angezeigt, wenn
  `Deleted = Only without flag` gesetzt ist. Runtime-seitig ist Expunge auf
  `deletedSelection=exclude` beschraenkt.
- Es gibt keine externe JSON-Schema-Validierung fuer dynamische
  Message-Actions. `msg.imap.ackAction` wird durch den internen Normalizer
  validiert.
