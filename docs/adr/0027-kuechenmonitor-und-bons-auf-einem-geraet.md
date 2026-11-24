# ADR-0027: Küchenmonitor und Bons auf einem Gerät

- **Status:** Entwurf, zur Bestätigung durch Alban (23.11.2026)
- **Datum:** 2026-11-23
- **Entscheid von:** Claude, nach Albans Wünschen vom 23.11.2026: W1 (eine Bestellung von Gästen kommt herein, leuchtet auf, wird zubereitet und mit einem Tipp hinausgegeben, wie in der Systemgastronomie), W7 (erste Kunden: Imbiss, Dönerstand, Pizza-Lieferdienst, dazu die kleine Kaffeebar) und W13 (der Küchenmonitor ist seine wichtigste neue Funktion; Entscheid «Ein Gerät, WLAN als Versuch»). Die Kürzel W, E, AP und K stehen im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md).
- **Ergänzt:** [ADR-0011](0011-no-partner-integrations.md) (Bons werden getippt, nicht angebunden), [ADR-0006](0006-data-stays-on-the-device.md) (nichts verlässt das Gerät), [ADR-0015](0015-betriebsarten-und-funktionen.md) (ein neues Modul)
- **Betrifft:** [ADR-0004](0004-money-units-and-prices.md) (Beträge), [ADR-0007](0007-stock-ledger.md) (Zutaten über das Ledger), [ADR-0008](0008-computed-not-stored.md) (Zustand und Zeiten berechnet), [ADR-0010](0010-du-in-a-business-product.md) (Wörter), [ADR-0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) (Modul `guest_orders`, Gerätemodus `pass`), [ADR-0023](0023-team-arbeitszeit-und-zeit-ledger.md) (Arbeitstag ist nicht Geschäftstag), [ADR-0025](0025-konten-sync-und-push.md) (Stufe 2), [ADR-0026](0026-dokument-ansicht-vor-dem-drucken.md) (Tagesliste als PDF), [ADR-0028](0028-kopplung-von-geraeten-im-wlan-des-betriebs.md) (mehrere Geräte im WLAN), [ADR-0029](0029-kasse-und-belege.md) (Umsatz aus dem Tagesabschluss, Fahrerkasse)
- **Löst:** K-01, K-02, K-03, K-05 und den Teil von K-04, der ein Gerät betrifft
- **Gebaut in:** noch nicht. AP-13, gleich nach AP-0 (Fundament) und AP-1 (Funktionen 2.0); Varianten der Gerichte in AP-14, Kopplung im WLAN in AP-19.

## Kontext

Der Küchenmonitor ist Albans wichtigste neue Funktion (W13). Am Dönerstand heisst «hinausgeben»: über die Theke, Nummer aufrufen. Beim Pizza-Lieferdienst: fertig gepackt und mit der Fahrerin oder dem Fahrer hinaus (W7). Ein Küchenmonitor der Systemgastronomie hat eine Schiene mit Bons, eine Uhr je Bon, die nach Schwellen die Farbe wechselt, Ton und Aufleuchten bei neuen Bons, «fertig» mit einem Tipp, «zurückholen» für die letzten Minuten, eine Summe aller offenen Positionen und oft eine Abholanzeige für Gäste. Keine gelesene Quelle nennt Standard-Minuten für die Farbschwellen. Offline laufen solche Systeme über eine Box im lokalen Netz; eine Web-App kann das nicht.

Was es in Randen gibt:

- **Nichts für Gästebestellungen.** «Pass» kommt nur im Hinweis zur Ansicht «Erweitert» vor («Tablet am Pass», `apps/web/src/features/settings/messages.ts:148`).
- **Verkauf** (`Sale`, `packages/core/src/model/sales.ts:18-31`): Portionen je Gericht und Tag, Brutto, MWST-Satz und `bookedStock`. Das Modul Verkäufe hat noch keine Befehle (`packages/core/src/modules/sales/contract.ts:3-4`; TD-44, F-30); AP-0 baut `sales.record` und `sales.list`.
- **Speisekarte** als Auswahl: `menu.published` und `menu.guest` (`packages/core/src/modules/menu/contract.ts:156-185`) mit den berechneten Allergenen je Gericht.
- **Rahmen ohne `AppShell`:** die Gästeansicht (`guestRoutes`, `apps/web/src/features/menu/routes.tsx:19-25`).
- **Live-Abfragen:** `useQuery` über `useLiveQuery` (`apps/web/src/app/hooks.ts:9`, `:49`). Dexie meldet Änderungen auch an ein zweites Fenster desselben Browsers auf demselben Gerät.
- **Befehle und Ereignisse:** Jeder Befehl trägt eine `commandId`, die ein Wiederholen harmlos macht (`packages/core/src/contract/operation.ts:40`); jedes Ereignis trägt `actor` und `at` (`packages/core/src/contract/events.ts:10-18`).
- **MWST:** Vorschläge der Sätze in `packages/core/src/domain/vat.ts:9-18`: vor Ort der Normalsatz, mitnehmen und geliefert der reduzierte Satz, Alkohol immer der Normalsatz.

Widersprüche aus dem Abgleich:

- **K-01:** Eine Bestellung «kommt herein» aus einer Kasse, einem Terminal, dem Handy der Gäste oder von einem zweiten Gerät. Alle vier Wege verbieten CLAUDE.md (keine Anbindung an Kasse und Bestellsysteme), ADR-0011, ADR-0006 (Konsequenzen: Geräte teilen keine Daten) oder Abschnitt 0 des Auftrags.
- **K-02:** «Bestellung» ist in Randen die Bestellung beim Lieferanten (`PurchaseOrder`, [`../glossar.md`](../glossar.md), Zeile 42). ADR-0015 hält `CustomerOrder` für feste Bestellungen der Auslieferung frei.
- **K-03:** Aufleuchten widerspricht den Regeln: eine Bedeutung pro Farbe, ruhiger Start, Bewegung 150 bis 200 ms, «Bewegung reduzieren» schaltet ab ([`../regeln.md`](../regeln.md), Zeile 53, 54 und 71; [`../design.md`](../design.md), Zeile 57 und 94). WCAG 2.2 verlangt höchstens drei Blitze pro Sekunde (2.3.1) und für Blinken über fünf Sekunden einen Weg, es anzuhalten (2.2.2).
- **K-04:** Mehrere Bildschirme (Theke, Ofen, Abholung). `RTCPeerConnection` zählt im Test der Nebenwirkungen als Netz (`apps/web/src/side-effects.test.ts:28`).
- **K-05:** Bildschirm wach halten und Ton sind neue Funktionen des Geräts. Der Test der Nebenwirkungen kennt sie nicht (`side-effects.test.ts:24-58`). Wake Lock geht in Web-Apps auf dem Home-Bildschirm seit iOS und iPadOS 18.4 (WebKit-Fehler 254545); Ton braucht unter iOS zuerst einen Tipp.

Alban hat am 23.11.2026 entschieden (W13): zuerst ein Gerät, ohne weiteren Entscheid; daneben ein Versuch mit Geräten im WLAN des Betriebs (ADR-0028); mehrere Geräte über einen Server bleiben Stufe 2 (ADR-0025).

## Entscheid

### 1. Die Gästebestellung

- **Wort und Kennung:** «Gästebestellung», im Code `GuestOrder`; auf dem Bildschirm heisst sie «Bon». «Bestellung» allein bleibt die Bestellung beim Lieferanten; `CustomerOrder` bleibt der Auslieferung (K-02). Für Gäste gibt es kein `Order*` ausser `GuestOrder`.
- **Erfasst in Randen,** auf demselben Gerät, das sie anzeigt: ohne Kasse, ohne Plattform, ohne Netz. Wer eine Kasse mit eigenem Küchenmonitor hat, braucht diesen nicht; das Einrichten schlägt ihn bei «Mit einer Kasse» nicht vor.
- **Tabelle `guestOrders`** mit den Feldern jeder Zeile (`syncFields`) und: `businessDay` (Kalendertag des Geschäftstags), `pickupNumber`, `channel`, `serving`, `shortTicket` und `externalNumber` (Kurz-Bon), `promisedAt` (ISO-UTC), `note`, `allergyNote`, `lines`; bei Lieferung `delivery` mit Adresse, Telefon, Zahlart-Vermerk und `driverId`.
- **Positionen** (`lines`): `recipeId` oder eine Bezeichnung, Menge, gewählte Optionen (ab AP-14 Varianten, bis dahin Hinweis-Chips als Text), Notiz und, nur mit der Option `amounts`, ein Betrag in Rappen.

### 2. Der Zustand als Ledger

- **Tabelle `guestOrderEvents`:** Jeder Schritt ist eine Zeile mit `guestOrderId`, `kind`, `at` (ISO-UTC), `actor`, bei `out` die `driverId`, bei `recalled` der Verweis auf den Schritt, den es zurücknimmt. Nur anfügen, nie ändern, nie weich löschen.
- **Schritte:** `placed` «Neu», `started` «In Arbeit» (nur mit der Option `withStarted`), `ready` «Fertig», `out` «Unterwegs» (nur bei Lieferung), `served` «Ausgegeben», `recalled` «Zurückholen», `cancelled` «Storniert».
- **Der Zustand wird berechnet** (ADR-0008), mit einer reinen Funktion im Kern und einer festen Tabelle der erlaubten Schritte. Ein Tipp schaltet einen Bon einen Schritt weiter; «Ausgegeben» steht zusätzlich als Knopf auf jedem Bon, für den Stand, an dem eine Person macht und übergibt. Übersprungene Schritte bekommen keine Zeile.
- **`recalled`** nimmt den letzten Schritt zurück: als «Rückgängig» 5 Sekunden lang nach jedem Tipp, als «Zurückholen» für ausgegebene Bons innerhalb von `recallMinutes` (Standard 15). Die Uhr läuft weiter ab `placed`.
- **`cancelled`** gilt nur für offene Bons. Ein ausgegebener Bon wird zuerst zurückgeholt.
- **Ein Schritt, der nicht passt** (etwa später von einem zweiten Gerät), bleibt im Ledger, erscheint im Verlauf und ändert den Zustand nicht.
- **Reihenfolge:** Die Schritte eines Bons zählen in der Reihenfolge ihrer UUIDv7 auf dem Gerät, nicht nur nach `at`. Eine zurückgestellte Uhr bringt sie nicht durcheinander.
- **Befehle:** `guestOrders.place`, `guestOrders.start`, `guestOrders.ready`, `guestOrders.out`, `guestOrders.serve`, `guestOrders.recall`, `guestOrders.cancel`, je mit `commandId` und einem Ereignis `guest_order.placed` und so fort. Ergebnis und Ereignis tragen nur Kennungen, nie Adresse, Telefon oder Namen, weil das Befehlsprotokoll Ergebnisse aufbewahrt (`packages/core/src/ports/storage.ts:84-93`; Lektion L-16).
- **Abfragen:** die Schiene mit Zustand, Alter und Restzeit, «Alles offen» (`guestOrders.openTotals`), die Tagesliste und ein Bon mit Verlauf. Die übrigen Namen legt AP-13 fest.
- **Eigenschaftstest:** Für jede Folge von Befehlen ist der Zustand einer der Schritte oben, ein Bon zählt höchstens einmal als ausgegeben im Verkauf, und keine Zeit ist negativ.

### 3. Abholnummer und Geschäftstag

- **Abholnummer** (`pickupNumber`): fortlaufend je Geschäftstag ab 1, vergeben beim Erfassen. Ein Kurz-Bon zeigt statt ihrer die Nummer der Plattform (`externalNumber`).
- **Geschäftstag:** neues optionales Feld `Business.businessDayEndsAt` (`HH:MM`, Zürcher Zeit, Standard «04:00»). Ein Zeitpunkt vor dieser Uhrzeit gehört zum Kalendertag davor. Ein Lieferdienst, der um 01:00 schliesst, hat so einen Tag statt zwei.
- **Wofür er gilt:** für Bons und für die Kasse (ADR-0029), sonst für nichts. Ablaufdaten bleiben Kalendertage, «Heute» wechselt um Mitternacht (F-27, AP-0), der Arbeitstag beim Stempeln ist der Kalendertag des Beginns (ADR-0023).
- **Erlaubte Werte:** volle Stunden von 00:00 bis 06:00. Die Nacht der Zeitumstellung (02:00 bis 03:00) berührt den Standard nicht; Tests decken beide Umstellungen ab.
- Die Einstellung steht unter «Betrieb», in der Ansicht «Erweitert».

### 4. Kanal, Abgabe und Kurz-Bon

- **Kanal** (`channel`): ein Etikett aus der Liste, die der Betrieb in der Option `channels` führt (Standard «Theke»; beim Pizza-Lieferdienst «Theke», «Telefon», «Website», «Plattform 1»). Gespeichert als Text am Bon. Randen kennt keine Namen von Plattformen und bindet keine an (ADR-0011).
- **Abgabe** (`serving`): `here` «hier», `takeaway` «mitnehmen», `delivery` «Lieferung». Sie setzt den MWST-Satz jeder Position nach `vat.ts:9-18`: vor Ort der Normalsatz, mitnehmen und Lieferung der reduzierte Satz, alkoholische Getränke immer der Normalsatz. Welches Gericht als alkoholisch gilt, trägt das Rezept. Sätze und Bedingungen stehen in [`../fakten.md`](../fakten.md), Abschnitte «Mehrwertsteuer» und «Buchführung, Kasse und Mehrwertsteuer». Ob ein Bon mit Abgabe als Nachweis für den reduzierten Satz genügt, steht dort oder bleibt dort offen; Randen behauptet es nicht.
- **Kurz-Bon** (`shortTicket`, Option): für Bestellungen einer Plattform nur Nummer, Kanal und Zeit für den Kurierdienst, ohne Positionen. Der Beleg der Plattform liegt mit Positionen und Allergie-Hinweis daneben. So wird nichts doppelt abgetippt (K-01). Ein Kurz-Bon schreibt keine Portionen in den Verkauf.

### 5. Erfassen

- **Kacheln** der häufigsten Gerichte aus der veröffentlichten Speisekarte oder den Rezepten, Menge, Hinweis-Chips, Abgabe, Kanal und Notiz. Ziel: ein Bon in unter 10 Sekunden (Abnahme AP-13).
- **Hinweis-Chips** sind bis AP-14 nur Text und so beschriftet: «Hinweis, ändert die Allergene nicht». Ab AP-14 kommen sie aus den Varianten und rechnen Allergene, Tierart und Kosten je Variante.
- **Allergie-Hinweis des Gastes** (`allergyNote`): ein eigenes Feld, auf dem Bon gross, mit Symbol und dem Wort «Allergie», nicht mit Farbe allein. Die berechneten Allergene jeder Position zeigt ein Tipp auf den Bon.
- **Bestellungen auf Distanz** (Telefon, Website, Plattform): Was der Betrieb vor dem Kauf über Allergene und Herkunft angeben muss, steht in `fakten.md`, Abschnitt «Take-away, Lieferung und Stände». Der Bon ersetzt diese Angaben nicht.

### 6. Die Schiene im Gerätemodus «Pass»

- **Adresse** `/pass`, Gerätemodus `pass` (ADR-0022): Vollbild ohne `AppShell`, Verlassen mit langem Druck und ab AP-2 mit PIN. Auf dem iPad quer links Erfassen, rechts die Schiene; hochkant und auf dem iPhone ein Umschalter.
- **Spalten:** «Neu», «In Arbeit» (mit Option), «Fertig», «Unterwegs» (bei Lieferung).
- **Ein Bon zeigt:** die Nummer gross (mindestens 32 px), Kanal mit Symbol und Wort, Abgabe, Alter («seit 4 min»), versprochene Zeit und Restzeit, Positionen in 20 px mit eingerückten Optionen, den Allergie-Hinweis, die Notiz. Ziele mindestens 44 px.
- **Farben** nach design.md (Zeile 52 bis 63), jede mit Wort: «Neu» in Rotwein ruhig (`today`); ab 80 % der Zielzeit Bernstein (`soon`) mit «bald»; über der Zielzeit Zinnober (`danger`) mit «über Zeit» und Warnsymbol; «Fertig» in Grün (`ok`). Zinnober steht nur für «über Zeit».
- **Zielzeit:** Option `targetMinutes` (Standard 5, Döner 3, Pizza an der Theke 15), bei Lieferung `guest_delivery.targetMinutes` (30) oder die versprochene Zeit. Alle sind Richtwerte ohne Quelle und änderbar (ADR-0012).
- **«Alles offen»:** eine Leiste mit der Summe der offenen Positionen je Gericht und Option («7 Döner, davon 3 ohne Zwiebeln»).
- **Abholanzeige** `/pass/pickup` (Option `pickupScreen`, Standard aus): eine zweite Adresse für ein zweites Fenster desselben Browsers, etwa auf einem zweiten Bildschirm am Computer. Sie zeigt nur Nummern unter «In Arbeit» und «Fertig», keine Positionen. Dexie hält beide Fenster gleich, ohne Netz (K-04, Teil ein Gerät). Die installierte App und ein Safari-Tab teilen keinen Speicher; beide Fenster müssen also im selben Browser laufen.
- **Ausserhalb von «Pass»** erscheinen offene Bons als ruhige Zeile in «Heute», ohne Aufleuchten und ohne Ton.

### 7. Aufleuchten, Ton und Bildschirm: die Ausnahme im Gerätemodus «Pass»

Nur im Gerätemodus «Pass» gilt eine Ausnahme von regeln.md (Zeile 71) und design.md (Zeile 94):

- **Aufleuchten:** Der Rahmen eines neuen Bons leuchtet höchstens dreimal pro Sekunde auf und hört nach höchstens 5 Sekunden oder beim ersten Tipp auf. Es leuchtet nur der Rahmen, nie der ganze Bildschirm.
- **«Bewegung reduzieren»** oder Option `flash` auf `calm`: nur ein ruhiger Rahmen und das Wort «Neu», nichts leuchtet auf.
- **Nie Farbe allein:** jeder Zustand mit Wort, «über Zeit» mit Warnsymbol.
- **Ton** (Option `sound`, Standard aus, beim Pizza-Lieferdienst an): erst nach einem Tipp «Monitor starten», der den Audio-Kontext erzeugt oder weckt. Ein kurzer Ton, in der App erzeugt, ohne Datei und ohne Laden. Er klingt bei einem neuen und bei einem zurückgeholten Bon. Unterbricht iOS den Ton (Anruf, Hintergrund), zeigt die Schiene «Ton wieder einschalten».
- **Bildschirm wach** (Option `keepAwake`, Standard an): `navigator.wakeLock` nach «Monitor starten» und nach der Rückkehr in den Vordergrund beim nächsten Tipp. Wo das nicht geht, erklärt die App «Automatische Sperre» und «Geführter Zugriff».
- **Nebenwirkungen:** Der Test kennt danach die Arten `wakeLock` und `AudioContext`; beide stehen in [`../nebenwirkungen.md`](../nebenwirkungen.md) mit «nein» (nichts verlässt das Gerät) und diesem ADR. Ein Netz braucht der Küchenmonitor nicht.

### 8. Lieferung (`guest_delivery`)

- **Nur bei Abgabe Lieferung:** Adresse (Strasse und Nummer, PLZ und Ort, Stockwerk und Klingel), Telefon (verdeckt, auf Tipp), versprochene Zeit, Zahlart-Vermerk («bar, Wechselgeld auf CHF 50», «Karte», «Bezahl-App», «bezahlt»; Option `paymentNote`) und Fahrer:in (Option `assignDriver`). Bis AP-2 ist jede aktive Person des Teams wählbar; ab AP-2 stehen Personen mit der Rolle `driver` zuerst.
- **Schritte:** Neu, In Arbeit (mit Option), Fertig (gepackt), Unterwegs (mit Fahrer:in, ein Tipp teilt zu, mehrere Bons je Tour), Ausgegeben (übergeben).
- **Temperatur bei der Abfahrt** (Option `departureTemperature`, ab AP-17, das die Messart `transport` anlegt; bis dahin steht die Option nicht im Register): vor «Unterwegs» eine Stichprobe an der Transportbox in der Selbstkontrolle, Messart `transport` (AP-17), mit den Werten aus `fakten.md`, Abschnitt «Take-away, Lieferung und Stände».
- **Fahrerkasse:** Die Zahlart-Vermerke speisen die Abrechnung der Fahrer:innen in «Kasse und Belege» (ADR-0029, Option `driverCash`). Der Bon selbst bewegt kein Geld.
- Keine Route, keine Karte, kein Standort der Fahrer:innen.

### 9. Daten von Gästen

- **Nur, was die Lieferung braucht:** Adresse und Telefon, und beim Aufruf mit Namen (Option `callout` auf `name`) ein Vorname oder Kürzel. Keine Kundenkartei, keine Suche nach Telefonnummern, kein Vorschlag früherer Adressen (E-05).
- **Gelöscht am Ende des Geschäftstags:** Ein Befehl entfernt diese Felder hart aus dem Bon; der Bon selbst bleibt. Er läuft beim ersten Start nach dem Ende des Geschäftstags und beim Wechsel des Geschäftstags, wenn die App offen ist. In Ereignissen und Ergebnissen von Befehlen kommen diese Daten nie vor (Punkt 2).
- Eine Sicherung, die während des Geschäftstags entsteht, enthält die Adressen offener Lieferungen; der Bildschirm der Sicherung sagt das, wenn es zutrifft.
- Zweck und Frist gehören mit Quelle in `fakten.md`, Abschnitt «Take-away, Lieferung und Stände». Bis sie dort stehen, ist das Ende des Geschäftstags Claudes Wahl. Eine Kundenkartei mit Einwilligung bräuchte ein eigenes ADR (E-05 (b)).

### 10. Verkauf beim Ausgeben, Umsatz aus dem Tagesabschluss

- **Beim Ausgeben** (Option `bookSales`, Standard an) zählt der Befehl die Portionen jeder Position zum Verkauf (`Sale`) desselben Geschäftstags, Gerichts und derselben Abgabe. `Sale` bekommt dafür die optionalen Felder `serving` und `source` (`guest_order`); `soldOn` ist der Geschäftstag. «Zurückholen» zieht die Portionen wieder ab.
- **Brutto** ist der Preis der Karte mit Aufpreisen mal Menge. Fehlt ein Preis, sagt die App «Preis fehlt», statt eine Null als Umsatz zu zeigen (ADR-0008).
- **Jeder Franken zählt einmal** (ADR-0029): Hat ein Geschäftstag einen Tagesabschluss, gilt dessen Umsatz; die Bons liefern dann Portionen, Kanal und Abgabe. Ohne Abschluss zeigt Randen die Summe der Bons als «vorläufig».
- **Zutaten** (Option `bookStock`, Standard aus): Beim ersten Ausgeben gehen die Zutaten über das Ledger nach FEFO ab, mit `saleId` (ADR-0007), und der Verkauf trägt `bookedStock: true`. Zurückholen bucht nichts zurück, weil das Essen gemacht ist; ein zweites Ausgeben bucht nicht noch einmal.
- **Neu rechenbar:** Die Verkäufe aus Bons lassen sich jederzeit aus den Schritten neu rechnen. ADR-0025 nutzt das für den Abgleich zwischen Geräten.
- Das löst TD-09 und TD-28 zum Teil: Ein Verkauf lässt sich bis zum Bon zurückverfolgen.

### 11. Beträge auf dem Bon (E-03)

- **Option `amounts`** (Standard aus; an beim Pizza-Lieferdienst, Lieferung mit Fahrerkasse): Der Bon zeigt Beträge je Position und das Total für die Tür. Der Betrag einer Position wird beim Erfassen in Rappen festgehalten (ADR-0004), weil sich der Preis der Karte später ändern kann.
- **Nie ein Beleg für Gäste**, nie «Quittung», nie eine Zahlung. Randen ist keine Kasse: keine Kassenlade, kein Zahlungsmittel, kein Z-Bon, keine Aufstellung der MWST für Gäste.
- **Nur für die Schweiz.** Für Kassen in Deutschland und Österreich gelten eigene Regeln, nicht geprüft. Eine Ausgabe dort braucht Albans Entscheid.

### 12. Keine Zahl je Person

Keine Zeiten je Person, keine Bons je Person, keine Rangliste (regeln.md, Zeile 79; K-17). `actor` steht an jedem Schritt, damit man nachfragen kann. Wartezeiten, Spitzenstunden, Anteil über der Zielzeit und Umsatz nach Kanal und MWST-Satz zeigt Randen nur für den Betrieb und nur in der Ansicht «Erweitert».

### 13. Im Register und auf den Flächen

- **Modul** `guest_orders` «Küchenmonitor» (ADR-0022) mit `kitchen_display` (nutzt `menu_card`, `sales`, `cash_book`) und `guest_delivery` (braucht `kitchen_display`). Die Rollen gelten nach ADR-0022, Punkt 10.
- **Optionen** von `kitchen_display`: `withStarted`, `channels`, `callout` (`number`, `pager`, `name`), `targetMinutes`, `flash`, `sound`, `keepAwake`, `pickupScreen`, `recallMinutes`, `bookSales`, `bookStock`, `amounts`, `shortTicket` und `pairing` (Versuch, ADR-0028); von `guest_delivery`: `targetMinutes`, `assignDriver`, `paymentNote`, `departureTemperature` (ab AP-17). Standard und Abweichung je Betriebsart stehen im Masterplan.
- **Flächen:** offene Bons als Zeile in «Heute»; Tagesliste; Bon mit Verlauf; Auswertungen in «Zahlen» unter «Erweitert»; die Tagesliste als PDF, bis AP-15 über `PrintButton` nach ADR-0019, danach im Stil «Formular» über die Dokument-Ansicht (ADR-0026); Demos Dönerstand und Pizzakurier (AP-12); Glossar mit den Wörtern aus Punkt 1 bis 4.
- **Daten:** Die neuen Tabellen kommen mit einer Dexie-Version und einem Test; eine Sicherung ohne sie gilt als leer in diesen Tabellen (AP-0).

## Folgen

- Die ersten Kunden bekommen den Küchenmonitor ohne Netz, ohne Kasse und ohne Kosten, auch am Stand ohne WLAN.
- Wer Bons erfasst, bekommt Portionen je Gericht ohne zu zählen; der Umsatz bleibt beim Tagesabschluss (W8).
- Ein Gerät trägt alles. Fällt es aus, steht der Monitor; die Sicherung als Datei bleibt (ADR-0006).
- Neue Zeilen in `nebenwirkungen.md` (`wakeLock`, `AudioContext`), neue Arten im Test; Glossar, AGENTS.md und die Liste der Tabellen in SE-02 ziehen nach.
- Plattform-Bestellungen bleiben Handarbeit. Der Kurz-Bon hält sie klein.
- ADR-0028 überträgt genau diese beiden Tabellen zwischen gekoppelten Geräten. Im Versuch erfasst nur ein Gerät, damit die Abholnummer je Geschäftstag eindeutig bleibt; erfassen mehrere, braucht jedes einen eigenen Nummernkreis.

## Alternativen

- **Küchenmonitor erst mit Sync (Stufe 2):** verworfen. Alban will ihn jetzt (W13), und ein Gerät reicht für Theke und Stand.
- **Bons aus Kasse oder Plattform übernehmen:** verboten (CLAUDE.md, ADR-0011); Stufe 3 (AP-32).
- **Zustand als Feld am Bon:** verworfen. Ohne Ledger gibt es kein sicheres Zurückholen, keine Zeiten und später keinen Abgleich.
- **Verkauf erst beim Tagesabschluss:** verworfen. Der Abschluss kennt keine Gerichte; Portionen je Gericht kommen nur aus den Bons.
- **Einen Verkauf je Bon:** verworfen. Viele Zeilen in der Stosszeit, kein Nutzen für die Zahlen; die Spur zum Bon führt über die Schritte.
- **Den ganzen Bildschirm blinken lassen oder ohne Ende:** verworfen (WCAG 2.3.1 und 2.2.2, ruhige Küche).
- **Zinnober für den Allergie-Hinweis:** verworfen. Zinnober heisst «falsch»; der Hinweis ist richtig und wichtig und trägt darum Wort und Symbol.
- **Ein Bon auf Papier je Bestellung:** in der installierten iOS-App nur über das Teilen-Menü möglich (ADR-0019); in der Stosszeit nicht brauchbar.
- **Bump-Bar über Bluetooth:** Safari kennt kein Web Bluetooth. Eine Zifferntastatur käme als gewöhnliche Tastatur an; das wartet auf die Tastaturkürzel (TD-10).

## Annahmen

- Schwelle «bald» bei 80 % der Zielzeit; Zielzeiten und `recallMinutes` sind Richtwerte ohne Quelle.
- «Rückgängig» und «Zurückholen» sind beide ein Schritt `recalled`.
- «Ausgegeben» steht als Knopf auf jedem Bon; ein Tipp auf den Bon schaltet einen Schritt weiter.
- Der Geschäftstag erlaubt volle Stunden von 00:00 bis 06:00.
- Das Merkmal «alkoholisch» liegt am Rezept.
- Ein Kurz-Bon trägt keine Abholnummer und schreibt keine Portionen.
- Die Namen der Abfragen ausser `guestOrders.openTotals` legt AP-13 fest.

## Offen

- E-03 (Beträge auf dem Bon), E-04 (Wörter des Küchenmonitors) und E-05 (Daten von Gästen) entscheidet Alban; dieser Entwurf folgt jeweils der Empfehlung (a).
- Auf einem iPad zu prüfen: Wake Lock nach der Rückkehr aus dem Hintergrund, Ton trotz Stummschalter (`navigator.audioSession`), ob die installierte App zwei Fenster öffnen kann.
- Ob ein Bon mit Abgabe als Nachweis für den reduzierten MWST-Satz genügt: `fakten.md`, Abschnitt «Buchführung, Kasse und Mehrwertsteuer».
