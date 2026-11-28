# ADR-0025: Konten, Sync und Push (Stufe 2)

- **Status:** Entwurf, zur Bestätigung durch Alban (23.11.2026)
- **Art:** Entscheidungsvorlage für E-24. Sie legt drei Wege vor und empfiehlt einen. Heute ändert sie nichts.
- **Datum:** 2026-11-23
- **Entscheid von:** Claude, nach Albans Auftrag (Abschnitt 0: «Server, Konten, Sync oder Push bauen» NEIN, «nur ADR-Entwurf, Entscheidungsvorlage und Nahtstellen»; Stufe 2 mit AP-20 bis AP-24) und seinem Entscheid vom 23.11.2026 (W13, Punkt 3: mehrere Geräte über einen Server bleiben Stufe 2). Die Kürzel W, E, AP und K stehen im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md), die Kürzel TD in [`../schulden.md`](../schulden.md).
- **Würde ändern:** [ADR-0006](0006-data-stays-on-the-device.md) (Punkt 1: «Kein Server, kein Konto»), die harte Regel «Nichts verlässt das Gerät» in CLAUDE.md und `connect-src` in `apps/web/public/_headers`. Das geschieht erst mit einem neuen ADR nach Albans Entscheid.
- **Betrifft:** [ADR-0003](0003-three-layers-local-first.md) (sync-fähig ab Tag 1, ein Betrieb ist eine Küche), [ADR-0007](0007-stock-ledger.md) (Chargen), [ADR-0011](0011-no-partner-integrations.md) (mehrere Geräte), [ADR-0017](0017-sicherung-format-und-verschluesselung.md) (Sicherung und Schlüssel), [ADR-0020](0020-suite-der-firma.md) (Konten mit Passkeys, Domain), [ADR-0023](0023-team-arbeitszeit-und-zeit-ledger.md) (Zeit-Ledger), [ADR-0024](0024-erinnerungen-ohne-server.md) (Push bleibt Stufe 2), [ADR-0027](0027-kuechenmonitor-und-bons-auf-einem-geraet.md) (Bon-Ledger), [ADR-0028](0028-kopplung-von-geraeten-im-wlan-des-betriebs.md) (Kopplung im WLAN), [ADR-0029](0029-kasse-und-belege.md) (Kassenbuch mit Prüfkette), [ADR-0030](0030-daten-der-mitarbeitenden.md) (Daten der Mitarbeitenden)
- **Abgrenzung:** Der Vermittler aus [ADR-0033](0033-vermittler-fuer-die-kopplung.md) (Albans JA vom 24.11.2026, W15) ist nicht der Server dieser Vorlage. Er reicht nur den verschlüsselten Handschlag der Kopplung weiter, damit gekoppelte Geräte ohne erneutes Scannen neu verbinden, trägt keine Betriebsdaten und ändert an E-24 nichts.
- **Löst:** K-30, K-31, K-32 und den Teil von K-42, der Stufe 2 betrifft
- **Gebaut in:** nicht vor Albans Entscheid E-24. Danach AP-20 (Konten und Sync), AP-21 (Web Push), AP-22 (Zugang für Mitarbeitende) und AP-24 (mehrere Standorte). Die Nahtstellen (Punkt 8) gelten ab heute für jedes Arbeitspaket.

## Kontext

Heute hält ein Gerät die Daten eines Betriebs (ADR-0006, Konsequenzen; ADR-0015). Mehrere Geräte tauschen nur Dateien aus: die Sicherung (ADR-0017), ab AP-3 Zeitbuchungen per Datei (E-14, ADR-0023) und die Kalenderdatei (ADR-0024). Ab AP-19 kommt die Kopplung im WLAN des Betriebs dazu, nur für Gästebestellungen (ADR-0028); das ist Albans einzige Ausnahme von ADR-0006 (W13).

Seit dem 24.11.2026 verbinden sich gekoppelte Geräte ohne erneutes Scannen neu, über den Vermittler aus [ADR-0033](0033-vermittler-fuer-die-kopplung.md) (W15). Er reicht nur den verschlüsselten Handschlag weiter und trägt keine Betriebsdaten; Daten über Netze bleiben Sache dieser Vorlage und von E-24.

Ohne Server geht nicht:

- das Handy der Fahrer:innen unterwegs mit den Bons der Tour (AP-22);
- der eigene Plan, Verfügbarkeiten, ein Tausch und die eigenen Stunden am Handy der Mitarbeitenden (AP-22);
- die Zahlen des Betriebs am Abend zu Hause;
- Mitteilungen wie «Messung fällig», «Schicht morgen», «Bestellung bis 14 Uhr», «Bon über Zeit» (AP-21). Web Push gibt es für Web-Apps auf dem Home-Bildschirm seit iOS und iPadOS 16.4, nach einem Tipp für die Erlaubnis, und immer mit einem Server, der sendet, über den Push-Dienst des Geräteherstellers (WebKit-Blog «Web Push for Web Apps on iOS and iPadOS», 16.2.2023);
- mehrere Standorte mit gemeinsamer Übersicht (AP-24), etwa Filialen einer Bäckerei oder einer Kaffeebar (W10, W11);
- ein neues Gerät nach einem Verlust, ohne auf die letzte Sicherung zurückzufallen.

Randen ist darauf vorbereitet (ADR-0003, Punkt 3): Jede Zeile trägt eine UUIDv7, `businessId`, `createdAt`, `updatedAt` und `deletedAt` (`syncFields`, `packages/core/src/model/primitives.ts:102-113`; `browserIds`, `apps/web/src/data/adapters.ts:16-21`). Jeder Befehl hat eine `commandId`, die ein Wiederholen harmlos macht (`packages/core/src/contract/operation.ts:40`; Protokoll in `packages/core/src/ports/storage.ts:84-93`). Jedes Ereignis trägt `actor` und `at` (`packages/core/src/contract/events.ts:10-18`). Offen sind TD-02 (Seiten erneuern sich über Dexie, nicht über Ereignisse), TD-03 (Fotos als Data-URL in den Zeilen) und TD-06 (keine Regel für Konflikte, keine Hybrid Logical Clock).

Widersprüche aus dem Abgleich:

- **K-30:** Der Auftrag sagt, die Ledger nähmen nur Buchungen dazu, darum gebe es kaum Konflikte. Für Bewegungen stimmt das. Eine Charge (`StockLot`, `packages/core/src/model/stock.ts:27-31`) hält aber ihre Menge und ändert sie bei jedem Abgang (ADR-0007, Punkt 1 und 2). Zwei Geräte, die dieselbe Charge verbrauchen, ändern dieselbe Zeile. Eine Inventur setzt absolute Werte (`ledger.adjust` mit `counted`, `packages/core/src/modules/stock/use-cases.ts:821`; F-03).
- **K-31:** AP-24 will gemeinsame Rezepte und Personal über Standorte. ADR-0003, Punkt 4: «Ein Betrieb ist eine Küche … Alles gehört zu genau einem Betrieb.»
- **K-32:** AP-21 bis AP-25 und AP-30 bis AP-32 brauchen Server, Geld, KI oder Anbindungen; Abschnitt 0 sagt dazu NEIN.
- **K-42:** Stempeln am eigenen Handy mit Standort. `Permissions-Policy` sperrt den Standort (`geolocation=()`, `_headers`, Zeile 9), der Test der Nebenwirkungen kennt ihn, und regeln.md (Zeile 79) schliesst die Überwachung einzelner Personen aus.

**Datenschutz:** Solange nichts das Gerät verlässt, bearbeitet der Hersteller von Randen keine Daten der Betriebe und ist weder Verantwortlicher noch Auftragsbearbeiter (DSG Art. 5 Bst. j und k). Verantwortlich für die Daten der Mitarbeitenden und der Gäste ist der Betrieb. Mit einem Server wird dessen Betreiber Auftragsbearbeiter (DSG Art. 9), auch mit Ende-zu-Ende-Verschlüsselung; diese senkt das Risiko, ändert aber die Rolle nicht. Liegen Daten im Ausland, muss der Betrieb den Staat nennen (DSG Art. 19 Abs. 4). Die Quellen dazu kommen vor AP-20 in [`../fakten.md`](../fakten.md), Abschnitt «Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk» (Datenschutz).

## Entscheid (Vorlage)

### 1. Was in jedem Weg gilt

- **Ein Server, der die Daten lesen kann, ist ausgeschlossen.** Kein Weg schickt Namen, Rezepte, Preise, Beträge, Stunden oder Gästedaten lesbar an einen Server.
- **Local-first bleibt.** Jedes Gerät arbeitet ohne Netz weiter und liefert später nach. Ein Betrieb mit einem Gerät braucht nie ein Konto.
- **Nichts geschieht ohne den Betrieb:** Sync und Push schaltet die Inhaberin oder der Inhaber ein, und die App sagt vorher, was wohin geht (ADR-0006, Punkt 4).
- **Keine Analytics, keine fremden Skripte.** `connect-src` bekommt höchstens eine neue Adresse, die des Relais.
- **Daten nur des Geräts** reisen nie: wer gerade am Gerät arbeitet (Tabelle `meta`), PINs (ADR-0030), Gerätemodus und Ansicht (`randen:device-mode`, `randen:extras`) und das Befehlsprotokoll.

### 2. Die drei Wege

**(a) Ohne Server bleiben**

- Mehrere Geräte nur über die Kopplung im WLAN des Betriebs (ADR-0028, nur Gästebestellungen) und über Dateien (Sicherung, Zeitbuchungen nach E-14, Kalenderdatei).
- Was den Betrieb verlässt: nichts. Kosten: keine.
- Grenzen: kein Handy der Fahrer:innen unterwegs, kein eigenes Handy der Mitarbeitenden, keine Mitteilungen, keine Standorte mit gemeinsamer Übersicht. Geht das Gerät verloren, gilt die letzte Sicherung.

**(b) Relais mit Ende-zu-Ende-Verschlüsselung in der Schweiz**

- **Konten mit Passkeys** für Personen, die ein eigenes Gerät nutzen (Inhaber:in, Mitarbeitende, Fahrer:innen). Ein Passkey gilt für eine Adresse; darum braucht dieser Weg die Domain der Firma (ADR-0020, Punkt 3 und Entscheid 6).
- **Geräte des Betriebs** (das iPad am Pass, die Stempeluhr) gehören keiner Person. Sie bekommen beim Koppeln einen eigenen Schlüssel des Geräts statt eines Passkeys.
- **Schlüssel beim Betrieb:** Das erste Gerät erzeugt einen Schlüssel des Betriebs (AES-GCM mit 256 Bit, wie die Sicherung in ADR-0017). Weitere Geräte bekommen ihn per QR-Code von einem Gerät, das ihn hat, mit Prüfung des Fingerabdrucks wie bei der Kopplung (ADR-0028). Der Server sieht den Schlüssel nie. Das Konto meldet nur am Relais an; es entschlüsselt nichts.
- **Was der Server sieht:** Chiffretext, Grössen, Zeitpunkte, IP-Adressen, eine Kennung des Betriebs und der Geräte ohne Namen, Anmeldungen für Push. Nicht: Inhalte.
- **Web Push über das Relais:** Den Text einer Mitteilung verschlüsselt ein Gerät des Betriebs für das Zielgerät; der Push-Dienst des Geräteherstellers sieht nur Chiffretext und Zeitpunkt. Wiederkehrendes («Schicht morgen», «Bestellung bis 14 Uhr») legt ein Gerät des Betriebs verschlüsselt mit der Sendezeit beim Relais ab; das Relais weiss nur, wann es senden soll. «Bon über Zeit» sendet das Gerät am Pass selbst, wenn es online ist.
- **Ort:** Hosting in der Schweiz, mit einem Vertrag über die Auftragsbearbeitung mit jedem Betrieb.
- **Kosten:** monatlich für Hosting, dazu die Domain. Beträge stehen nur in `rettich-intern`.
- **Verlust aller Geräte:** Ohne Schlüssel bleibt der Chiffretext unlesbar. Darum gibt es beim Einschalten einen Wiederherstellungscode auf Papier, den der Betrieb aufbewahrt.

**(c) Dasselbe Relais im Gratis-Plan eines grossen Anbieters**

- Technik wie (b): Ende-zu-Ende verschlüsselt, Passkeys, Push.
- Kosten: keine, solange der Gratis-Plan so bleibt. Ändert der Anbieter seine Grenzen, kostet der Weg Geld oder endet.
- Ort: ohne Zusage, wo die Daten liegen. Jeder Betrieb muss seine Mitarbeitenden und Gäste über den Staat informieren (DSG Art. 19 Abs. 4); Randen müsste das in seinen Texten und im Datenblatt für Mitarbeitende (ADR-0030) sagen.
- Abhängig von einem Anbieter, den Randen nicht wählen kann, wenn er seine Bedingungen ändert.

| Weg | Was den Betrieb verlässt | Kosten | Ort der Daten | Entscheid von Alban |
| --- | --- | --- | --- | --- |
| (a) ohne Server | nichts | keine | auf den Geräten | keiner |
| (b) Relais in der Schweiz | Chiffretext und Metadaten | monatlich, dazu Domain | Schweiz | Server JA, Geld JA, ADR-0006 ändern |
| (c) Relais im Gratis-Plan | Chiffretext und Metadaten | keine, solange der Plan bleibt | ohne Zusage | Server JA, ADR-0006 ändern, Information nach DSG Art. 19 Abs. 4 |

### 3. Empfehlung

**(a), bis der Pilot und der Versuch AP-19 zeigen, dass mehr nötig ist; dann (b).**

- Die ersten Kunden (Imbiss, Dönerstand, Pizza-Lieferdienst, Kaffeebar) arbeiten an einem Ort. Ein Gerät und die Kopplung im WLAN decken Theke und Ofen ab.
- (b) braucht Hosting und eine Domain, also Geld (Abschnitt 0: NEIN), und ein neues ADR anstelle von ADR-0006, Punkt 1.
- (c) ist nicht empfohlen: Betriebsdaten mit Lohn, Stunden und Gästedaten an einem Ort ohne Zusage, die Pflicht zur Information in jeder Küche und die Abhängigkeit von den Bedingungen eines Gratis-Plans wiegen schwerer als die gesparten Kosten.
- **Zeichen, dass mehr nötig ist** (im Pilot beobachtet, nie gemessen über das Netz): Die Kopplung reisst in der Stosszeit ab; Fahrer:innen brauchen die Bons unterwegs; Inhaber:innen fragen nach den Zahlen zu Hause; Mitarbeitende wollen ihren Plan am Handy; ein Betrieb hat einen zweiten Standort.

### 4. Konflikte beim Abgleich (für (b) und (c))

- **Was nur angefügt wird,** gleicht sich ohne Konflikt ab: Lagerbewegungen, Zeitbuchungen, Schritte der Bons, Zeilen des Kassenbuchs. Zusammenführen heisst vereinigen nach Kennung; die `commandId` macht ein Wiederholen harmlos.
- **Chargen** (K-30): Die Menge einer Charge reist nicht als Wert. Nach dem Abgleich rechnet jedes Gerät seine Chargen aus den Bewegungen neu; die Invariante von ADR-0007 (Punkt 3) macht das möglich. Fällt eine Charge unter null, weil zwei Geräte sie zugleich verbraucht haben, zeigt das Ledger die Fehlmenge wie bei einem Abgang ohne Bestand (ADR-0007, Punkt 6) und schlägt eine Korrektur vor; die Person entscheidet.
- **Inventur als Differenz** (K-30, F-03): Eine Zählung bucht «gezählt minus erwartet zum Zeitpunkt der Zählung». Ein Verbrauch auf einem anderen Gerät zur selben Zeit bleibt erhalten. Die Inventur braucht das schon ohne Sync (F-03); spätestens AP-20 stellt sie um.
- **Zeit-Ledger** (ADR-0023): ohne gespeicherten Zustand, nur Buchungen, darum konfliktarm. Zwei «Kommen» derselben Person auf zwei Geräten erscheinen als Hinweis der Plausibilität, nie still zusammengelegt.
- **Bon-Ledger** (ADR-0027): Der Zustand wird aus den Schritten berechnet; ein Schritt, der nicht passt, bleibt im Verlauf. Die Verkäufe aus Bons rechnet das Gerät aus den Schritten neu. Abholnummern vergibt wie bei der Kopplung ein Gerät (ADR-0028); erfassen mehrere Geräte, hat jedes einen eigenen Nummernkreis.
- **Kassenbuch mit Prüfkette** (ADR-0029): Eine Kette setzt einen Schreiber voraus. Jede Kasse führt ihre Kette auf einem Gerät; ein zweites Gerät führt eine eigene Kette.
- **Stammdaten** (Artikel, Rezepte, Lieferanten, Betrieb, Personen): das zuletzt geschriebene Feld gewinnt, geordnet mit einer Hybrid Logical Clock (TD-06, wie in Rettich geplant). Ein gesetztes `deletedAt` gewinnt gegen eine spätere Änderung auf einem anderen Gerät; die Person sieht im Verlauf, was dort geändert wurde.
- **Fotos** reisen als eigene, verschlüsselte Dateien, nicht in den Zeilen (TD-03).

### 5. Organisation über Betrieben (K-31)

- ADR-0003, Punkt 4, bleibt: Ein Betrieb ist eine Küche, jede Zeile gehört zu genau einem Betrieb, kein Verweis führt über einen Betrieb hinaus.
- Eine **Organisation** fasst Betriebe zusammen (AP-24). Sie liest die Zahlen ihrer Betriebe mit deren Schlüsseln und schreibt nie in sie hinein.
- **Gemeinsame Rezepte und Artikel** sind Kopien mit Herkunft (Betrieb und Kennung der Vorlage), keine Verweise. Ändert sich die Vorlage, bietet Randen der Kopie die Änderung an und übernimmt sie nie still.
- **Personal zwischen Standorten:** je Betrieb eine Person, verbunden über die Organisation. Stunden bleiben im Betrieb, in dem sie geleistet wurden.

### 6. Zugang für Mitarbeitende (AP-22, K-42)

- Jede Person meldet sich mit ihrem Passkey an und sieht nur ihren Plan, ihre Verfügbarkeiten, Tauschanfragen, ihre Stunden, Saldi und ihren Lohn (ADR-0030). Was eine Rolle sieht, regelt ADR-0022.
- **Stempeln am eigenen Handy** ist eine Option des Betriebs und braucht die Einwilligung der Person. Der Standort wird nur auf dem Handy geprüft und nur als «am Betrieb ja oder nein» an die Buchung gehängt. Koordinaten, Verlauf oder Wege werden nie gespeichert und nie gesendet. Stempeln am Gerät im Betrieb bleibt immer möglich.
- `geolocation=()` in `_headers` und die Zeile in `nebenwirkungen.md` ändern sich erst mit diesem Schritt.
- **Fahrer:innen** sehen die Bons ihrer Tour; Adressen bleiben nur bis zum Ende des Geschäftstags (ADR-0027).

### 7. Rolle des Betreibers

- Heute ist der Hersteller weder Verantwortlicher noch Auftragsbearbeiter, weil er keine Daten bekommt.
- Mit (b) oder (c) ist der Betreiber des Relais Auftragsbearbeiter jedes Betriebs (DSG Art. 9): ein Vertrag mit jedem Betrieb, eine Liste der Unterauftragnehmer (das Hosting), der Ort der Daten, eine Frist, in der ein gelöschter Betrieb auch vom Relais verschwindet.
- Metadaten dienen nur dem Abgleich und dem Senden. Keine Auswertung, keine Weitergabe.
- Das Datenblatt für Mitarbeitende (ADR-0030) nennt das Relais, sobald es eingeschaltet ist.

### 8. Nahtstellen von heute

Was jedes Arbeitspaket in Stufe 1 einhält, damit Stufe 2 ohne Umbau möglich bleibt:

- **Jede neue Tabelle** hat `syncFields` mit UUIDv7 vom Gerät. Weich gelöscht wird mit `deletedAt`, ausser bei Zeitbuchungen (nie gelöscht, ADR-0023) und den Feldern der Gästedaten (hart entfernt, ADR-0027).
- **Jeder Befehl** hat eine `commandId` und schreibt mindestens ein Ereignis mit `actor` und `at`; Ergebnis und Ereignis tragen nur Kennungen und kleine Fakten, nie ganze Zeilen oder Personendaten.
- **Ledger statt Zustand:** Wo sich etwas über die Zeit ändert (Lager, Zeit, Bons, Kasse), wird angefügt. Was als Summe oder Zustand gespeichert ist (Charge, Verkauf aus Bons), lässt sich aus den Buchungen neu rechnen.
- **Kein Verweis über einen Betrieb hinaus.**
- **Daten nur des Geräts** liegen getrennt von den Betriebsdaten und nicht in der Sicherung (Punkt 1).
- **Ports:** Ein Server ist ein weiterer Adapter des Speichers (ADR-0003, Punkt 1); die Seiten bleiben, wie sie sind (ADR-0005).

## Folgen

- **Heute:** nichts. ADR-0006 und das NEIN aus Abschnitt 0 gelten. Die Nahtstellen aus Punkt 8 werden in jedem Arbeitspaket geprüft.
- **Mit (a):** Stufe 2 bleibt im Masterplan offen; AP-19 und der Pilot liefern die Zeichen aus Punkt 3.
- **Mit (b) oder (c):** ein neues ADR ersetzt ADR-0006, Punkt 1; CLAUDE.md, die CSP und `nebenwirkungen.md` (eine Zeile `WebSocket` oder `fetch(` mit «Alban, TT.MM.JJJJ») ändern sich; TD-02, TD-03 und TD-06 werden gelöst; der Vertrag über die Auftragsbearbeitung und das Datenblatt entstehen vor dem ersten Betrieb.
- AP-23 (Speisekarte im Netz) braucht eine eigene Adresse und ist nicht Teil dieser Vorlage. AP-25 (Assistent) braucht ein JA zur KI. Stufe 3 (AP-30 bis AP-32) steht nur im Masterplan.

## Alternativen

- **Ein Server, der die Daten lesen kann,** wie bei üblichen Cloud-Programmen: ausgeschlossen.
- **Eine Box im Betrieb als lokales Relais:** verworfen. Sie braucht Geräte (Geld), ein Zertifikat mit Domain oder ein selbst signiertes Zertifikat auf jedem iPad, und Pflege in Betrieben ohne IT. Laut einer Meldung im Entwicklerforum trennt iPadOS 26 lokale Verbindungen einer Web-App auf dem Home-Bildschirm nach kurzer Zeit (nicht geprüft).
- **Verbindung über das Internet ohne Relais** (WebRTC mit öffentlichen STUN- oder TURN-Diensten): verworfen. Das sind fremde Dienste, und ADR-0028 schliesst sie aus.
- **Sicherung in einem Cloud-Ordner der Person:** bleibt Teil von (a). Die Person trägt die Datei selbst hinaus; ein Abgleich ist das nicht.
- **Anbindung an Kasse oder Plattformen:** Stufe 3 (AP-32), braucht eine Änderung von CLAUDE.md durch Alban.

## Annahmen

- Der Schlüssel des Betriebs reist per QR-Code wie bei der Kopplung; Geräte des Betriebs haben einen Schlüssel des Geräts statt eines Passkeys.
- Ein Wiederherstellungscode auf Papier schützt vor dem Verlust aller Geräte.
- Wiederkehrende Mitteilungen legt ein Gerät des Betriebs verschlüsselt mit Sendezeit beim Relais ab.
- Eine Charge unter null nach dem Abgleich korrigiert die Person, nicht das Relais.
- Jede Kasse führt ihre Prüfkette auf einem Gerät.
- Ein gesetztes `deletedAt` gewinnt gegen eine spätere Änderung.
- Eine Organisation liest nur und schreibt nie in ihre Betriebe.

## Offen

- E-24 entscheidet Alban; die Empfehlung ist (a), nach Pilot und AP-19 dann (b).
- Wer das Relais betreibt und was es kostet: nur in `rettich-intern`.
- Ob statt des Standorts ein Code am Gerät im Betrieb genügt, den das Handy beim Stempeln liest (kein Standort, nur Anwesenheit): mit AP-22 prüfen.
- Die Quellen zu DSG Art. 5, 9 und 19 in `fakten.md`, bevor AP-20 beginnt.
