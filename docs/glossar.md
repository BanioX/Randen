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
| Heute | `paths.cockpit()`, `features/cockpit` | Die Startseite: was heute zu tun ist (Abschnitt «Zu tun»), dann wie die Küche steht. Hiess bis 28.11.2026 «Cockpit»; im Code bleibt der Name (ADR-0036) |
| Fünf Ziele | `primaryTargets`, `PrimaryTargets` | Die fünf Einträge der Leiste in jedem Rahmen: Heute, zwei wählbare Ziele, «＋ Erfassen», Mehr (ADR-0036) |
| Wählbares Ziel | `SlotOrder`, `defaultSlotOrder` | Das zweite und das vierte der fünf Ziele; eine Küche (später eine Rolle) gibt ihre Reihenfolge vor. Nicht «Platz», das ist ein Ort im Lager |
| Mehr | `MorePage`, `moreGroups` | Alle Bereiche, die keines der fünf Ziele sind, in Gruppen; reine Navigation |
| Einstellungen | `/settings`, `SettingsPage`, `SettingsLink` | Hinter dem Zahnrad oben rechts: Betrieb, Funktionen, Team, Daten, Demo-Betrieb, «Erweitert» und «Über Randen» |
| Funktion | `ModuleId`, `useModule` | Womit der Betrieb arbeitet, unter «Einstellungen › Funktionen» schaltbar: Speisekarte, Bestellen, Einkauf im Markt, Produktion, Menüplan, Mahlzeiten zählen, Auslieferung, Verkäufe, Budget und Zahlen, Wo ist was?, Team. Im Entscheid «Baustein» (ADR-0015). Im Ausbau geplant: Kennung `FeatureId` (`ModuleId` bleibt als Alias), jede Funktion gehört zu einem Modul (ADR-0022, Entwurf) |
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
| Firma | – | Die Firma hinter Randen und Rettich, seit 24.11.2026 mit Namen Onestrand. Sie ist ruhiger Absender: «Randen · von Onestrand» steht nur unter «Über Randen», auf onestrand.ch und in rechtlichen Texten, nie im Kopf der App, in einer Leiste oder in einer Meldung. Wo eine App die andern nennt: «Apps von Onestrand», nie «Suite» (ADR-0020, Entwurf) |
| Onestrand | – | Der Name der Firma und Dachmarke über Randen, den weiteren Ausgaben der Suite und Rettich, mit der Website onestrand.ch (Alban, 24.11.2026). In der App nur als Absender (siehe Firma). Technische Namen bleiben, auch wenn eine Marke ändert: Datenbank `randen`, Präfix `randen:`, Sicherungsformat `randen-backup`, Cloudflare-Projekt `randen` (ADR-0020, ADR-0035) |
| Startseite der Firma | `docs/intern/suite/` | Eine statische Seite der Firma mit einer Karte pro App und dem Weg zur Installation; ohne Skript, Speicher und Cookies, nicht installierbar. Heute ein Entwurf im Repo, nicht ausgeliefert (ADR-0020, Entwurf) |
| Herkunft (Origin) | `location.origin` | Schema, Host und Port einer Adresse. An ihr hängen Speicher, Service Worker, CSP und die installierte App; jede App der Firma hat ihre eigene, und eine neue Adresse ist eine neue, leere App (ADR-0020, Entwurf). Nicht zu verwechseln mit der Herkunft einer Zutat |

## Geplant im Ausbau (noch nicht gebaut)

Begriffe aus dem Ausbau vom 23. und 24.11.2026, festgelegt in den Entwürfen ADR-0022 bis ADR-0035 und im Masterplan ([`intern/ausbau.md`](intern/ausbau.md), Abschnitt 2.1). Neu oder erweitert; «Rolle» und «Beleg» gibt es schon und bekommen neue Werte. Wer ein Paket baut, zieht seine Begriffe in die Tabelle oben.

| In der App | Im Code | Bedeutung |
| --- | --- | --- |
| Modul | `FeatureGroupId` | Eine Gruppe von Funktionen, die zusammen eingeschaltet werden, etwa «Team und Zeit» oder «Kasse und Belege». Nicht zu verwechseln mit dem Code-Modul in `packages/core/src/modules/` (ADR-0022) |
| Kern | `core` | Was jede Küche hat und sich nie ausschalten lässt: Heute, Lager, Artikel und Lieferanten, Rezepte, Allergene, Selbstkontrolle, Betriebskalender, Erinnerungen, Daten des Betriebs (ADR-0022) |
| Option | `featureOptions` | Eine Feineinstellung einer Funktion, am Betrieb gespeichert, etwa die Zielzeit eines Bons (ADR-0022) |
| Umfang | `lean`, `usual`, `all`, `custom` | «Schlank», «Üblich», «Alles» oder «Eigene Auswahl»: setzt beim Einrichten nur Startwerte, danach ist jede Funktion einzeln schaltbar; in der App nie «Paket» (ADR-0022) |
| einschalten | – | Eine Funktion oder ein Modul am Betrieb anschalten; das einzige Wort dafür in der App (ADR-0022) |
| Rolle, Rollenprofil | `AccessProfile`, Tabelle `accessProfiles`, `StaffMember.profileId` | Die Rechte einer Person in einem Betrieb: eine Stufe je Funktion, Kern-Teile eingeschlossen, und die heiklen Rechte. In der App heisst es «Rolle». Aus einer Vorlage kopiert und anpassbar; ein Profil je Person und Betrieb, wer zwei Aufgaben hat, bekommt eine Kopie, die beide abdeckt. «Inhaber:in» ist fest und sieht immer alles. Ersetzt die festen Rollen aus ADR-0022; `StaffMember.role` (`StaffRole`) bleibt gespeichert und wird nur noch gelesen (AP-2, ADR-0034) |
| Recht | `access` an jeder Operation | Was ein Rollenprofil erlaubt: je Funktion eine Stufe und dazu die heiklen Rechte. Niemand vergibt ein Recht, das er selbst nicht hat, und niemand ändert eine Person mit gleich vielen oder mehr Rechten; mindestens eine Inhaberin oder ein Inhaber bleibt immer. Rechte gelten je Betrieb. Ohne jedes Recht sieht jede Person ihre eigenen Stunden, Saldi, Abwesenheiten und ihren Lohn (ADR-0034) |
| nichts, sehen, bedienen, verwalten | Stufe `none`, `view`, `operate`, `manage` | Die Stufe einer Funktion in einem Rollenprofil; jede schliesst die tieferen ein. «nichts» blendet aus wie eine ausgeschaltete Funktion, die Daten rechnen weiter. Nicht die Stufen 1 bis 3 des Ausbaus (ADR-0034) |
| Heikles Recht | `see_wages`, `see_figures`, `see_cash`, `correct_others_time`, `manage_people`, `manage_settings`, `export_delete_data` | Ein eigener Schalter mit Schloss im Editor, unabhängig von den Stufen: «Löhne sehen», «Zahlen und Margen sehen», «Kasse sehen», «Arbeitszeit anderer korrigieren», «Personen und Rollen verwalten», «Einstellungen des Betriebs», «Daten exportieren und löschen». Das Schloss steht nur im Editor (ADR-0034) |
| Vorlage (einer Rolle) | `domain/access-templates.ts`, festes Profil `owner` | Startwerte eines Rollenprofils: Inhaber:in (fest), Geschäftsführung, Manager:in, Küchenchef:in, Schichtleitung, Köch:in, Service, Verkauf, Einkauf, Fahrer:in, Aushilfe, Lernende:r. Der Betrieb kopiert eine Vorlage und passt sie an, etwa zu «Manager:in mit Löhnen» und «Manager:in ohne Löhne»; eine spätere Änderung der Vorlage übernimmt die Kopie nie still. Nur «Inhaber:in» gehört zur Plattform, die übrigen sind Vorlagen der Gastronomie (ADR-0034) |
| Arbeitsplatz | berechnet in `platform/access/workspace.ts` | Was eine Person nach dem Öffnen sieht: Startseite, Leiste, «＋ Erfassen», Heute und «Mehr», berechnet aus ihrem Rollenprofil und den eingeschalteten Funktionen, nie von Hand eingestellt. Der Gerätemodus geht vor. Nicht der Posten im Dienstplan (AP-2, ADR-0034) |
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
| Kopplung | Option `pairing` | Geräte desselben Betriebs, einmal per QR-Code gekoppelt, tauschen Bons verschlüsselt direkt im WLAN des Betriebs aus; Handys der Mitarbeitenden bekommen darüber ihre Lesekopie. Neu verbinden geht über den Vermittler ohne erneutes Scannen; Betriebsdaten laufen nie über einen Server. Ein Versuch (AP-19, ADR-0028, ADR-0033) |
| Hauptgerät | – | Das Gerät des Betriebs, das beim Koppeln gewählt wird: Es bucht die Verkäufe aus Bons, hält den Schlüssel des Betriebs, unterschreibt Einladungen und baut die Lesekopie für Handys. Im kleinen Betrieb meist das iPad am Pass (ADR-0028, ADR-0034) |
| Vermittler | Skript unter `/relay/*`, Port `RendezvousLink` | Ein kleiner Dienst unter der Adresse von Randen im Gratis-Plan von Cloudflare, der gekoppelten Geräten nur den verschlüsselten Handschlag weiterreicht, damit sie ohne erneutes Scannen neu verbinden. Er löscht jede Nachricht nach der Zustellung, spätestens nach 60 Sekunden, trägt nie Betriebsdaten und ist nicht der Server der Stufe 2. In der App nie «Server» (AP-19, ADR-0033) |
| Kennung der Kopplung | – | Beim ersten Koppeln von beiden Geräten abgeleitet; unter ihr treffen sich zwei gekoppelte Geräte beim Vermittler. Das Einzige, was der Vermittler von einer Kopplung kennt; nicht der Schlüssel der Kopplung, mit dem die Geräte ihre Nachrichten verschlüsseln (ADR-0033) |
| Einladung | Tabelle `invitations` | Ein QR-Code am Hauptgerät mit Betrieb, Person, Rollenprofil, Frist des Ablaufs, Angebot der Kopplung und Unterschrift mit dem Schlüssel des Betriebs, 10 Minuten gültig, gelesen in der installierten App. Davor ein QR-Code «Randen installieren» mit der Adresse. Kein Konto (AP-2, AP-19, ADR-0034) |
| Schlüssel des Betriebs | Tabellen `businessKeys` (Betrieb) und `deviceKeys` (Gerät) | Das Schlüsselpaar auf dem Hauptgerät, das Einladungen, Profile und Verlängerungen unterschreibt; Albans «Hauptcode». Entsteht bei der ersten Einladung und liegt nie auf einem Handy; ein Wiederherstellungscode auf Papier holt ihn auf ein neues Hauptgerät. Nicht der Schlüssel der Kopplung (ADR-0034) |
| Wiederherstellungscode | – | Ein Code aus 26 Zeichen auf Papier, mit dem ein neues Hauptgerät den Schlüssel des Betriebs aus der Sicherung zurückholt; ohne das Papier nützt die Sicherung dafür nichts (ADR-0034) |
| Lesekopie | – | Was ein Handy der Mitarbeitenden bekommt: die Zeilen, die die Rechte der Person erlauben, ohne gesperrte Felder, vom Team nur Kurzname und Schichten. Das Hauptgerät baut sie und schickt sie über die Kopplung (ADR-0034) |
| Grenze für Handys | Datenklassen `wages`, `amounts`, `cash`, `health`, `device_secret` | Was nie auf ein Handy geht, gleich welche Rechte: Löhne, auch der eigene, Margen, Einkaufspreise, Umsatz, Kasse, Stunden und Abwesenheiten anderer, Gründe von Abwesenheiten, Schlüssel (ADR-0034) |
| Ablauf des Profils | `expiresAt` | Der Tag, an dem Randen auf einem Handy die Daten des Betriebs selbst löscht, wenn keine Verbindung im Betrieb das Profil verlängert hat. Die Frist ist eine Option des Betriebs, Vorschlag 30 Tage; geprüft ohne Netz, und eine zurückgestellte Uhr verlängert nichts. Geräte des Betriebs laufen nicht ab (ADR-0033) |
| Sperren | `revoke` | Wer «Personen und Rollen verwalten» hat, entfernt am Hauptgerät ein Handy: Sperrliste, nichts mehr senden und annehmen, der Vermittler stellt nichts mehr zu. Die Daten auf dem Handy laufen ab, oder die Person löscht sie selbst. Nicht «Fernlöschung»; die kommt erst mit einem Server in Stufe 2 (ADR-0033, ADR-0034) |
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
| Suite (nur in der Doku) | Repo `BanioX/business-suite` | Onestrand als Plattform für viele Branchen: gemeinsame allgemeine Teile, je Branche eigene Module und eine eigene Ausgabe, geplant im eigenen Repo. Randen ist die Ausgabe für die Gastronomie, Rettich gehört nicht dazu. In der App steht das Wort nie, dort heisst es «Apps von Onestrand» (ADR-0020, ADR-0035) |
| Ausgabe (der Suite) | – | Das Produkt der Suite für eine Branche, mit eigener Herkunft und eigener Marke; heute Randen für die Gastronomie, dessen Name noch ändern kann (ADR-0020) |
| plattformfähig (nur in der Doku) | `packages/core/src/platform/`, `apps/web/src/platform/` | Gebaut nach den Bauregeln R-1 bis R-12 der Suite: eigener Ordner je Baustein, Importgrenze, neutrale Namen, Rechte nach Rollenprofil, Querbuchungen über Ports, Regelwerke als Daten, Tests mit schlankem Seed. So kann die Suite den Teil ohne Umbau übernehmen (ADR-0035) |
| Baustein (der Plattform) | `platform/<baustein>/`: `features`, `access`, `team`, `time`, `absences`, `payroll`, `books`, `checks`, `calendar`, `reminders`, `pairing`, `documents` | Ein allgemeiner Teil in `platform/`, den die Suite erntet. Nicht der «Baustein» aus ADR-0015, der dort eine Funktion meint (ADR-0035) |
| Ernte (nur in der Doku) | Stempel des Randen-Commits | Die einmalige Übernahme eines fertigen allgemeinen Teils durch die Suite, mit dem Commit von Randen als Stempel; spätere Änderungen holt sie ab dem Stempel. Danach ist die Suite die Quelle des Teils (ADR-0035) |
| gestempelte Kopie (nur in der Doku) | `vendor/onestrand/<paket>/`, `STEMPEL.json` | Ein Teil der Suite in Randen, mit Quelle, Commit und Prüfsumme je Datei. Randen ändert ihn nie von Hand; ein Test bricht, wenn eine Prüfsumme nicht stimmt. Braucht Randen eine Änderung, bittet die Sitzung über Alban darum (ADR-0035) |
