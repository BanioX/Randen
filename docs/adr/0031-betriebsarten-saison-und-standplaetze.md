# ADR-0031: Betriebsarten, Saison und Standplätze

- **Status:** Entwurf, zur Bestätigung durch Alban (23.11.2026)
- **Datum:** 2026-11-23
- **Entscheid von:** Claude, nach Albans Auftrag und seinen Wünschen vom 23.11.2026: W7 (erste Kunden: Imbiss, Dönerstand, Pizza-Lieferdienst), W9 (jeder Lebensmittelbetrieb, auch Marronistand und Glace), W10 (die kleine Kaffeebar) und W11 (Metzgerei und Bäckerei). Die Kürzel W, E, AP und K stehen im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md).
- **Ersetzt:** in [ADR-0015](0015-betriebsarten-und-funktionen.md) die Tabelle «Vorschläge je Betriebsart» und die Frage «Wo essen deine Gäste meistens?». «Die Art schlägt vor, die Antworten entscheiden» und «Ausschalten blendet nur aus» bleiben.
- **Ergänzt:** [ADR-0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) (Feld `suggest` im Register, Umfang, Kern-Teil `calendar`, die Module «Standplätze und Bewilligungen» und «Laden und Theke»)
- **Betrifft:** [ADR-0007](0007-stock-ledger.md) (Zerlegen im Ledger), [ADR-0008](0008-computed-not-stored.md) (ob ein Tag offen ist, wird berechnet), [ADR-0011](0011-no-partner-integrations.md) (Waage und Kasse nur als Datei), [ADR-0012](0012-facts-with-sources.md) (Richtwerte), [ADR-0016](0016-preisaenderung-durchrechnen.md) (Preise beim Saisonbeginn), [ADR-0017](0017-sicherung-format-und-verschluesselung.md) (Sicherung am Saisonende), [ADR-0023](0023-team-arbeitszeit-und-zeit-ledger.md) (Regelwerk je Art, Saisonbetrieb), [ADR-0024](0024-erinnerungen-ohne-server.md) (Pause, Saisonbeginn, Bewilligungen), [ADR-0027](0027-kuechenmonitor-und-bons-auf-einem-geraet.md) (Küchenmonitor je Art), [ADR-0029](0029-kasse-und-belege.md) (Kasse am Stand, Tagesabschluss je Standplatz)
- **Löst:** den Teil von K-09, der «Anderer Betrieb» betrifft; dazu W7, W9, W10 und W11 (ohne K-Nummer)
- **Gebaut in:** noch nicht. AP-17 in fünf PRs, in dieser Reihenfolge: (1) Arten und Gruppen, (2) Fragen, (3) Selbstkontrolle je Art, (4) Betriebskalender und Saison, (5) Standplätze und Bewilligungen. «Laden und Theke» in AP-18; die Demos in AP-12, AP-4 und AP-18.

## Kontext

Randen kennt 14 Betriebsarten (`BusinessKindSchema`, `packages/core/src/model/business.ts:7-23`). Alban will jeden Lebensmittelbetrieb abdecken, vom Marronistand bis zur Metzgerei (W9, W11). Seine ersten Kunden sind Imbiss, Dönerstand und Pizza-Lieferdienst, dazu die kleine Kaffeebar (W7, W10). Der Abgleich mit dem Code:

- **Es fehlen ganze Arten.** Stände und mobile Betriebe, Kiosk, Bar, Dönerstand, Pizza-Lieferdienst und Metzgerei gibt es nicht. «Kebab, Pizza, Burger, Foodtruck» stehen nur als Beispiele unter dem Imbiss (`apps/web/src/features/settings/messages.ts:68`). Mit 24 Kacheln passt die Wahl nicht mehr auf einen Bildschirm des iPhones.
- **Bezeichnungen im Kern:** `PROFILES` hält die Namen der Arten deutsch im Kern (`packages/core/src/domain/business-profiles.ts:89-180`, TD-04); der Sprachtest sieht sie nicht.
- **«Anderer Betrieb» schlägt alles vor** (`business-profiles.ts:181`, Satz «Alle Funktionen, du wählst selbst» in `messages.ts:81`). Mit 31 Funktionen im Register (ADR-0022) wäre das kein Anfang mehr (K-09).
- **Teamgrösse:** «3 bis 10» und «Mehr als 10» (`messages.ts:105-110`) treffen keine Grenze im Recht. Kleinstbetriebe dürfen die Selbstkontrolle einfacher dokumentieren; was ein Kleinstbetrieb ist, steht mit Quelle in [`../fakten.md`](../fakten.md), Abschnitt «Take-away, Lieferung und Stände», die Kategorien der Branchenleitlinie im Abschnitt «Selbstkontrolle und HACCP».
- **Kein Kalender:** Randen kennt keine Ruhetage, Betriebsferien und Saisons. Das Cockpit verlangt an jedem Tag eine Messung für jeden Lagerbereich mit Grenzwert (`packages/core/src/modules/cockpit/use-cases.ts:249-263`), der Reinigungsplan kennt nur Häufigkeiten (`scheduledOn`, `packages/core/src/modules/haccp/rules.ts:48-66`). Ein Marronistand sähe den ganzen Sommer offene Zeilen.
- **Ein Ort je Betrieb:** Das Glossar sagt «Ein zweiter Standort ist ein zweiter Betrieb» (`docs/glossar.md:7`). Ein Foodtruck, der jeden Tag woanders steht, hat aber ein Lager, eine Kasse und ein Team.
- **Bewilligungen:** Am Stand ist der Platz das Nadelöhr. Er wird für mehrere Jahre vergeben, die Nutzung oft jährlich bewilligt; dazu kommen die Meldung bei der Lebensmittelkontrolle und kantonale Regeln für das Gastgewerbe, die vom Konsum an Ort abhängen (`fakten.md`, Abschnitt «Take-away, Lieferung und Stände»).
- **Handwerk:** Metzgerei und Bäckerei zerlegen, backen nach Plan, verkaufen nach Gewicht, nehmen Vorbestellungen an und kennzeichnen vorverpackte Ware voll (`fakten.md`, Abschnitt «Handwerk: Metzgerei und Bäckerei»). In Randen hat ein Rezept genau ein Ergebnis (`packages/core/src/model/recipe.ts:92`), das Etikett ist ein Küchenetikett (`apps/web/src/features/production/print-text.ts:29-51`), und die Gründe zum Wegwerfen kennen keinen Verbleib (`WasteReasonSchema`, `packages/core/src/model/stock.ts:73`).
- **Selbstkontrolle je Produkt:** Drehspiess, Auftauen, Transport, Glacevitrine, Softeismaschine und Kaffeemaschine kommen nicht vor; die Messarten sind Lagerung, Wareneingang, Kerntemperatur, Heisshalten und Abkühlen (`TemperatureKindSchema`, `packages/core/src/model/haccp.ts:13-19`).
- **Eine Demo:** Das Demo-Bistro schaltet alle Funktionen ein (`packages/core/src/modules/demo/build.ts:495-498`).

## Entscheid

### 1. 23 Betriebsarten in 7 Gruppen

Gewählt in zwei Schritten: erst die Gruppe, dann die Art. «Anderer Betrieb» steht unter den Gruppen. **Erste Kunden** sind markiert.

| Gruppe | Art | Kennung | Ein Satz | Stand |
| --- | --- | --- | --- | --- |
| Stand und mobil | Marronistand | `chestnut_stand` | «Marroni rösten und in der Tüte verkaufen, an einem festen Platz im Winter.» | neu |
| | Glace und Gelato | `ice_cream` | «Glace an der Theke oder am Stand, gekauft oder selbst gemacht.» | neu |
| | Foodtruck | `food_truck` | «Kochen im Wagen, an wechselnden Plätzen und an Anlässen.» | neu |
| | Marktstand | `market_stall` | «Am Wochen- oder Monatsmarkt, mit Essen zum Mitnehmen oder eigener Ware.» | neu |
| | Kiosk | `kiosk` | «Snacks, Kaffee, Sandwiches und Getränke über die Theke, viel davon fertig eingekauft.» | neu |
| | Pop-up, Buvette und Festwirtschaft | `popup` | «Für eine Zeit oder einen Anlass: Buvette, Festzelt, Vereinsanlass, Pop-up-Restaurant.» | neu |
| Take-away und Lieferung | Imbiss und Take-away · **erste Kunden** | `takeaway` | «Burger, Bratwurst, Falafel und Pommes über die Theke.» | besteht |
| | Dönerstand und Kebab · **erste Kunden** | `kebab` | «Döner, Dürüm und Teller vom Spiess, über die Theke und zum Mitnehmen.» | neu |
| | Pizza-Lieferdienst · **erste Kunden** | `pizza_delivery` | «Pizza und Pasta auf Bestellung, abgeholt oder geliefert.» | neu |
| Café und Bar | Café und Kaffeebar · **erste Kunden** | `cafe` | «Kaffee und Getränke, Gebäck und kleine Küche für Toast, Salat und Suppe.» | Bezeichnung neu |
| | Bar | `bar` | «Getränke am Abend, dazu Kleinigkeiten.» | neu |
| Bäckerei und Metzgerei | Bäckerei, Konditorei und Confiserie | `bakery` | «Backstube, Laden und Café.» | Bezeichnung neu |
| | Metzgerei | `butcher` | «Zerlegen, Wursten, Theke und Partyservice.» | neu |
| Restaurant und Hotel | Bistro und Beiz | `bistro` | «Kleine Karte, Tagesteller, Pizzeria mit Service.» | besteht |
| | Restaurant | `restaurant` | «Karte, Brigade und Mise en place.» | besteht |
| | Tagesrestaurant | `lunch` | «Viele Gäste am Mittag, ein bis drei Menüs.» | besteht |
| | Hotelküche | `hotel` | «Frühstück, Restaurant und Bankette.» | Bezeichnung neu |
| Gemeinschaftsgastronomie | Personalrestaurant und Kantine | `canteen` | «Menülinien für Mitarbeitende, Tag für Tag.» | besteht |
| | Mensa | `mensa` | «Menülinien für Studierende und Mitarbeitende.» | besteht |
| | Spital und Heim | `care` | «Kostformen, Menüplan und Mahlzeiten pro Station.» | besteht |
| | Kita, Schule und Mittagstisch | `school` | «Essen für Kinder, selbst gekocht oder geliefert.» | besteht |
| Catering und Produktion | Catering und Events | `catering` | «Anlässe, Apéros und Lieferungen an Kund:innen.» | besteht |
| | Produktionsküche | `central_kitchen` | «Kocht für Aussenstellen, Cook & Chill.» | besteht |
| – | Anderer Betrieb | `other` | «Wenn nichts davon passt.» | besteht, Umfang «Üblich» |

- **Kennungen nur angehängt:** `chestnut_stand`, `ice_cream`, `food_truck`, `market_stall`, `kiosk`, `popup`, `kebab`, `pizza_delivery`, `bar` und `butcher` kommen ans Ende von `BusinessKindSchema`. Keine Kennung wird umbenannt oder entfernt, weil Betriebe und Sicherungen sie tragen.
- **Neue Bezeichnungen** bei gleicher Kennung: `cafe` heisst «Café und Kaffeebar» (heute «Café und Bar»; die Bar ist jetzt eine eigene Art), `bakery` «Bäckerei, Konditorei und Confiserie» (heute «Bäckerei und Konditorei»), `hotel` «Hotelküche» (heute «Hotel»). Ein bestehendes Café bleibt `cafe`.
- **Texte in `messages.ts`:** Name und Satz jeder Art und jeder Gruppe ziehen aus `PROFILES` nach `apps/web/src/features/settings/messages.ts` (TD-04, ADR-0022 Punkt 4); der Kern kennt nur Kennungen und Gruppen (`KIND_GROUPS`).

### 2. Die Art schlägt vor, die Antworten entscheiden

Das bleibt aus ADR-0015. Höchstens 11 Bildschirme, je unter 20 Sekunden, zusammen unter 5 Minuten (Ziele zum Messen in AP-12). Gruppe und Art stehen auf einem Bildschirm (die Arten erscheinen unter der gewählten Gruppe). Gespeichert werden nicht die Antworten, nur ihr Ergebnis: Funktionen, Optionen, Kalender, Standplätze. Jede Frage spricht eine Person mit «du» an (K-10).

| Bildschirm | Frage | Antworten | Wirkung | Für |
| --- | --- | --- | --- | --- |
| Start | – | «Randen einrichten», «Erst ein Beispiel ansehen» | Demo der gewählten Art, wo es eine gibt | alle |
| Gruppe, Art | «Was für einen Betrieb führst du?» | 7 Gruppen, dann die Arten | Vorschlag der Art | alle |
| Ware | «Woher kommt deine Ware?» | wie heute | `market`, `ordering` | alle |
| Team | «Wie viele Personen arbeiten in deinem Betrieb, mit Aushilfen?» | «Ich allein oder zu zweit», «3 bis 9», «10 oder mehr» (`solo`, `small`, `large`) | `team`, `places`, Ansicht, Umfang der Selbstkontrolle | alle |
| Dein Team | «Arbeitet dein Team in Schichten?» und «Wie erfasst du heute die Arbeitszeit deines Teams?» | ja, nein; «Auf Papier», «Mit einer Tabelle», «Gar nicht», «Mit einem anderen Programm» | `roster`; `time_clock` ausser bei «anderes Programm» | Team ab 3, sobald `time_clock` im Register steht (AP-3) |
| Gäste | «Wie kommt das Essen zu deinen Gästen?» (mehrfach) und «Wie nimmst du heute Bestellungen auf?» | «Hier im Lokal», «Zum Mitnehmen», «Geliefert»; «Mündlich an der Theke», «Mit einer Kasse», «Telefon und Zettel», «Tablets von Plattformen» | MWST neuer Gerichte; `guest_delivery`; `kitchen_display` an, ausser bei «Mit einer Kasse» (K-01) | Stand und mobil, Take-away, Café und Bar |
| Selbst machen | «Machst du selbst, was du verkaufst?» | «Das meiste», «Einiges», «Nein, ich kaufe es fertig ein» | `production` an, vorgeschlagen, aus | Glace, Foodtruck, Marktstand, Kiosk, Pop-up, Café |
| Wann und wo | «Wann und wo verkaufst du?» | «Das ganze Jahr», «In einer Saison» (Monate vorbelegt), «Nur an Anlässen»; «Immer am selben Platz», «An wechselnden Plätzen», «An Märkten und Anlässen» | Saison im Kalender; `pitches`, `permits` | Stand und mobil; Hotelküche nur «Hast du das ganze Jahr offen?» |
| Werkstatt | «Wie kaufst du Fleisch ein?», «Arbeitet jemand in der Nacht?» | «Ganze Tiere oder Hälften», «Viertel und grosse Stücke», «Fertig zugeschnitten»; ja, nein | `cutting`; Nachtregeln im Regelwerk | Metzgerei; Bäckerei nur die Nacht |
| Laden | «Was gehört zu deinem Laden?» (mehrfach) | «Abgepackte Ware für andere Läden», «Filialen oder Wiederverkäufer», «Bestellungen für einen bestimmten Tag», «Ein Café oder Take-away» | `packed_labels`, `dispatch`, `preorders`, `menu_card` | Bäckerei, Metzgerei |
| Zahlen | «Wie zahlen deine Gäste?» (mehrfach) und «Hast du eine Kasse, die einen Tagesabschluss druckt?» | bar, Karte, Bezahl-App; ja, nein | `cash_book` mit `payments` und `register` | alle mit Verkauf an Gäste (nicht Spital und Heim, Kita, Produktionsküche) |
| Name | «Wie heisst dein Betrieb?» | Text | – | alle |
| Funktionen | «Das richtet Randen für dich ein» | nach Modulen, Umfang wählbar | speichern mit «Fertig» | alle |

- **Teamgrösse:** Die Kennungen `solo`, `small` und `large` bleiben; nur Frage, Texte und Grenze ändern sich. Die Grenze folgt dem Kleinstbetrieb der LGV; die Kategorien der Branchenleitlinie ziehen sie leicht anders, und die Verordnung geht der Leitlinie vor (`fakten.md`, Abschnitte «Take-away, Lieferung und Stände» und «Selbstkontrolle und HACCP»). Bei «10 oder mehr» kommen wie heute «Wo ist was?» und «Erweitert» dazu (`business-profiles.ts:274-285`).
- **MWST neuer Gerichte:** Wer nur «Zum Mitnehmen» oder «Geliefert» wählt, bekommt für neue Gerichte den reduzierten Satz, sonst den Normalsatz; die Sätze stehen in `fakten.md`, Abschnitt «Mehrwertsteuer». Auf dem Bon setzt die Abgabe den Satz (ADR-0027). Am Stand heisst die erste Antwort «Hier, an Tischen oder Stehtischen», weil die Einrichtung für Gäste über den Satz entscheidet (`fakten.md`, Abschnitt «Take-away, Lieferung und Stände»).
- **Später gefragt, nicht im Einrichten:** «Wer macht deine Buchhaltung?» und «Bist du MWST-pflichtig?» beim ersten Monatspaket (ADR-0029); der Kanton beim ersten Feiertag oder Dienstplan; das Regelwerk beim ersten Stempeln (ADR-0023); «Welche Kühlgeräte hast du?» und «Was verkaufst du?» als erste Karten in «Heute».
- **«Dein Team»** steht nur bei 3 oder mehr Personen. Bei «Ich allein oder zu zweit» bleiben `team`, `time_clock` und `roster` aus, was immer die Art vorschlägt (Leitsatz 2 des Auftrags).

### 3. Vorschläge je Art

Diese Tabelle ersetzt «Vorschläge je Betriebsart» in ADR-0015 und steht im Register als `suggest` (ADR-0022). **An** heisst vorgeschlagen; **Antwort** heisst, die genannte Frage entscheidet; alles Übrige bleibt aus. Einkauf entscheidet immer die Ware, `team` immer die Teamgrösse.

| Art | An | Antwort | Schlüsseloptionen | Regelwerk |
| --- | --- | --- | --- | --- |
| Marronistand | `cash_book`, `vouchers`, `pitches`, `permits` | `month_package` (später gefragt) | Saison 1.10. bis 31.3.; `counting` `total`; `payments` bar (Bezahl-App nach Antwort); `haccp.scope` `simple` ohne Kühlgerät; MWST neuer Angebote zum Mitnehmen | L-GAV, Grenzfall |
| Glace und Gelato | `menu_card`, `checklists`, `cash_book`, `vouchers` | `production` (Selbst machen), `pitches`, `permits` (Wann und wo), `guest_media`, `team` | Saison 1.4. bis 30.9.; Messpunkt «Glacevitrine» mit Grenzwert vom Betrieb; Aufgabe «Softeismaschine reinigen» | L-GAV, Grenzfall |
| Foodtruck | `menu_card`, `checklists`, `cash_book`, `vouchers`, `pitches`, `permits`, `guest_media` | `production`, `kitchen_display` (Gäste), `team` | Wochenplan der Standplätze; Händewaschen, Wasser, Heisshalten | L-GAV |
| Marktstand | `cash_book`, `vouchers`, `pitches`, `permits` | `production`, `menu_card`, `team` | Markttage im Wochenplan | L-GAV, Grenzfall |
| Kiosk | `cash_book`, `vouchers` | `production`, `menu_card`, `numbers`, `team` | Ablauf zuerst in «Heute»; Abschreiber am Abend mit einem Knopf | Arbeitsgesetz, Grenzfall |
| Pop-up, Buvette | `menu_card`, `cash_book`, `vouchers`, `pitches`, `permits` | `kitchen_display`, `production`, `team` (Freiwillige ohne Lohn) | Abschluss je Anlass | L-GAV |
| Imbiss und Take-away | `menu_card`, `cash_book`, `vouchers` | `kitchen_display` (Gäste), `checklists`, `team`, `time_clock` | `kitchen_display.targetMinutes` 5; Abholnummer ab 1; Messpunkte Fritteuse, Heisshalten | L-GAV |
| Dönerstand und Kebab | `menu_card`, `cash_book`, `vouchers`, `checklists` | `kitchen_display` (Gäste), `team`, `time_clock` | Ziel 3 Minuten; Messpunkte Drehspiess, Auftauen mit Datum, Restspiess am Abend; Tierart neben jedem Gericht | L-GAV |
| Pizza-Lieferdienst | `production` («Teig und Saucen»), `menu_card`, `kitchen_display`, `guest_delivery`, `cash_book`, `vouchers`, `team`, `time_clock`, `checklists` | `roster` (Dein Team), `guest_media` | Ziel Theke 15, Lieferung 30; Ton an; Fahrer:in zuteilen; `driverCash` an; `amounts` an; Kurz-Bon an; Transportbox als Stichprobe | L-GAV |
| Café und Kaffeebar | `menu_card`, `cash_book`, `vouchers`, `checklists` | `production`, `team`, `time_clock`, `guest_media` | Knopf «Gebäck vom Tag» beim Schliessen; Rezept je Getränk (Espresso in g, Milch in ml, Becher und Deckel); Kühlschrank mit Grenzwert aus `fakten.md`; Kaffeemaschine, Milchschäumer und Mühle reinigen | L-GAV |
| Bar | `menu_card`, `cash_book`, `vouchers` | `team`, `numbers`, `guest_media` | Inventur mit Anbruch; Alkohol immer zum Normalsatz | L-GAV |
| Bäckerei, Konditorei und Confiserie | `production`, `bake_plan`, `counter_sales`, `menu_card`, `checklists`, `team`, `time_clock`, `cash_book`, `vouchers` | `preorders`, `packed_labels`, `dispatch` (Laden), `numbers` | Abschreiber «Tagesware»; Retouren mit Verbleib; Thekenschild mit Produktionsland | GAV Bäckerei |
| Metzgerei | `production`, `preorders`, `counter_sales`, `checklists`, `team`, `time_clock`, `cash_book`, `vouchers` | `cutting` (Werkstatt), `packed_labels`, `dispatch`, `menu_card` (Laden), `numbers` | Zerlegen nach Wert; Thekenschild mit Preis je kg; Messpunkte Kühlraum Fleisch, Hackfleisch, Theke, Reifeschrank | GAV Fleisch |
| Bistro und Beiz | `menu_card`, `production`, `cash_book`, `vouchers` | `checklists`, `team`, `time_clock` | – | L-GAV |
| Restaurant | `menu_card`, `production`, `sales`, `numbers`, `places`, `checklists`, `team`, `time_clock`, `cash_book`, `vouchers` | `kitchen_display`, `roster`, `guest_media` | – | L-GAV |
| Tagesrestaurant | `menu_card`, `production`, `planning`, `meals`, `numbers`, `checklists`, `team`, `time_clock`, `cash_book`, `vouchers` | `roster`, `guest_media` | – | L-GAV |
| Hotelküche | `menu_card`, `production`, `planning`, `meals`, `sales`, `numbers`, `places`, `checklists`, `team`, `time_clock`, `roster` | `kitchen_display`, `cash_book`, Saison (Wann und wo) | – | L-GAV, Saisonbetrieb nach Antwort |
| Personalrestaurant und Kantine | `menu_card`, `production`, `planning`, `meals`, `sales`, `numbers`, `places`, `checklists`, `team`, `time_clock`, `roster` | `cash_book` | Kalender mit Betriebsferien der Firma | Arbeitsgesetz, L-GAV unklar |
| Mensa | wie Kantine | `cash_book` | Kalender mit Semesterferien | Arbeitsgesetz, L-GAV unklar |
| Spital und Heim | `menu_card`, `production`, `planning`, `meals`, `numbers`, `places`, `checklists`, `team`, `time_clock`, `roster` | – | `haccp.scope` `full` | Arbeitsgesetz, L-GAV unklar |
| Kita, Schule und Mittagstisch | `planning`, `meals` | `team`, `time_clock` | Kalender mit Schulferien | Arbeitsgesetz |
| Catering und Events | `menu_card`, `production`, `planning`, `dispatch`, `numbers`, `places`, `checklists`, `team`, `time_clock`, `cash_book`, `vouchers`, `permits` | `roster`, `guest_media` | Anlässe bleiben Aufträge in `dispatch` | L-GAV |
| Produktionsküche | `production`, `planning`, `dispatch`, `numbers`, `places`, `checklists`, `team`, `time_clock`, `roster` | `packed_labels` (Laden) | `haccp.scope` `full` | Arbeitsgesetz |
| Anderer Betrieb | Umfang «Üblich»: `menu_card`, `cash_book` | Ware, Team, Selbst machen | – | Arbeitsgesetz |

- **Nur was gebaut ist:** Vorgeschlagen wird nur, was im Register steht (ADR-0022, Punkt 3). Bis AP-16 schlägt «Anderer Betrieb» darum nur `menu_card` vor. Ein eingerichteter Betrieb bekommt eine später gebaute Funktion nie ungefragt; er schaltet sie im Katalog ein.
- **Antworten gehen vor:** «Mit einem anderen Programm» lässt `time_clock` aus; «Schichten: nein» lässt `roster` aus, wo die Art ihn nur als Antwort führt.
- **Regelwerk** ist ein Vorschlag mit Quelle, gefragt beim ersten Stempeln (ADR-0023). «Grenzfall» und «unklar» stehen in der App als solche, mit dem Abschnitt in `fakten.md` («Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk», «Take-away, Lieferung und Stände», «Handwerk: Metzgerei und Bäckerei»).
- **Zahlen in den Schlüsseloptionen** (Zielzeiten, Monate der Saison) sind Annahmen und heissen in der App «Richtwert» (ADR-0012).

### 4. Selbstkontrolle je Art

- **Der Kern bleibt** (`haccp`, nie schaltbar, ADR-0022 und E-02). Neu ist die Option `scope`: `simple` «einfach», `usual` «üblich», `full` «ausführlich». Standard «einfach» bis 9 Personen (`solo`, `small`), «üblich» ab 10, «ausführlich» für Produktionsküche und Spital und Heim. Der Umfang «Schlank» setzt «einfach».
- **Was der Umfang setzt:** nur Startwerte für Messpunkte, Aufgaben und Bericht, nie weniger, als das Recht verlangt (`fakten.md`, Abschnitt «Selbstkontrolle und HACCP»). «Einfach» schlägt nur die Messpunkte und Aufgaben der Art vor, legt keinen Lagerbereich ohne Gerät an und druckt einen kurzen Bericht. «Üblich» ist der heutige Plan (`STANDARD_TASKS`, `packages/core/src/modules/haccp/standard-plan.ts:22`). «Ausführlich» bringt dazu die Kontrollen für Cook & Chill (ADR-0015, «Später, als Auftrag»).
- **Neue Messarten**, an `TemperatureKindSchema` angehängt: `transport` (Transportbox, Stichprobe bei der Abfahrt, ADR-0027) und `thawing` (Auftauen mit Datum).
- **Vorschläge je Art**, bestätigt beim Einrichten oder in der ersten Karte «Welche Kühlgeräte hast du?»: Drehspiess, Auftauen und Restspiess am Abend (Döner); Fritteuse und Heisshalten (Imbiss); Transportbox (Pizza); Glacevitrine und Softeismaschine (Glace); Kaffeemaschine, Milchschäumer, Mühle und Milch kühl (Café); Händewaschen und Wasser am Stand (Stand und mobil); Röstpfanne (Marroni); Kühlraum Fleisch, Hackfleisch, Theke und Reifeschrank (Metzgerei).
- **Werte nur aus `fakten.md`** (Abschnitte «Selbstkontrolle und HACCP», «Take-away, Lieferung und Stände», «Handwerk: Metzgerei und Bäckerei»). Fehlt eine Quelle, etwa für die Glacevitrine, setzt der Betrieb den Grenzwert, und die App sagt «vom Betrieb festgelegt».
- Listen wie «Restspiess am Abend» und «Gebäck vom Tag» gehören zu `checklists` (AP-7); der Reinigungsplan bleibt im Kern (K-47).

### 5. Rezepte bleiben Kern und heissen am Stand «Angebot»

Allergene, Herkunft und Tierart entstehen aus dem Rezept und sind Pflicht (ADR-0008), darum bleibt `recipes` Kern. In der Gruppe «Stand und mobil» heisst der Bereich «Angebot» und zeigt zuerst die einfache Form: Name, Menge, Preis und Zutaten mit Allergenen («Marroni 100 g», «Marroni 200 g»). Kalkulation und Marge zeigt «Erweitert». Das Wort folgt der Gruppe, wie ADR-0015 es für «Mahlzeiten» und «Beleg» festhält.

### 6. Der Betriebskalender im Kern

- **Kern-Teil `calendar`** (ADR-0022), nie schaltbar: Selbstkontrolle, Kasse, Erinnerungen und Dienstplan brauchen ihn in jedem Betrieb.
- **Gespeichert:** `Business.calendar` (optional) mit `openWeekdays` und `seasons` (`{ name, from: 'MM-DD', to: 'MM-DD' }[]`, auch über den Jahreswechsel); dazu die Tabelle `closures` mit `syncFields`, `from` und `to` als Kalendertage in Europe/Zurich, `kind` (`closed_day` Ruhetag, `holidays` Betriebsferien) und `note`. Ohne Kalender ist jeder Tag offen, wie heute.
- **Ob ein Tag offen ist, wird berechnet, nie gespeichert** (ADR-0008): offen, wenn der Tag in einer Saison liegt oder keine Saison eingetragen ist, sein Wochentag offen ist und keine Schliessung ihn deckt. Ein Anlass (Punkt 8) öffnet seinen Tag auch an einem sonst geschlossenen Wochentag. Eine reine Funktion im Kern beantwortet das für «Heute», Selbstkontrolle, Tagesabschluss, Erinnerungen (ADR-0024), Bestellvorschlag und Dienstplan.
- **Ruhende Tage verlangen nichts:** keine Messung, keine fällige Aufgabe, keinen Tagesabschluss (`closing_open` nur an Öffnungstagen, ADR-0029), keine Einkaufsliste und keinen Bestellvorschlag. Der Bericht der Selbstkontrolle zeigt sie als «geschlossen» mit Grund, nicht als Lücke.
- **Ausnahme Geräte mit Ware:** Ein Lagerbereich kann «läuft in der Pause mit Ware» tragen, mit eigenem Abstand der Messung (Richtwert, vom Betrieb). Das gilt in Betriebsferien und Saisonpause, etwa für den Tiefkühler mit Glace über den Winter; ein einzelner Ruhetag verlangt auch dort nichts.
- **Nicht der Saisonbetrieb des L-GAV:** Die Saison sagt nur, wann der Betrieb offen ist. Ob er ein Saisonbetrieb im Sinn des L-GAV ist, hält `Business.seasonal` fest, gefragt in «Team und Zeit» und nur mit Quelle (ADR-0023; `fakten.md`, Abschnitt «Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk»).

### 7. Saisonabschluss und Saisonbeginn, geführt

Beide Abläufe rufen nur bestehende Befehle auf (Inventur, Abschreiber, Kassenbuch, Sicherung) und erzeugen die Ereignisse `season.closed` und `season.opened` (ADR-0005). Sie sind keine zweite Wahrheit.

- **Saison abschliessen:** (1) Inventur mit dem Zählblatt; (2) Ware über die Pause: jede Charge, die vor dem nächsten Saisonbeginn ihr Verbrauchsdatum erreicht, bekommt «verwenden», «abschreiben», «zurückgeben» oder «privat»; was hält, erscheint als «Lagerwert über die Pause»; (3) je Kühlgerät «ausgeschaltet und leer» oder «läuft weiter mit Ware»; (4) Kasse: Abschöpfung bis zum Bestand, der bleibt, ohne Minussaldo (ADR-0029); (5) Monatspaket des letzten Monats und Sicherung als Datei, weil die Daten nur auf diesem Gerät liegen (ADR-0006, ADR-0017); (6) Rückblick der Saison nur in «Erweitert».
- **Saison beginnen:** (1) Bewilligungen prüfen; abgelaufene stehen oben; (2) Hinweis «Frag dein kantonales Labor, wenn sich etwas geändert hat»; (3) Geräte reinigen und erste Messung, Aufgaben wieder fällig; (4) Preise mit «Preisänderung durchrechnen» prüfen (ADR-0016); (5) Aushilfen wieder aktiv; (6) Wechselgeld als Einlage ins Kassenbuch; (7) bei zwei Saisons: Angebot, Aufgaben und Messpunkte der neuen Saison an, die der alten aus.
- **Erinnerung:** «Saison beginnt» als Zeile in «Heute» und als Termin in der Kalenderdatei, Vorlauf als Richtwert (ADR-0024).

### 8. Der Standplatz ist eine Eigenschaft des Tages

- **Funktion `pitches`** im Modul `stands` (ADR-0022). Ein Standplatz (`Pitch`, Tabelle `pitches`) hat Name, Wochentage (Wochenplan), optional eine Saison und eine Notiz. Ein **Anlass (Stand)** ist ein Standplatz mit Datum von und bis, dazu eine Liste: Bewilligung, Strom und Wasser, Wechselgeld, Menge planen.
- **Kein zweiter Betrieb:** Lager, Kasse, Team und Angebot bleiben dieselben. «Ein zweiter Standort ist ein zweiter Betrieb» gilt weiter für einen zweiten Laden mit eigenem Lager; ein Standplatz ist kein Standort. Zwei Wagen gleichzeitig mit eigener Kasse sind zwei Betriebe, bis AP-24 mehrere Standorte bringt.
- **«Wo stehst du heute?»** steht oben in «Heute», vorbelegt aus Wochenplan oder Anlass; ein Tipp ändert es. Gespeichert wird nur, was vom Plan abweicht, als Einsatz (Tag, Standplatz, Tabelle `pitchDays`); zwei Einsätze an einem Tag sind zwei Zeilen.
- **Am Tagesabschluss** steht der Standplatz, für den er gilt, gespeichert wie die Grenzwerte an einer Messung (`packages/core/src/model/haccp.ts:32-44`), damit eine spätere Änderung des Plans die Geschichte nicht umschreibt. Verkäufe, Belege und Messungen bekommen ihn berechnet aus Tag und Einsatz; gespeichert an der Zeile nur bei zwei Einsätzen am Tag.
- **«Erweitert»:** Abrechnung je Anlass (Umsatz, Einkauf, Standgebühr als Beleg, Deckungsbeitrag) und «Wie viel brauchte ich letztes Mal».
- **Abgrenzung zum Catering:** Der Auftrag eines Caterings mit Personen, Menü und Preis pro Person bleibt in `dispatch` (ADR-0015). Der Anlass am Stand ist ein Ort und eine Zeit, an denen Gäste selbst kaufen. Das Glossar bekommt «Standplatz», «Anlass (Stand)» und «Auftrag (Catering)».

### 9. Bewilligungen mit Ablauf, ohne Auskunft

- **Funktion `permits`** im Modul `stands`. Eine Bewilligung (`Permit`, Tabelle `permits`) hat Titel, Behörde als Freitext, gültig ab, gültig bis (eine Meldung hat keinen Ablauf), optional einen Standplatz, eine Datei (Foto oder PDF im Dateispeicher wie Belege, ADR-0029) und den Vorlauf der Erinnerung (Richtwert 30 Tage).
- **Erinnern:** Zeile in «Heute» ab dem Vorlauf, Termin in der Kalenderdatei (ADR-0024), Übersicht beim Saisonbeginn. Abgelaufen heisst ruhig «abgelaufen», ohne Zinnober.
- **Keine Auskunft:** Randen sagt nicht, welche Bewilligung es braucht, und prüft keine. Der Satz in der App lautet: «Welche Bewilligungen du brauchst, sagen dir Gemeinde und Kanton.» Was die Recherche dazu gefunden hat, steht für die Doku in `fakten.md`, Abschnitt «Take-away, Lieferung und Stände», nicht in der App.
- `permits` braucht keinen Standplatz: Catering und Pop-up nutzen es auch ohne `pitches`.

### 10. Das Modul «Laden und Theke» für Metzgerei und Bäckerei

Modul `shop_counter` (ADR-0022) mit `preorders`, `counter_sales`, `packed_labels` (braucht `production`), `cutting` und `bake_plan` (braucht `production`, nutzt `dispatch`, `preorders`, `sales`). Gebaut in AP-18.

- **Vorbestellungen:** Abholtag, Verkaufsstelle, Gramm pro Person, Rüstliste; Name und Telefon der Kundschaft mit Löschfrist (E-05, Richtwert 30 Tage nach Abholung), keine Kundenkartei.
- **Verkauf nach Gewicht:** Die Waage rechnet und druckt; Randen nimmt die Tagessumme je Artikel in kg oder Stück, von Hand oder als Datei (Datei-Import ist keine Anbindung, ADR-0029), und bucht nach FEFO aus.
- **Etikett für Abgepacktes:** Zutatenverzeichnis, hervorgehobene Allergene, Herkunft je Charge, Nettomenge, Grundpreis, Datum; Nährwerte als Option. Was Pflicht ist, steht in `fakten.md`, Abschnitt «Handwerk: Metzgerei und Bäckerei».
- **Zerlegen:** ein Vorgang mit einem Abgang und vielen Eingängen im Lager-Ledger (ADR-0007); die Kosten werden nach dem Wert der Teilstücke verteilt, nicht gleich je kg.
- **Backplan:** aus Verkäufen, Bestellungen der Filialen und Vorbestellungen mit der Prognose aus AP-10; Retouren am Abend mit Verbleib («Vortag», im Teig, weitergegeben, Tierfutter, Biogas).
- **Filialen** laufen in Stufe 1 über das Gerät der Backstube; `dispatch` wird in AP-18 gebaut, falls es noch Platzhalter ist. Die Regelwerke GAV Bäckerei und GAV Fleisch regelt ADR-0023.

### 11. Eine Demo je Art

`demo.load` bekommt eine Art (`variant`). Jede Demo nennt ihre Funktionen ausdrücklich, statt alle einzuschalten (K-09). Der erste Bildschirm bietet «Erst ein Beispiel ansehen» für die gewählte Art an, wo es eines gibt (heute «Erst das Demo-Bistro ansehen», `messages.ts:89`).

| Demo | Art | Paket | Zeigt |
| --- | --- | --- | --- |
| Dönerstand Beispiel | `kebab` | AP-12 | Bons an der Theke, Drehspiess, Restspiess, Kasse mit Bargeld |
| Pizzakurier Beispiel | `pizza_delivery` | AP-12 | Lieferung, Fahrer:innen mit Stempeln und Fahrerkassen, Teig-Chargen |
| Imbiss Beispiel | `takeaway` | AP-12 | der schlanke Fall zu zweit |
| Kaffeebar Beispiel | `cafe` | AP-12 | Rezept je Getränk, Gebäck vom Tag, Aushilfen mit Stempeln |
| Saisonstand Beispiel | `chestnut_stand` | AP-12 | Marroni im Winter, Glace im Sommer, Standplätze, Bewilligungen, Saisonabschluss |
| Bistro Beispiel | `bistro` | besteht | bleibt, mit ausdrücklicher Liste der Funktionen |
| Tagesrestaurant Beispiel, Kantine Beispiel | `lunch`, `canteen` | AP-4 | Dienstplan, Stempeln, Abwesenheiten |
| Metzgerei Beispiel, Bäckerei Beispiel | `butcher`, `bakery` | AP-18 | Zerlegen, Backplan, Vorbestellungen, Etiketten |

Alle Namen, Adressen, Telefonnummern und Preise sind erfunden («Musterweg 12, 8000 Beispielstadt»).

### 12. Die kleinste Einrichtung

Eine Person am Marronistand bekommt: den Kern mit Saison «Marroni» (1.10. bis 31.3.), Selbstkontrolle «einfach» ohne Kühlgerät, das Angebot in einfacher Form, `cash_book` mit «nur Total» und bar (Bezahl-App nach Antwort), `vouchers`, einen festen Standplatz und eine Bewilligung. Auf dem iPhone: Heute · Lager · ＋ · Kasse · Mehr. Regel: Ist `cash_book` an und weder `menu_card` noch `ordering`, wird «Kasse» der vierte Tab. Ein Tag braucht 8 bis 9 Taps und 2 Beträge in unter 90 Sekunden (Ziel zum Messen): Wasser abhaken, Röstpfanne abhaken, Weggeworfen mit dem Mengen-Rad, Tagesabschluss mit Bar und Bezahl-App. Unsichtbar bleiben Speisekarte, Bestellen, Produktion, Menüplan, Küchenmonitor, Zahlen, Team, Stempeln, Lohn, Charge, Lagerbereich, Etikett, Person, PIN und Stückelung.

## Folgen

- **Abnahme von AP-17:** Der Marronistand ist in höchstens 10 Bildschirmen eingerichtet; ein Stand in der Pause hat keine offenen Zeilen; ein Imbiss zu zweit bleibt so schlank wie nach AP-1.
- **Migration:** Neue Felder (`Business.calendar`) sind optional, neue Tabellen (`closures`, `pitches`, `pitchDays`, `permits`) gelten in alten Sicherungen als leer (AP-0). Eine Sicherung vom 23.11.2026 kommt nach AP-17 zurück.
- **Am Stand:** Ein Tagesabschluss und ein Abschreiber müssen auch für einen früheren Tag ohne Umweg gehen, weil Kälte und Akku das iPhone am Stand abschalten können und dann zuerst auf Papier notiert wird. Den Bildschirm hält nur der Pass wach (ADR-0027). Die Texterkennung lädt die Person zu Hause (ADR-0032).
- **Flächen:** «Heute» (Standplatz, Bewilligungen, Saisonbeginn, ruhende Tage), Liste und Detail der Standplätze und Bewilligungen, Bericht der Selbstkontrolle mit geschlossenen Tagen, Kalenderdatei, Demo-Daten. Zahlen je Anlass nur in «Erweitert».
- **Doku:** Glossar (Betriebskalender, Saison, Standplatz, Anlass (Stand), Auftrag (Catering), Bewilligung, Angebot) und AGENTS.md. Foto oder PDF einer Bewilligung kommt auf demselben Weg wie ein Beleg (SE-06, SE-11, ADR-0029); die Zeilen in `nebenwirkungen.md` nennen dann auch die Bewilligung.

## Alternativen

- **Eine lange Liste mit Suche statt zwei Schritten:** verworfen. 24 Kacheln passen nicht auf ein iPhone, und eine Suche verlangt Tippen.
- **Döner und Pizza-Lieferdienst nur als Antwort beim Imbiss:** verworfen. Wer «Pizza-Lieferdienst» sucht, findet sich, und Produktion, Team und Messpunkte weichen ab. «Geliefert» bleibt trotzdem eine Antwort für jede Art mit Mitnehmen.
- **Saison und Kalender als Modul:** verworfen. Selbstkontrolle, Kasse und Erinnerungen brauchen ihn in jedem Betrieb, auch für Ruhetage und Betriebsferien.
- **Standplatz als zweiter Betrieb:** verworfen. Lager, Kasse und Team wären doppelt, und jede Fahrt an einen anderen Platz hiesse Ware umbuchen.
- **Bewilligungen als Teil von «Kasse und Belege»:** verworfen. Das Catering braucht Bewilligungen ohne Kasse.
- **Randen sagt, welche Bewilligung es braucht:** verworfen. Das hängt von Kanton, Gemeinde, Sortiment und Einrichtung ab; eine falsche Auskunft wäre schlimmer als keine.
- **Rezepte am Stand als eigenes Modul:** verworfen. Ohne Rezept gäbe es keine berechneten Allergene.

## Annahmen

- Eigene Arten für Döner und Pizza-Lieferdienst; Metzgerei als eigene Art in der Gruppe «Bäckerei und Metzgerei»; Schreibweise «Marroni».
- Die Teamgrösse zählt die Inhaberin oder den Inhaber und die Aushilfen mit.
- Die Monate der Saisons, die Zielzeiten und der Vorlauf von 30 Tagen sind Richtwerte ohne Quelle.
- Ein Anlass öffnet seinen Tag; ein einzelner Ruhetag verlangt auch bei Geräten mit Ware keine Messung.
- Der Saisonstand mit Marroni im Winter und Glace im Sommer ist ein Fall, den der Pilot bestätigen muss; sonst wird die Demo ein reiner Marronistand.
- Die Namen `KIND_GROUPS`, `pitchDays`, `closures` und `season.closed`, `season.opened` sind Claudes Wahl.

## Offen

- Ob das Saisonende als Betriebsschliessung bei der Lebensmittelkontrolle zu melden ist, und ob der L-GAV für Stände ohne Einrichtung für Gäste gilt (`fakten.md`, Abschnitt «Take-away, Lieferung und Stände», «Was offen bleibt»).
- Ein Messwert, der keine Temperatur ist (Anteil im Frittieröl): AP-17 entscheidet, ob er als Aufgabe mit Wert oder als eigene Messart kommt.
- Ob Lagerbereiche eigene Arten «Vitrine» und «Gerät» bekommen oder «Anderes» mit Namen genügt.
- Ob das Einrichten in unter 5 Minuten gelingt, misst AP-12 bei drei Testpersonen (beobachtet, nie gesendet).
