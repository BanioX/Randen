# Glossar

Begriffe in der App (deutsch), im Code (englisch) und was sie bedeuten. Neue Begriffe kommen hierher, bevor sie in der App stehen.

| In der App | Im Code | Bedeutung |
| --- | --- | --- |
| Betrieb | `Business` | Eine Küche mit ihrem Lager, ihren Rezepten und Zahlen. Ein zweiter Standort ist ein zweiter Betrieb |
| Team, Person | `StaffMember` | Wer auf dem Gerät arbeitet; steht bei jeder Buchung. Das Team ist eine Funktion des Betriebs (ADR-0015) |
| Lagerbereich | `StorageArea` | Kühlzelle, Tiefkühlzelle, Trockenlager, Bar und Weinkeller, Posten; mit Temperaturbereich |
| Posten | `AreaKind 'station'` | Der Kühlschrank und die Ablage einer Station der Küche (Garde-manger, Pâtisserie) mit der Mise en place des Tages |
| Platz | `StorageSpot` | Ein benannter Ort im Lagerbereich, mit Foto: «Regal 2, oben» |
| Lagerort | `areaId`, `spotId` am Artikel | Wo ein Artikel hingehört: der Lagerbereich und, wenn es ihn gibt, der Platz |
| Wo ist was? | `where.search` | Suche nach einem Artikel, zeigt Bereich, Platz und Foto |
| Rundgang | `tour` | Alle Plätze der Reihe nach, für neue Mitarbeitende |
| Artikel | `Article` | Was an Lager liegt: eingekaufte Ware oder Eigenproduktion |
| Eigenproduktion | `Article.kind = 'prepared'`, `Recipe.kind = 'component'` | Im Haus hergestellte Komponente (Jus, Fond, Teig), mise en place |
| Lieferant | `Supplier` | Wer Ware liefert; mit Bestell- und Liefertagen |
| Charge | `StockLot` | Eine Lieferung oder Produktion eines Artikels mit eigenem Datum und Preis |
| Lagerbewegung | `StockMovement` | Eine Zeile im Journal: Wareneingang, Eigenproduktion, Verbrauch, Abschreiber, Korrektur |
| Wareneingang | `stock.receive`, `Delivery` | Ware annehmen: Lieferschein, Kontrolle an der Tür, Chargen |
| Abschreiber | `MovementType 'waste'` | Ware, die nicht verkauft wird: abgelaufen, verdorben, Überproduktion, Rüstabfall, Tellerrücklauf, beschädigt |
| Lagerverlust, Produktionsabfall, Tellerrücklauf | `WasteKind` | Die drei Arten von Abschreibern, nach dem Ort, an dem sie entstehen |
| Inventur | `InventoryCount` | Zählen, was da ist; Differenzen werden Korrekturen |
| Mindestbestand, Sollbestand | `minStock`, `targetStock` | Unter dem Mindestbestand erscheint der Artikel im Bestellvorschlag; aufgefüllt wird bis zum Sollbestand |
| FEFO, FIFO | `allocateFefo`, `fefoOrder` | First expired, first out: Das früheste Datum geht zuerst. Ohne Datum oder bei gleichem Datum gilt first in, first out: die ältere Lieferung zuerst. Was sein Verbrauchsdatum hinter sich hat, wird nie genommen |
| Mindestens haltbar bis (MHD) | `DateKind 'best_before'` | Oft länger gut; der Entscheid liegt beim Betrieb |
| Zu verbrauchen bis | `DateKind 'use_by'` | Danach nicht mehr verwenden |
| Ausbeute | `yieldBps` | Was nach dem Rüsten bleibt, in Prozent |
| Nettomenge, Bruttomenge | `quantity`, `grossQuantity` | Netto kommt in die Pfanne, brutto geht vom Lager (netto ÷ Ausbeute) |
| Rezept, Gericht, Komponente | `Recipe`, `kind 'dish' \| 'component'` | Ein Gericht wird portionenweise verkauft, eine Komponente füllt einen Artikel |
| Ansatz | `Recipe.output` | Die Menge, die ein Rezept einer Komponente ergibt («ein Ansatz ergibt 1 l») |
| Kochansicht | `recipeCook` | Rezept gross, mit umgerechneten Mengen, für den Pass |
| Wareneinsatz | `recipeCost`, `foodCostBps` | Warenkosten einer Portion; als Anteil am Nettopreis in Prozent |
| Deckungsbeitrag | `marginRappen` | Nettopreis minus Wareneinsatz einer Portion |
| Preisvorschlag | `suggestedPrice` | Der Preis, bei dem der Wareneinsatz dem Ziel entspricht |
| Preisänderung durchrechnen | `priceChangeImpact`, `recipes.priceChange` | Was ein neuer Einkaufspreis eines Artikels mit den Gerichten macht: Wareneinsatz und Ampel vorher und nachher. Eine Frage, kein Eingriff: Es wird nichts gespeichert, nichts geändert (ADR-0016) |
| Produktion | `Production` | Ein Rezept wurde gekocht: Zutaten gehen vom Lager, eine Komponente kommt hinein |
| Menüplan | `PlanEntry` | Welches Gericht an welchem Tag, mit erwarteten Portionen |
| Reste verwerten | `plan.suggest` | Vorschlag für Gerichte, die Ware nutzen, die bald abläuft |
| Speisekarte | `MenuCard` | Karte für Gäste mit Foto, Preis, Allergenen, Herkunft |
| Gästeansicht | `guest` | Die Speisekarte im Vollbild, mit Filter nach Allergenen |
| Bestellvorschlag, Bestellung | `purchasing.suggestions`, `PurchaseOrder` | Was nachzukaufen ist, nach Lieferant; die Bestellung verschickt die Person selbst |
| Verkauf | `Sale` | Verkaufte Portionen eines Gerichts an einem Tag, oder Umsatz ohne Rezept |
| Budget | `Budget` | Was der Betrieb in einem Monat für Ware ausgeben will, sein Umsatzziel und seine Fixkosten |
| Break-even | `breakEven` | Der Umsatz, ab dem der Deckungsbeitrag die Fixkosten deckt: ab hier verdient die Küche Geld |
| Personalessen | `ConsumptionPurpose 'staff'` | Was das Team isst; eine Entnahme aus dem Lager, kein Verkauf |
| Weggeworfen diesen Monat | `cockpit.today`, Abschreiber des laufenden Monats | Was in diesem Monat abgeschrieben wurde, in Franken; im Cockpit die Kennzahl für alle Betriebe, auch ohne Auswertung (ADR-0015) |
| Nachkaufen | `cockpit.today`, Zeile «Nachkaufen» | Was unter den Mindestbestand gefallen ist, bei einer Küche, die selbst einkauft und auch bestellt |
| Mahlzeiten zählen | `cockpit.today`, Zeile «Mahlzeiten zählen» | Die Mahlzeiten von heute, die noch nicht als ausgegeben erfasst sind |
| Demo-Betrieb | `demo.load` | Eine eingerichtete Beispielküche zum Ausprobieren, mit erfundenen Namen und Preisen |
| Gewinner, Renner, Schläfer, Verlierer | `MenuClass` | Die vier Felder des Menu-Engineerings: beliebt und rentabel, beliebt, rentabel, weder noch |
| Selbstkontrolle | `haccp` | Temperaturen, Reinigungsplan, Wareneingangskontrolle und der Bericht für die Kontrolle |
| Richtwert | – | Ein Vorschlag ohne rechtliche Verbindlichkeit, den der Betrieb ändern kann (ADR-0012) |
| Sicherung | `settings.export` | Der ganze Betrieb als eine Datei, optional mit Passwort (ADR-0017) |
| Teilen-Menü | `navigator.share`, `ui/share-file.ts` | Das Menü des Geräts, das eine Datei an eine App oder einen Ort gibt, etwa «Drucken» oder «In Dateien sichern». In der installierten App auf iPhone und iPad der Weg für Drucken und Sichern (ADR-0019) |
| Installierte App | `isInstalledIos` | Randen vom Home-Bildschirm gestartet, nicht in einem Tab des Browsers. Auf iPhone und iPad druckt sie über ein PDF und das Teilen-Menü (ADR-0019) |
| Betriebsart | `BusinessKind` | Was für ein Betrieb das ist, vom Imbiss bis zur Produktionsküche; schlägt die Funktionen vor (ADR-0015) |
| Funktion | `ModuleId`, `useModule` | Womit der Betrieb arbeitet, unter «Betrieb › Funktionen» schaltbar: Speisekarte, Bestellen, Einkauf im Markt, Produktion, Menüplan, Mahlzeiten zählen, Auslieferung, Verkäufe, Budget und Zahlen, Wo ist was?, Team. Im Entscheid «Baustein» (ADR-0015). Im Ausbau geplant: Kennung `FeatureId` (`ModuleId` bleibt als Alias), jede Funktion gehört zu einem Modul (ADR-0022, Entwurf) |
| Randen einrichten | `business.setup`, `/setup` | Die Fragen nach Betriebsart, Ware, Team und Name, die die Funktionen vorschlagen |
| Grundfunktionen, Erweitert | `view.ts`, `useDetailed` | Die Ansicht eines Geräts: «Erweitert» zeigt ausführliche Auswertungen, Verlauf und Journal, sonst das Wichtigste (ADR-0014, ADR-0015) |
| Markt, Cash & Carry | `Supplier.kind = 'market'` | Wo die Küche selbst einkauft und an der Kasse zahlt; keine Bestell- und Liefertage |
| Beleg | – | Die Quittung eines Einkaufs im Markt; sie muss mit Belegtotal, Depot und Privatem aufgehen |
| Kolli | – | Eine Verpackungseinheit im Handel, zum Beispiel 6 × 2.5 kg |
| Menülinie | `MenuLine` | Eine feste Linie des Menüplans, etwa «Menü 1», «Vegi», «Leichte Vollkost»; auch Kostformen sind Linien |
| Mahlzeiten | `MealCount` | Erwartete und ausgegebene Mahlzeiten je Tag, Mahlzeit und Linie; kein Verkauf |
| Wareneinsatz pro Mahlzeit | – | Verbrauch im Lager-Ledger geteilt durch die ausgegebenen Mahlzeiten; berechnet |
| Tellerrücklauf, Ausgaberest | `WasteWeighing` | Was auf den Tellern zurückkommt oder an der Ausgabe übrig bleibt, in Gramm gewogen; kein Abschreiber |
| Znüni, Zvieri | `morning_snack`, `afternoon_snack` | Zwischenmahlzeiten am Vormittag und am Nachmittag, in Heimen, Kitas und Schulen |
| Auslieferung | `dispatch` | Lieferung an Aussenstellen und Anlässe, mit Lieferschein, Etikett und Rückverfolgung; nicht zu verwechseln mit dem Wareneingang (`Delivery`) |
| Liste für das Personal | `menu.allergenSheet` | Die Speisekarte als Blatt für die Küche: jedes Gericht mit Allergenen, Diät und Herkunft; nicht für Gäste |
| Allergenmatrix | `menu.allergenSheet` | Gerichte gegen die vierzehn Allergene: gefüllter Punkt «enthält», leerer Punkt «Spuren» |
| Abschnitt | `menu.setSections` | Eine Gruppe der Speisekarte, zum Beispiel Vorspeisen oder Desserts, mit ihren Gerichten in einer Reihenfolge |
| Ohne … (Filter) | Adresse der Gästeansicht | Ausschluss eines Allergens in der Gästeansicht; die Gerichte mit diesem Allergen erscheinen nicht. Der Filter steht in der Adresse |
| Reinigungsplan | `hygiene.tasks` | Die Aufgaben der Selbstkontrolle: täglich, wöchentlich am festen Wochentag oder monatlich, mit einem Standardplan von zehn Aufgaben |
| Messung | `TemperatureLog` | Eine gemessene Temperatur der Selbstkontrolle, mit dem Bereich, der beim Messen galt |
| Lagerung, Wareneingang, Kerntemperatur, Heisshalten, Abkühlen | `TemperatureKind` (`storage`, `receiving`, `cooking`, `hot_holding`, `cooling`) | Wofür eine Temperatur gemessen wurde |
| Massnahme | `TemperatureLog.action` | Was getan wurde, als ein Wert ausserhalb des Bereichs lag; erscheint im Bericht unter «Abweichungen» |
| Bericht für die Kontrolle | `haccp.report` | Die Selbstkontrolle eines Zeitraums zum Drucken für die Lebensmittelkontrolle: Lagerung je Tag, Abweichungen, Lebensmittel, Reinigung. Er ersetzt das Selbstkontrollkonzept nicht (ADR-0012) |
| Monatsbericht | `numbers.monthReport` | Der ganze Monat in einer Ansicht zum Drucken: Einkauf, Budget, Break-even, Abschreiber, Gerichte |
| Firma | – | Die Firma hinter Randen und Rettich; ihr Name ist offen, bis dahin «die Firma». Sie ist ruhiger Absender: «Randen · von `<Firma>`» steht nur unter «Über Randen», auf der Startseite der Firma und in rechtlichen Texten. Wo eine App die andern nennt: «Apps der Firma», nie «Suite» (ADR-0020, Entwurf) |
| Startseite der Firma | `docs/intern/suite/` | Eine statische Seite der Firma mit einer Karte pro App und dem Weg zur Installation; ohne Skript, Speicher und Cookies, nicht installierbar. Heute ein Entwurf im Repo, nicht ausgeliefert (ADR-0020, Entwurf) |
| Herkunft (Origin) | `location.origin` | Schema, Host und Port einer Adresse. An ihr hängen Speicher, Service Worker, CSP und die installierte App; jede App der Firma hat ihre eigene, und eine neue Adresse ist eine neue, leere App (ADR-0020, Entwurf). Nicht zu verwechseln mit der Herkunft einer Zutat |

## Geplant im Ausbau (noch nicht gebaut)

Begriffe aus dem Ausbau vom 23.11.2026, festgelegt in den Entwürfen ADR-0022 bis ADR-0032 und im Masterplan ([`intern/ausbau.md`](intern/ausbau.md)). Neu oder erweitert; «Rolle» und «Beleg» gibt es schon und bekommen neue Werte. Wer ein Paket baut, zieht seine Begriffe in die Tabelle oben.

| In der App | Im Code | Bedeutung |
| --- | --- | --- |
| Modul | `FeatureGroupId` | Eine Gruppe von Funktionen, die zusammen eingeschaltet werden, etwa «Team und Zeit» oder «Kasse und Belege». Nicht zu verwechseln mit dem Code-Modul in `packages/core/src/modules/` (ADR-0022) |
| Kern | `core` | Was jede Küche hat und sich nie ausschalten lässt: Heute, Lager, Artikel und Lieferanten, Rezepte, Allergene, Selbstkontrolle, Betriebskalender, Erinnerungen, Daten des Betriebs (ADR-0022) |
| Option | `featureOptions` | Eine Feineinstellung einer Funktion, am Betrieb gespeichert, etwa die Zielzeit eines Bons (ADR-0022) |
| Umfang | `lean`, `usual`, `all`, `custom` | «Schlank», «Üblich», «Alles» oder «Eigene Auswahl»: setzt beim Einrichten nur Startwerte, danach ist jede Funktion einzeln schaltbar; in der App nie «Paket» (ADR-0022) |
| einschalten | – | Eine Funktion oder ein Modul am Betrieb anschalten; das einzige Wort dafür in der App (ADR-0022) |
| Rolle | `StaffRole` | Was eine Person im Betrieb tut (Inhaber:in, Küchenchef:in, Köch:in, Service, Verkauf, Fahrer:in, Aushilfe, Lernende:r und weitere) und damit, welche Funktionen sie sieht und bedient; Inhaber:in sieht immer alles (AP-2, ADR-0022) |
| Gerätemodus | `DeviceMode`: `normal`, `pass`, `clock` | Wofür ein Gerät da ist: «Normal», «Pass» oder «Stempeluhr»; gespeichert auf dem Gerät, nicht in der Sicherung (ADR-0022) |
| Gästebestellung | `GuestOrder` | Was Gäste bestellen; «Bestellung» allein bleibt die Bestellung beim Lieferanten (`PurchaseOrder`) (ADR-0027) |
| Bon | `GuestOrder` auf dem Bildschirm | Die Gästebestellung auf der Schiene des Küchenmonitors, mit Abholnummer, Kanal und Abgabe; nie ein Beleg für Gäste und nie eine Zahlung (ADR-0027) |
| Küchenmonitor | Funktion `kitchen_display` | Der Bildschirm in der Küche, auf dem die Bons erscheinen, aufleuchten und mit einem Tipp ausgegeben werden (AP-13, ADR-0027) |
| Pass | Gerätemodus `pass` | Das Gerät am Pass, auf dem Bons im Vollbild erfasst und ausgegeben werden (ADR-0027) |
| Abholanzeige | `/pass/pickup` | Ein zweiter Bildschirm für Gäste mit den Abholnummern in Arbeit und fertig, ohne Positionen; eine eigene Adresse, kein Gerätemodus (ADR-0027) |
| Neu, In Arbeit, Fertig, Unterwegs, Ausgegeben | `placed`, `started`, `ready`, `out`, `served` | Die Schritte eines Bons; «Unterwegs» gibt es nur bei Lieferung (ADR-0027) |
| Zurückholen, Storniert | `recalled`, `cancelled` | Ein ausgegebener Bon kommt zurück auf die Schiene; ein stornierter Bon fällt weg (ADR-0027) |
| Abholnummer | `pickupNumber` | Die Nummer, mit der ein Bon aufgerufen wird, fortlaufend je Geschäftstag ab 1 (ADR-0027) |
| Alles offen | `guestOrders.openTotals` | Die Summe der offenen Positionen aller Bons, etwa «7 Döner, 3 Dürüm» (ADR-0027) |
| Kurz-Bon | `shortTicket` | Ein Bon einer Plattform nur mit Nummer, Kanal und Zeit (ADR-0027) |
| Geschäftstag | `Business.businessDayEndsAt` | Der Tag für Kasse und Bons; er endet um 04:00 und ist änderbar, damit die Nacht zum Abend davor zählt (ADR-0027) |
| Abgabe | `serving`: `here`, `takeaway`, `delivery` | «hier», «mitnehmen» oder «Lieferung»; setzt den MWST-Satz (ADR-0027) |
| Kanal | `channel` | Ein vom Betrieb benannter Eingang für Gästebestellungen (Theke, Telefon, Website, Plattform 1); nur ein Etikett, keine Anbindung (ADR-0027) |
| Kopplung | Option `pairing` | Geräte desselben Betriebs, einmal per QR-Code gekoppelt, tauschen Bons verschlüsselt im WLAN des Betriebs aus, ohne Server; ein Versuch (AP-19, ADR-0028) |
| Beleg (Kasse und Belege) | `Voucher` | Quittung, Rechnung oder Lieferschein eines Lieferanten als Ausgabe, mit Bild; erweitert den Beleg des Markteinkaufs oben, und was Randen selbst erstellt, heisst nie «Quittung» (ADR-0029) |
| Kassenbuch | `CashEntry` | Jede Bewegung von Bargeld als Zeile, nur angefügt; der Bestand der Kasse wird berechnet (ADR-0029) |
| Tagesabschluss | `Closing` | Das Zählen und Abschliessen eines Geschäftstags, mit Bargeld, Karte und den übrigen Zahlarten (ADR-0029) |
| Kassendifferenz | `difference` | Gezählt minus erwartet, ruhig gezeigt (ADR-0029) |
| Abschöpfung | `skim` | Geld aus der Kasse in den Tresor oder auf die Bank (ADR-0029) |
| Fahrerkasse | `driver_float`, `driver_settlement` | Das Wechselgeld und die Abrechnung einer Fahrerin oder eines Fahrers (ADR-0029) |
| Monatspaket | `MonthPackage` | Die Dateien eines Monats für die Treuhand, die die Person selbst weitergibt (ADR-0029) |
| Zeit-Ledger | `TimeEntry` | Alle Stempelungen als Buchungen, nur angefügt; Arbeitszeit und Saldi werden daraus berechnet, nie gespeichert (ADR-0023) |
| Stempelung | `TimeEntry` | Eine Buchung im Zeit-Ledger mit Person, Art und Zeitpunkt (ADR-0023) |
| Kommen, Pause, Weiter, Gehen, Korrektur | `clock_in`, `break_start`, `break_end`, `clock_out`, `correction` | Die Arten der Stempelung; eine Korrektur ist eine neue Buchung mit Grund und handelnder Person, nichts wird überschrieben (ADR-0023) |
| Stempeluhr | Gerätemodus `clock` | Ein Gerät im Vollbild, an dem sich Mitarbeitende mit Kachel und PIN in zwei Taps stempeln (AP-3, ADR-0023) |
| Monatsblatt | – | Die Arbeitszeit einer Person im Monat als PDF zum Unterschreiben (ADR-0023) |
| Regelwerk | `Business.ruleSet`: `arg`, `l_gav`, `gav_bakery`, `gav_meat` | Woher die Richtwerte für Arbeitszeit, Ruhe und Zuschläge kommen: Arbeitsgesetz allein, L-GAV, GAV Bäckerei oder GAV Fleisch (ADR-0023) |
| Betriebskalender | `Business.calendar`, `closures` | Öffnungstage, Ruhetage, Betriebsferien und Saisons; an ruhenden Tagen verlangt Randen nichts (ADR-0031) |
| Saison | `seasons` | Ein wiederkehrender Zeitraum, in dem der Betrieb offen ist, etwa für Marroni vom 1.10. bis 31.3.; nicht der «Saisonbetrieb» des L-GAV (ADR-0031) |
| Standplatz | `Pitch` | Ein Ort, an dem derselbe Stand verkauft; kein zweiter Betrieb (ADR-0031) |
| Anlass (Stand) | `Pitch` mit Datum | Ein Standplatz mit Datum; nicht der Auftrag eines Caterings (`dispatch`) (ADR-0031) |
| Bewilligung | `Permit` | Eine eingetragene Bewilligung mit Ablauf; Randen sagt nicht, welche Bewilligung es braucht (ADR-0031) |
| Varianten | `VariantGroup`, `VariantOption` | Grösse, Wahl, Extra mit Aufpreis oder «ohne» an einem Rezept; Allergene, Tierart und Kosten werden je Variante berechnet (AP-14) |
| Dokument-Ansicht | Route `/document` | Zeigt ein PDF in der App, bevor es gedruckt, gesichert oder geteilt wird (ADR-0026) |
| Übersicht, Streifen, Formular | `overview`, `slip`, `form` | Die drei Stile der Dokumente: A4 mit Kacheln, 80 mm schmal, nüchtern zum Unterschreiben und für Behörden (ADR-0026) |
| Vorbestellung | `Preorder` | Eine Bestellung von Kundschaft für einen bestimmten Tag, etwa eine Torte oder eine Platte (AP-18) |
| Verkauf nach Gewicht | Funktion `counter_sales` | Die Tagessumme je Artikel in kg oder Stück (AP-18) |
| Zerlegen | Funktion `cutting` | Ein Stück wird zu vielen Teilstücken, und die Kosten verteilen sich nach ihrem Wert (AP-18) |
| Backplan | Funktion `bake_plan` | Was morgen gebacken wird, aus Verkäufen, Bestellungen und Vorbestellungen (AP-18) |
| Retoure, Verbleib | `return`, `destination` | Was am Abend zurückkommt und wohin es geht (AP-18) |
