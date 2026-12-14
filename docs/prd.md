# Randen – Anforderungen an das Produkt (PRD)

## 1. Zweck und Stand

Stand: 29.11.2026, auf Albans Wunsch vom selben Tag; ergänzt am 30.11.2026 um das Bedienmuster ([ADR-0036](adr/0036-bedienmuster-fuenf-ziele-und-einstellungen.md)) und den Modus «Einfach» (W19). Product Owner: Alban Hyseni.

Randen ist die Ausgabe der Suite Onestrand für die Gastronomie und das Lebensmittelhandwerk: eine local-first PWA für iPhone, iPad und Web, die auf dem Gerät des Betriebs läuft. Dieses Dokument sagt, **was** Randen können soll und **warum**. Es fasst zusammen und ersetzt nichts:

| Frage | Wo |
| --- | --- |
| Wie wird gebaut, mit welchen Grenzen | Entscheide in [`adr/`](adr/README.md); die Entwürfe ADR-0022 bis ADR-0035 warten auf Albans Bestätigung |
| In welcher Reihenfolge, mit welcher Abnahme | Masterplan [`intern/ausbau.md`](intern/ausbau.md) (Arbeitspakete AP-0 bis AP-32, Entscheide E-01 bis E-34) |
| Was heute gebaut ist | [`plan.md`](plan.md) |
| Welche Fehler bekannt sind | [`fehler.md`](fehler.md) |
| Was das Recht verlangt | [`fakten.md`](fakten.md), jede Zahl mit Quelle |
| Wie Texte und Screens aussehen | [`regeln.md`](regeln.md), [`design.md`](design.md) |
| Albans Wünsche im Wortlaut | [`intern/auftraege/wuensche-2026-11.md`](intern/auftraege/wuensche-2026-11.md) (W1 bis W19) |

**Stand des Baus.** Gebaut ist das Werkzeug der Küche (Version 0.1.0 im Aufbau): Artikel, Lager mit Chargen und Ablauf, Rezepte mit Kalkulation, Preisänderung, Einkauf, Produktion und Menüplan, Speisekarte, Zahlen, Selbstkontrolle, Cockpit «Heute», 14 Betriebsarten mit 11 schaltbaren Funktionen, Drucken über PDF, Sicherung und ein Demo-Betrieb. Seit dem 29.11.2026 gilt das Bedienmuster mit fünf Zielen und den Einstellungen oben rechts (ADR-0036). Production läuft auf `main`, auch unter randen.onestrand.ch ([`previews.md`](previews.md)). **Vom Ausbau ist noch kein Arbeitspaket gebaut**; jede Zeile mit «geplant» in diesem Dokument ist nicht in der App. 33 bestätigte Befunde und 9 Befunde zur Gegenprüfung stehen in `fehler.md`, sechs davon mit hohem Risiko.

Markierungen in diesem Dokument: **gebaut** (in Production), **teilweise** (gebaut, mit offenem Teil oder Befund), **geplant AP-xx** (im Masterplan, nicht gebaut), **Stufe 2** (braucht einen Server und Albans JA), **Vorschlag** (noch ohne Paket oder Bestätigung).

## 2. Problem

Lebensmittelbetriebe in der Schweiz arbeiten mit wenig Marge, wenig Zeit und viel Papier:

1. **Personal ist der grösste Kostenblock und schwer zu finden.** Personal macht rund die Hälfte des Umsatzes aus, Waren gut ein Viertel ([`fakten.md`](fakten.md), «Kennzahlen › Übliche Grössen in der Schweiz»; gerundete Angaben des Branchenverbands). Den Mangel an Fachkräften nennt Albans Auftrag als zweite grosse Sorge; eine Zahl dazu steht noch nicht in `fakten.md`. Kleine Betriebe arbeiten darum mit vielen Aushilfen im Stundenlohn, deren Zeit erfasst und abgerechnet werden muss.
2. **Warenkosten steigen still.** Ein teurerer Einkaufspreis frisst die Marge mehrerer Gerichte, ohne dass es jemand merkt. Was weggeworfen wird, kostet doppelt; die Gastronomie verursacht einen erheblichen Teil der vermeidbaren Lebensmittelverluste («Food Waste in der Gastronomie › Mengen»).
3. **Papierkram mit Pflicht.** Selbstkontrolle und HACCP sind Pflicht jedes Betriebs («Selbstkontrolle und HACCP › Was das Recht verlangt»). Die Arbeitszeit jeder Person ist mit Beginn, Ende und Pausen zu erfassen und monatlich zu unterschreiben; fehlt sie bei einer Kontrolle, drohen Strafen («Arbeit und Zeit › Erfassungspflicht und Inhalt»). Wer viel Bargeld hat, braucht ein Kassenbuch mit täglichem Kassensturz und ohne Minussaldo, sonst schätzt die Steuerverwaltung («Buchführung, Kasse und Mehrwertsteuer › Kassenbuch und Kassensturz»). Allergene und die Herkunft von Fleisch müssen auch bei Bestellungen per Telefon oder Website vorliegen («Take-away, Lieferung und Stände › Allergene und Information bei Bestellungen auf Distanz»).
4. **Kein Überblick.** Viele Wirt:innen haben kein Dashboard, zählen Quittungen und Ware von Hand und wissen erst mit der Abrechnung der Treuhand, wie der Monat war (W8).
5. **Keine Zeit für Software.** In der Stosszeit am Mittag und am Abend hat niemand die Hand frei für ein Formular. Software, die mehr Arbeit macht, als sie abnimmt, wird nach einer Woche nicht mehr geöffnet. Viele Funktionen schrecken ab (W19).

Randen gewinnt nur, wenn es Arbeit abnimmt: ein Foto oder ein Tipp statt eines Formulars, und Randen zählt, was heute von Hand gezählt wird.

## 3. Zielgruppen und Personas

### 3.1 Betriebe, in der Reihenfolge, in der Randen sie bedient

| Nr. | Betrieb | Betriebsart | Typisch | Braucht zuerst |
| --- | --- | --- | --- | --- |
| P1 | Imbiss zu zweit (**erste Kunden**) | `takeaway` | Burger, Bratwurst, Pommes über die Theke; kauft im Cash & Carry ein | Kern, Speisekarte mit Allergenen, Küchenmonitor an der Theke, Kasse und Belege; nichts von Team und Zeit |
| P2 | Dönerstand (**erste Kunden**) | `kebab` | wenige Gerichte, viele Varianten, Aushilfen, Ziel 3 Minuten pro Bon | Varianten mit Tierart und Allergenen, Drehspiess und Auftauen in der Selbstkontrolle, Restspiess am Abend, Kasse mit Bargeld |
| P3 | Pizza-Lieferdienst (**erste Kunden**) | `pizza_delivery` | Telefon, Website, Plattformen; Lieferung mit versprochener Zeit; Fahrer:innen | Bons mit Lieferung, Fahrerkasse, Teig als Produktion, Stempeln für Fahrer:innen |
| P4 | Kaffeebar am Bahnhof (**erste Kunden**) | `cafe` | Schlange am Morgen, viel zum Mitnehmen, Gebäck zugekauft | Rezept je Getränk (Espresso in g, Milch in ml, Becher), Maschine und Milch in der Selbstkontrolle, Gebäck vom Tag, Aushilfen |
| P5 | Stände und Saison | `chestnut_stand`, `ice_cream`, `food_truck`, `market_stall`, `kiosk`, `popup` | eine Person, oft nur Bargeld, kein WLAN, wenig Akku, Bewilligung mit Ablauf, monatelange Pause | die kleinste Einrichtung: ein Tag in 8 bis 9 Taps |
| P6 | Handwerk | `butcher`, `bakery` | Produktion, Theke, Verkauf nach Gewicht, Vorbestellungen, vorverpackte Ware, Nachtarbeit, eigener GAV | Zerlegen, Backplan, Etiketten, Vorbestellungen |
| P7 | Restaurant und Hotel | `bistro`, `restaurant`, `lunch`, `hotel` | Brigade, Mise en place, Karte und Tagesmenü | Rezepte, Produktion, Dienstplan, Stempeln |
| P8 | Gemeinschaftsgastronomie | `canteen`, `mensa`, `care`, `school` | Menülinien, Mahlzeiten zählen, 10 bis 40 Mitarbeitende | Menüplan, Selbstkontrolle «ausführlich», Dienstplan, Abwesenheiten |
| P9 | Catering und Produktion | `catering`, `central_kitchen` | Auslieferung an Aussenstellen und Anlässe | Produktion, Auslieferung, Etiketten |

23 Betriebsarten in 7 Gruppen und «Anderer Betrieb» (ADR-0031; heute gebaut: 14). Die Startfunktionen je Art stehen im Masterplan, Abschnitt 2.13.

### 3.2 Rollen im Betrieb

Rollen sind Rollenprofile aus Rechten, aus Vorlagen kopiert und anpassbar (ADR-0034, W16). Heute speichert Randen eine Rolle je Person, prüft sie aber nicht; Rollenprofile sind **geplant AP-2**.

| Rolle | Will vor allem | Sieht nie (Vorlage) |
| --- | --- | --- |
| Inhaber:in | wissen, wie es steht, und nichts vergessen, was Pflicht ist | – (sieht alles, festes Profil) |
| Geschäftsführung, Manager:in | mehrere Betriebe führen, mit oder ohne Löhne | Löhne, wenn das Recht fehlt («Manager:in ohne Löhne») |
| Küchenchef:in | Wareneinsatz, Produktion, Selbstkontrolle, Team der Küche | Löhne, Kassenstand |
| Schichtleitung | die Schicht führen, Zeiten korrigieren | Zahlen, Löhne |
| Köch:in | Messungen, Aufgaben, Rezepte, Pass | Wareneingang buchen, Belege, Kasse, Zahlen |
| Service, Verkauf | Bons erfassen, Allergene nachschlagen, Reinigung abhaken | Lager, Einkauf, Zahlen, Löhne |
| Einkauf | Ablauf, Bestellvorschlag, Wareneingang, Belege | Bons, Speisekarte, Zahlen |
| Fahrer:in | eigene Lieferungen und Schicht | Lager, Rezepte, Kasse des Betriebs |
| Aushilfe | eigene Schicht, Aufgaben, Allergene, stempeln | alles Übrige |
| Lernende:r | wie Aushilfe, mit Jugendschutz im Dienstplan | alles Übrige |

## 4. Ziele und Nicht-Ziele

### 4.1 Ziele

| Nr. | Ziel | Gemessen an |
| --- | --- | --- |
| Z-1 | Die ersten Kunden (P1 bis P4) führen ihren Tag mit Randen, ohne Schulung | Einrichten unter 5 Minuten, jede tägliche Handlung unter 10 Sekunden (Abschnitt 9) |
| Z-2 | Jeder Betrieb sieht jeden Tag ohne Zutun, wie es steht: Umsatz, Ware, Personal, Kasse | höchstens fünf Zahlen in «Heute», jede mit Quelle oder «fehlt» |
| Z-3 | Pflichten sind erledigt statt verwaltet: Selbstkontrolle, Allergene, Arbeitszeit, Kassenbuch | Bericht für die Kontrolle, Monatsblatt und Tagesabschluss entstehen aus der täglichen Arbeit |
| Z-4 | Bestellungen von Gästen kommen als Bon auf den Bildschirm und gehen mit einem Tipp hinaus (W1, W13) | Bon unter 10 Sekunden, offline auf einem iPad |
| Z-5 | Am Monatsende liegt ein Paket für die Treuhand bereit, ohne Quittungen zu zählen (W8) | Monatspaket mit einem Tipp; jeder Franken zählt einmal |
| Z-6 | Jede Küche wählt ihre Komplexität, bis zur einzelnen Option; jede Rolle sieht ihren Arbeitsplatz | keine Spur einer ausgeschalteten Funktion oder einer Stufe «nichts» (Test) |
| Z-7 | **Wer viele Funktionen scheut, beginnt im Modus «Einfach»** (W19): drei bis vier grosse Handlungen, sonst nichts | alles Tägliche zusammen unter einer Minute |
| Z-8 | Die Daten des Betriebs bleiben beim Betrieb | keine Anfrage an fremde Herkunft (Test der CSP und der Nebenwirkungen) |

### 4.2 Nicht-Ziele

- **Keine Anbindung an Kasse, Plattformen, Lieferanten, Waage oder Buchhaltung** (ADR-0011). Bestellungen verschickt die Person selbst; Dateien bringt sie selbst (Datei-Import ist keine Anbindung, E-18).
- **Kein Kassensystem, keine Buchhaltung, keine MWST-Abrechnung, kein Archiv** (ADR-0029). Randen ist ein Vorsystem; massgebend bleiben Belege und Treuhand. Kein Beleg für Gäste.
- **Keine Lohnabrechnung**, nur ein Export für die Treuhand (E-15).
- **Kein Server in Stufe 1**, ausser dem Vermittler, der nur den verschlüsselten Handschlag der Kopplung weiterreicht (ADR-0033, E-28). Kein Konto, kein Sync, kein Push.
- **Keine Aufrufe von Sprachmodellen oder fremden KI-Diensten**; erkannt wird nur auf dem Gerät (ADR-0032).
- **Kein Tracking**: keine Analytics, keine fremden Schriften oder Skripte, keine Ortung von Personen, keine Ranglisten von Mitarbeitenden.
- Keine Kundenkartei (E-05), keine Speisekarte im Netz in Stufe 1 (AP-23, Stufe 2).

## 5. Leitsätze

1. **Erledigt statt verwaltet.** Ein Foto oder ein Tipp ersetzt das Formular. Vorgaben statt Fragen, Rückgängig statt Rückfrage, wo eine Gegenbuchung billig ist.
2. **Jede Küche wählt ihre Komplexität** (ADR-0015, ADR-0022): Kern, Module, Funktionen, Optionen; dazu die Ansicht je Gerät in drei Stufen «Einfach», «Normal», «Erweitert» (W19, Vorschlag). Ausschalten blendet nur aus; die Daten rechnen weiter.
3. **Local-first** (ADR-0003, ADR-0006): Alles läuft offline auf dem Gerät. Ausnahmen sind eng begrenzt und je mit eigenem ADR: Bons über die Kopplung im WLAN des Betriebs (ADR-0028), gefilterte Lesekopien auf Handys der Mitarbeitenden (ADR-0034), der Vermittler für den Handschlag (ADR-0033).
4. **Recht nur mit Quelle** (ADR-0012): Jede Zahl aus Hygiene, Arbeitsrecht, Steuer und Buchführung steht zuerst in `fakten.md`; in der App heisst sie «Richtwert» und der Betrieb kann sie ändern. Ohne Quelle keine Zahl.
5. **Ruhig** (ADR-0009, `regeln.md`): Namen wie bei einer Schweizer Privatbank, keine Ausrufezeichen, kein Lob, keine Zähler als Köder; Farbe nie ohne Wort. Ehrlich bei Lücken: «Preis fehlt» statt einer schönen Zahl (ADR-0008).
6. **Ein Bedienmuster** (S-26, ADR-0036, gebaut): fünf Ziele «Heute · Lager · ＋ Erfassen · Rezepte · Mehr», «＋ Erfassen» in der Mitte, Einstellungen über das Zahnrad oben rechts; iPad und Web zeigen dieselben fünf Ziele als Leiste an der Seite. Jeder Screen geht durch die zehn Prüfpunkte in `regeln.md`, Abschnitt J.
7. **Pflicht ist an nichts gebunden:** Selbstkontrolle, Allergene, Rezepte, Kalender, Sichern, Zurückholen und Löschen gehören zum Kern und lassen sich nie ausschalten (E-02).
8. **Jede Rolle sieht ihren Arbeitsplatz** (W14, W16). Auf einem gemeinsamen Gerät ist das ein Sichtschutz, und die App sagt das.
9. **Schweiz zuerst:** CHF in Rappen, Arbeitsgesetz, L-GAV und die GAV von Bäckerei und Fleisch, kantonale Feiertage, Lernende, Militär- und Zivildienst.

## 6. User Stories

Format: «Als <Rolle> will ich …, damit …». Jede Abnahme ist prüfbar, durch Test oder Messung. «Stand» nach Abschnitt 1.

### 6.1 Einrichten, Baukasten und Bedienung (Kern)

| Nr. | Story | Abnahme | Stand |
| --- | --- | --- | --- |
| US-01 | Als Inhaber:in eines Imbisses will ich beim Einrichten nur wenige Fragen beantworten, damit Randen danach nur zeigt, was ich brauche | Höchstens 11 Bildschirme, je unter 20 Sekunden, zusammen unter 5 Minuten; ein Imbiss zu zweit sieht danach nichts von Team, Stempeln und Dienstplan | teilweise: Einrichten mit 14 Arten gebaut; 23 Arten in zwei Schritten geplant AP-17, Fragen «Dein Team» AP-1 und AP-3 |
| US-02 | Als Inhaber:in will ich jede Funktion und ihre Optionen unter «Einstellungen › Funktionen» schalten, damit Randen mit meinem Betrieb wächst | Eine ausgeschaltete Funktion hinterlässt keine Spur in Leiste, «Heute», «＋ Erfassen», Suche und Listen (Test); ihre Daten bleiben; ein alter Betrieb und eine alte Sicherung bestehen die Tests | teilweise: 11 Funktionen schaltbar; Katalog mit Modulen, Optionen und Umfang «Schlank», «Üblich», «Alles» geplant AP-1 |
| US-03 | Als Inhaberin eines Marronistands, die viele Funktionen abschrecken, will ich eine Ansicht «Einfach», damit ich nur sehe, was heute zu tun ist | Drei Stufen der Ansicht je Gerät; «Heute» zeigt drei bis vier grosse Handlungen je Betriebsart (Dönerstand: Temperatur, Beleg fotografieren, Weggeworfen, Kasse zählen), keine Kennzahlen, keine Listen; höchstens ein Pflichtfeld je Handlung; die fünf Ziele bleiben; alles Tägliche zusammen unter einer Minute (gemessen) | Vorschlag (W19, zur Bestätigung); baut auf AP-1 |
| US-04 | Als Aushilfe will ich auf iPhone, iPad und am Computer dieselben fünf Ziele finden, damit ich mich nicht neu zurechtfinden muss | Genau fünf Ziele in jedem Rahmen; Einstellungen über das Zahnrad oben rechts; jede Seite in vier Ansichten ohne seitliches Scrollen | gebaut (ADR-0036) |
| US-05 | Als Inhaber:in will ich Randen erst an einem Beispiel ansehen, damit ich weiss, worauf ich mich einlasse | «Erst ein Beispiel ansehen» lädt eine Demo der gewählten Art; «Demo-Daten entfernen» löscht nur Demo-Daten | teilweise: ein Demo-Betrieb gebaut (Befund F-25, hoch, AP-0); Demos Döner, Pizza, Imbiss, Kaffeebar, Saisonstand geplant AP-12 |

### 6.2 Heute, Lager, Artikel und Einkauf (Kern, Modul Einkauf)

| Nr. | Story | Abnahme | Stand |
| --- | --- | --- | --- |
| US-10 | Als Köch:in will ich am Morgen sehen, was heute abläuft, fällig ist und gemessen werden muss, damit nichts verfällt und keine Messung fehlt | «Heute» zeigt zuerst, was zu tun ist, dann die Zahlen; Ware über dem Verbrauchsdatum heisst «Nicht mehr verwenden» und wird nie verkocht | teilweise: gebaut; «Heute» wechselt um Mitternacht nicht (F-27, AP-0) |
| US-11 | Als Einkauf will ich eine Lieferung an der Tür buchen, damit Bestand, Charge und Preis stimmen | Wareneingang mit Kontrolle an der Tür; jede Mengenänderung als Bewegung im Lager-Ledger (ADR-0007); Toast nennt Chargen und Betrag | teilweise: gebaut; Rundung beim Buchen «als Betrag» (F-04) |
| US-12 | Als Köch:in will ich Weggeworfenes mit zwei Tipps abschreiben, damit der Abschreiber in Franken stimmt | Abschreiber nach Art und Grund, Mengen-Rad; erscheint in «Zahlen» | teilweise: Abschreiber gebaut; Mengen-Rad geplant AP-9 |
| US-13 | Als Inhaber:in eines Imbisses, der im Cash & Carry einkauft, will ich eine Einkaufsliste und den Einkauf mit Beleg, damit ich nicht doppelt tippe | Markt von Hand anlegen; Einkaufsliste; Einkauf im Markt mit Beleg, der aufgehen muss | teilweise: gebaut; ein Markt lässt sich nur über die Demo anlegen (F-07, hoch, AP-0) |
| US-14 | Als Einkauf will ich Lieferschein oder Kassenzettel fotografieren, damit ich ihn nicht abtippe | Texterkennung auf dem Gerät; ein Kassenzettel mit bekannten Artikeln in unter 30 Sekunden gebucht; Kamera nur nach Tipp, sonst Datei oder Eintippen | geplant AP-9 (wartet auf E-17) |
| US-15 | Als Inhaber:in will ich Artikel, Lieferanten, Preislisten, Rezepte und Mitarbeitende aus einer Tabelle einlesen, damit der Start schnell geht | Vorlage, Vorschau, Liste der Fehlerzeilen; ein neuer Betrieb ist in 15 Minuten eingerichtet; ein Import setzt Allergene nie auf «keine» | geplant AP-9; «Mehrere auf einmal» gebaut mit Befund F-06 (hoch, AP-0) |

### 6.3 Rezepte, Allergene und Speisekarte (Kern, Modul Speisekarte und Gäste)

| Nr. | Story | Abnahme | Stand |
| --- | --- | --- | --- |
| US-20 | Als Küchenchef:in will ich Wareneinsatz und Marge je Gericht sehen, damit ich richtig kalkuliere | Berechnet, nie gespeichert (ADR-0008); fehlt ein Preis, steht «Preis fehlt» statt einer Zahl | teilweise: gebaut; Marge erscheint trotz fehlendem Preis als sichere Zahl (F-13) |
| US-21 | Als Inhaber:in will ich sehen, was ein neuer Einkaufspreis mit meinen Gerichten macht, damit ich die Karte rechtzeitig anpasse | Wareneinsatz vorher und nachher je Gericht; nichts wird gespeichert (ADR-0016); im Cockpit eine ruhige Zeile «Einkaufspreis gestiegen» | teilweise: Durchrechnen gebaut; Zeile im Cockpit geplant AP-10 |
| US-22 | Als Service will ich die Allergene jedes Gerichts nachschlagen, damit ich Gäste richtig informiere | Allergenliste und Aushang aus den Rezepten; ein Rezept ohne Zutaten oder ein Import ist nie «allergenfrei» oder «vegan» | teilweise: gebaut; Befunde F-06 (hoch), F-11, F-12 in AP-0; Allergene ziehen in den Kern in AP-1 |
| US-23 | Als Dönerstand will ich «Döner Kalb, scharf, ohne Zwiebeln, mitnehmen» bonieren, damit Allergene, Tierart und Kosten je Variante stimmen | In unter 5 Sekunden boniert; eine Sauce mit Sesam ändert die Deklaration; Poulet statt Kalb ändert die Tierart | geplant AP-14 |
| US-24 | Als Inhaber:in will ich eine Speisekarte aus den Rezepten, die Gäste im Vollbild ansehen, damit sie Allergene selbst filtern | Karten mit Abschnitten, Preisen, Fotos; Gästeansicht mit Filter; Export als HTML-Datei ohne Skript | gebaut (ADR-0018) |
| US-25 | Als Kaffeebar will ich aus der Karte oder dem Tagesmenü ein Bild für soziale Netzwerke und den Aushang, damit ich ohne Grafikprogramm werbe | Bild in 1:1, 9:16 und A4 in unter 30 Sekunden; Allergene berechnet, Lücken benannt; keine Anbindung | geplant AP-11 |

### 6.4 Küche (Modul Küche)

| Nr. | Story | Abnahme | Stand |
| --- | --- | --- | --- |
| US-30 | Als Köch:in will ich eine Produktion mit Charge und Etikett buchen, damit Ablauf und Herkunft der Eigenproduktion stimmen | Produktionslauf bucht Zutaten nach FEFO ab und eine Charge zu; Etikett 80 mm | teilweise: gebaut; Code des Etiketts weicht nach Verschieben ab (F-19) |
| US-31 | Als Küchenchef:in einer Kantine will ich die Woche planen und Reste verwerten, damit weniger weggeworfen wird | Menüplan mit Linien und Allergenen je Tag, «Woche füllen», Bedarf je Tag ohne abgelaufene Ware | gebaut; der Wochenbedarf zählt seit 14.12.2026 nur Ware, die am geplanten Tag noch verwendbar ist (F-16 behoben) |
| US-32 | Als Produktionsküche will ich Auslieferungen mit Lieferschein und Etikett, damit Aussenstellen wissen, was kommt | Auftrag, Lieferschein, Etikett | geplant (heute Platzhalter), spätestens AP-18 |

### 6.5 Küchenmonitor (Modul Küchenmonitor)

| Nr. | Story | Abnahme | Stand |
| --- | --- | --- | --- |
| US-40 | Als Service an der Theke will ich eine Gästebestellung mit Kacheln erfassen, damit sie sofort in der Küche ist | Bon in unter 10 Sekunden; Abholnummer je Geschäftstag ab 1; Abgabe «hier», «mitnehmen», «Lieferung» setzt den MWST-Satz; läuft ohne Netz | geplant AP-13 |
| US-41 | Als Köch:in am Pass will ich, dass ein neuer Bon aufleuchtet und mit einem Tipp weitergeht, damit ich in der Stosszeit nichts übersehe | Rahmen leuchtet höchstens dreimal pro Sekunde, höchstens 5 Sekunden; bei «Bewegung reduzieren» nur das Wort «Neu»; Rückgängig 5 Sekunden, Zurückholen 15 Minuten; «über Zeit» mit Wort und Symbol | geplant AP-13 |
| US-42 | Als Köch:in will ich die Summe aller offenen Positionen sehen, damit ich in einem Zug vorbereite | Leiste «Alles offen», etwa «7 Döner, davon 3 ohne Zwiebeln» | geplant AP-13 |
| US-43 | Als Pizza-Lieferdienst will ich Adresse, versprochene Zeit, Fahrer:in und Zahlart am Bon, damit die Lieferung pünktlich und richtig bezahlt ankommt | Adresse und Telefon am Ende des Geschäftstags gelöscht; nie in Ereignissen; keine Ortung der Fahrer:innen | geplant AP-13; wartet auf E-05 |
| US-44 | Als Service will ich den Allergie-Hinweis eines Gastes so auf den Bon schreiben, dass er in der Küche nicht untergeht | Allergie-Hinweis gross, mit Symbol und dem Wort «Allergie», nie Farbe allein | geplant AP-13 |
| US-45 | Als Inhaber:in eines Lieferdiensts will ich Theke und Ofen auf zwei Geräten, damit Bons nicht hin- und hergetragen werden | Einmal per QR-Code gekoppelt, danach verbinden sich die Geräte selbst, sobald Randen auf beiden offen ist; Bons gehen nur im WLAN des Betriebs; kein fremder Dienst; «Versuch», bis Alban die Messung auf echten Geräten abnimmt | geplant AP-19, Teile 1 und 2 |

### 6.6 Kasse und Belege (Modul Kasse und Belege)

| Nr. | Story | Abnahme | Stand |
| --- | --- | --- | --- |
| US-50 | Als Inhaber:in eines Dönerstands will ich am Abend die Kasse zählen und abschliessen, damit ich weiss, ob es stimmt | Tagesabschluss in unter einer Minute; Differenz ruhig mit Vorzeichen und Wort, nie in Zinnober; kein Minussaldo; ein Abschluss je Geschäftstag, nie gelöscht, nur korrigiert | geplant AP-16 |
| US-51 | Als Einkauf will ich einen Beleg fotografieren und mit einem Schritt buchen, damit Ausgabe, Wareneingang und Barausgabe zugleich stimmen | Ein Befehl bucht alle drei; die Antwort nennt den Betrag und den Teil an Lager; das Original bleibt als Datei mit Prüfsumme; Randen sagt nie, das Papier dürfe weg | geplant AP-16 (E-08) |
| US-52 | Als Inhaber:in will ich am Monatsende ein Paket für meine Treuhand, damit ich keine Quittungen mehr zähle | ZIP mit Übersicht als PDF, CSV für Belege, Kassenbuch, Tagesabschlüsse und Lohn, Dateien der Belege und `LIESMICH.txt`; jeder Franken zählt einmal (Test); Nachträge statt Änderungen | geplant AP-16 |
| US-53 | Als Fahrer:in will ich mein Wechselgeld und meine Abrechnung am Schichtende, damit meine Kasse aufgeht | Fahrerkasse mit Wechselgeld und Abrechnung; keine Auswertung je Person | geplant AP-16 |
| US-54 | Als Inhaber:in mit einer Kasse will ich deren Tagesabschluss als Datei einlesen, damit ich nicht abtippe | Zuordnung der Spalten einmal; eine schon gelesene Datei wird erkannt | geplant AP-10 (E-18) |

### 6.7 Team und Zeit (Modul Team und Zeit)

| Nr. | Story | Abnahme | Stand |
| --- | --- | --- | --- |
| US-60 | Als Inhaber:in will ich jeder Person eine Rolle aus einer Vorlage geben, damit sie nur sieht, was sie braucht | Rollenprofile mit Stufen «nichts», «sehen», «bedienen», «verwalten» und sieben heiklen Rechten; niemand vergibt ein Recht, das er nicht hat; mindestens eine Inhaberin oder ein Inhaber bleibt (Eigenschaftstest); Vorschau «So sieht Randen für diese Rolle aus» | geplant AP-2, Teil 1 |
| US-61 | Als Inhaber:in mit zwei Betrieben will ich eine Manager:in ohne Einblick in die Löhne, damit Löhne vertraulich bleiben | Lohn sieht nur, wer «Löhne sehen» hat, auch als Summe der Personalkosten (Test je Vorlage) | geplant AP-2, Teil 1 |
| US-62 | Als Aushilfe will ich mit Vorname und PIN in zwei Taps ein- und ausstempeln, damit meine Stunden stimmen | Stempelung unter 5 Sekunden, offline; Gerätemodus «Stempeluhr» im Vollbild; Pausen werden gestempelt; kein Foto, keine Ortung | geplant AP-3 |
| US-63 | Als Schichtleitung will ich eine vergessene Stempelung mit Grund korrigieren, damit nichts überschrieben wird | Korrektur ist eine neue Buchung mit Grund und Person; Hinweis am nächsten Tag; zurückgestellte Uhr wird gemeldet | geplant AP-3 |
| US-64 | Als Mitarbeiter:in will ich mein Monatsblatt unterschreiben und meine Daten jederzeit sehen, damit ich weiss, was gilt | Monatsblatt = Summe der Tage = Saldo; Schicht über Mitternacht und Zeitumstellung getestet; «Meine Daten» als PDF und CSV | geplant AP-3, AP-6 |
| US-65 | Als Küchenchef:in eines Restaurants will ich die Woche planen und die Regeln kennen, damit der Plan dem Gesetz entspricht | Verstoss gegen eine belegte Regel zeigt Hinweis und Quelle; Plan für 10 Personen in unter 10 Minuten; Teilen als PDF, Bild und Kalenderdatei | geplant AP-4 |
| US-66 | Als Inhaber:in will ich Ferien, Krankheit und Feiertage im Saldo, damit Abwesenheiten richtig zählen | Nur Art, Datum und Grad, nie eine Diagnose; andere sehen nur «abwesend»; Feiertage je Kanton mit Quelle | geplant AP-5 (E-16) |
| US-67 | Als Inhaber:in will ich Stunden, Zuschläge und Abwesenheiten als Datei für die Treuhand, damit der Lohn ohne Abtippen entsteht | Summe im Export = Summe der Monatsblätter; keine AHV-Nummer, Adresse oder Geburtsdatum | geplant AP-6 |
| US-68 | Als Fahrer:in will ich meinen Plan und meine Lieferungen auf meinem Handy, damit ich nicht am iPad des Betriebs nachsehen muss | Einladung per QR-Code; gefilterte Lesekopie nach Rechten; nie Löhne, Margen, Kasse oder Stunden anderer; Profil läuft ohne Verlängerung ab (Richtwert 30 Tage); Sperren durch die Inhaberin; freiwillig | geplant AP-19, Teil 3, mit AP-2, Teil 3 (Lieferadressen nach E-05 und E-33) |

### 6.8 Selbstkontrolle (Kern und Modul Selbstkontrolle)

| Nr. | Story | Abnahme | Stand |
| --- | --- | --- | --- |
| US-70 | Als Köch:in will ich Temperaturen messen und Reinigung abhaken, damit die Selbstkontrolle stimmt | Richtwerte aus `fakten.md`, Massnahme bei Abweichung; Bericht für die Kontrolle mit Druck | gebaut |
| US-71 | Als Dönerstand will ich Drehspiess, Auftauen und Restspiess vorgeschlagen bekommen, damit meine Selbstkontrolle zu meinem Produkt passt | Messpunkte und Aufgaben je Betriebsart als Vorschlag; Umfang «einfach» bis 9 Personen | geplant AP-17 |
| US-72 | Als Service will ich die Liste «Schliessen» am Abend abhaken, damit nichts vergessen geht | Öffnen, Schliessen, Mise en place als wiederkehrende Listen; «Schliessen» in unter 30 Sekunden | geplant AP-7 |
| US-73 | Als Inhaber:in will ich Hygieneschulungen nachweisen, damit ich bei der Kontrolle belegen kann, dass mein Team geschult ist | Datum, Thema, wer instruiert, wer teilnimmt, Bestätigung per PIN; erscheint im Bericht der Selbstkontrolle | geplant AP-7 |
| US-74 | Als Köch:in der Abendschicht will ich der Morgenschicht etwas übergeben, damit nichts verloren geht | Übergabe-Logbuch zwischen Schichten, offene Punkte in «Heute» | geplant AP-7 |

### 6.9 Zahlen (Modul Zahlen)

| Nr. | Story | Abnahme | Stand |
| --- | --- | --- | --- |
| US-80 | Als Inhaber:in will ich Einkauf, Wareneinsatz, Abschreiber, Budget und Break-even sehen, damit ich weiss, wo das Geld bleibt | Übersicht mit Zeitraum; Antwort zuerst, dann Diagramm, dann Tabelle; Lücken benannt | gebaut |
| US-81 | Als Inhaber:in will ich Verkäufe je Gericht erfassen, damit Margen und Menu-Engineering rechnen | Seiten statt «Nicht gefunden» | geplant AP-0 (F-30) |
| US-82 | Als Inhaber:in will ich Personal und Ware in einer Zahl, damit ich die grössten Kosten zusammen sehe | Personal- und Warenkosten mit Formeln aus `fakten.md`; nur mit den Rechten «Zahlen und Margen sehen» und «Löhne sehen»; «Lohn fehlt» statt einer Zahl; Prognose nach Wochentag als offene Regel | geplant AP-10 |

### 6.10 Stände, Saison, Laden und Theke

| Nr. | Story | Abnahme | Stand |
| --- | --- | --- | --- |
| US-90 | Als Marronistand allein will ich meinen Tag in wenigen Taps erledigen, damit Randen mich am Stand nicht aufhält | Eingerichtet in höchstens 10 Bildschirmen; ein Tag mit 8 bis 9 Taps und 2 Beträgen, unter 90 Sekunden | geplant AP-17 |
| US-91 | Als Glacestand will ich Saison und Pause im Betriebskalender, damit Randen in der Pause nichts verlangt | Ein Stand in der Pause hat keine offenen Zeilen; Saisonabschluss und -beginn geführt | geplant AP-17 |
| US-92 | Als Foodtruck will ich Standplätze und Bewilligungen mit Ablauf, damit ich keine Bewilligung verpasse | «Wo stehst du heute?»; Bewilligung mit Ablauf und Datei; Erinnerung | geplant AP-17, AP-8 |
| US-93 | Als Metzgerei will ich ein Stück zerlegen und die Kosten nach Wert verteilen, damit das Filet richtig kalkuliert ist | Filet kostet je kg mehr als gleich verteilt (Test) | geplant AP-18 |
| US-94 | Als Bäckerei will ich einen Backplan aus Verkäufen und Vorbestellungen und Retouren mit Verbleib, damit weniger übrig bleibt | Retoure wird «Vortag» oder Teig statt verloren; Vorbestellung mit Name und Telefon und Löschfrist | geplant AP-18 (E-05) |
| US-95 | Als Metzgerei will ich Etiketten für abgepackte Ware, damit die Pflichtangaben stimmen | Etikett eines Rindshackfleischs trägt die Pflichtangaben aus `fakten.md` | geplant AP-18 |

### 6.11 Dokumente, Daten und Erinnerungen (Kern)

| Nr. | Story | Abnahme | Stand |
| --- | --- | --- | --- |
| US-100 | Als Inhaber:in will ich jede Seite drucken oder sichern, auch in der installierten App auf dem iPhone | Jede Druckseite hat ein PDF; in der installierten App über das Teilen-Menü | teilweise: gebaut; auf einem echten iPhone noch zu bestätigen (G-01) |
| US-101 | Als Inhaber:in will ich ein Dokument zuerst in der App sehen, bevor ich drucke oder teile, damit ich nichts Falsches weitergebe | Dokument-Ansicht für jedes PDF, Stile «Übersicht», «Streifen», «Formular» | geplant AP-15 (E-06, E-07) |
| US-102 | Als Inhaber:in will ich den ganzen Betrieb sichern, zurückholen und löschen, damit meine Daten mir gehören | Sicherung mit optionalem Passwort; eine alte Sicherung kommt nach jedem Paket zurück; eine Sicherung aus einer neueren Version verliert nie still Felder | teilweise: gebaut; F-33 (hoch) und U-01 in AP-0 |
| US-103 | Als Köch:in will ich an Messungen, Bestelltage und meine Schichten erinnert werden, ohne dass ein Server mitliest | Kalenderdatei nach RFC 5545, geteilt auf Tipp; Zahl am App-Symbol nach Erlaubnis; Randen schickt keine Mitteilungen | geplant AP-8 |
| US-104 | Als Inhaber:in von zwei Betrieben will ich auf meinem Gerät zwischen ihnen wechseln, damit ich beide führe | Daten eines Betriebs erscheinen nie im anderen (Test) | geplant AP-2, Teil 1 |

## 7. Funktionale Anforderungen

Priorität: **Muss** = ohne sie startet der Pilot der ersten Kunden nicht (AP-12 braucht AP-3, AP-7, AP-13, AP-14, AP-16, AP-17), oder sie ist Pflicht oder Recht der Person; **Soll** = Stufe 1 nach dem Pilotstart; **Kann** = Option, andere Betriebsarten zuerst, Stufe 2 oder 3.

### 7.1 Kern

| Nr. | Anforderung | Prio | Paket | Stand |
| --- | --- | --- | --- | --- |
| FA-01 | Befunde mit hohem Risiko behoben und durch Tests belegt: F-06, F-07, F-16, F-25, F-33, U-01; Verkäufe als Seiten (F-30); «Heute» wechselt um Mitternacht (F-27) | Muss | AP-0 | geplant |
| FA-02 | Register `FEATURE_CATALOG` als einzige Quelle für Navigation, Einrichten, Katalog und Tests; Module, Funktionen, Optionen, Abhängigkeiten, Umfang | Muss | AP-1 | geplant |
| FA-03 | Ansicht je Gerät in drei Stufen «Einfach», «Normal», «Erweitert»; «Einfach» mit drei bis vier Handlungen je Betriebsart, ohne Kennzahlen und Listen, höchstens ein Pflichtfeld, Rückgängig statt Bestätigen; Randen schlägt mehr vor, wenn es Bedarf sieht, nie mit Zählern oder Lob | Muss nach Bestätigung | Vorschlag W19, auf AP-1 | Vorschlag |
| FA-04 | Bedienmuster: fünf Ziele, «＋ Erfassen» in der Mitte, Einstellungen oben rechts, gleiche Ziele auf iPad und Web; zehn Prüfpunkte je Screen | Muss | ADR-0036 | gebaut |
| FA-05 | Gerätemodus «Normal», «Pass», «Stempeluhr» je Gerät; Verlassen mit langem Druck und PIN | Muss | AP-1, AP-13, AP-3 | geplant |
| FA-06 | Lager-Ledger mit Chargen, FEFO, Wareneingang, Abschreiber, Inventur, Verschieben, Journal | Muss | – | gebaut (Befunde F-01 bis F-05) |
| FA-07 | Rezepte mit Wareneinsatz, Marge, Deckungsbeitrag, Preisvorschlag und Preisänderung, berechnet | Muss | – | gebaut (F-13, F-14) |
| FA-08 | Varianten am Rezept: Grösse, Wahl, Extra mit Aufpreis, «ohne»; Allergene, Tierart und Kosten je Variante | Muss | AP-14 | geplant |
| FA-09 | Allergenliste und Aushang im Kern; Zustand «nicht erfasst» statt «keine» | Muss | AP-0, AP-1 | teilweise |
| FA-10 | Selbstkontrolle mit Temperaturen, Reinigungsplan, Bericht; Umfang «einfach», «üblich», «ausführlich»; Messpunkte je Betriebsart; Messarten Transport und Auftauen | Muss | AP-17 | teilweise |
| FA-11 | Betriebskalender mit Öffnungs- und Ruhetagen, Betriebsferien und Saison; ruhende Tage verlangen nichts | Muss | AP-17 | geplant |
| FA-12 | 23 Betriebsarten in 7 Gruppen, Fragen nach `ausbau.md` 2.12, Startfunktionen je Art | Muss | AP-17 | teilweise (14 Arten) |
| FA-13 | Dokument-Ansicht vor Drucken, Sichern und Teilen; drei Stile | Muss | AP-15 | geplant |
| FA-14 | Sicherung, Zurückholen, Export, «Alles löschen»; alte Sicherungen bleiben lesbar | Muss | AP-0 | teilweise |
| FA-15 | Texterkennung von Belegen und Lieferscheinen, QR-Rechnung und Barcode auf dem Gerät; Import aus CSV | Soll | AP-9 | geplant |
| FA-16 | Kalenderdatei und Zahl am App-Symbol; Pause in der Saisonpause | Soll | AP-8 | geplant |
| FA-17 | Mehrere Betriebe auf einem Gerät, getrennt | Soll | AP-2 | geplant |
| FA-18 | Spracheingabe nur auf dem Gerät nach Messung | Kann | AP-9 (E-20) | Vorschlag |

### 7.2 Küche, Einkauf, Speisekarte und Gäste

| Nr. | Anforderung | Prio | Paket | Stand |
| --- | --- | --- | --- | --- |
| FA-20 | Produktion mit Charge und Etikett; Menüplan mit Linien; Mahlzeiten zählen; Tellerrücklauf; «Wo ist was?» mit Fotos | Soll | – | gebaut (F-16 bis F-19) |
| FA-21 | Auslieferung mit Lieferschein und Etikett, Filialen als Empfänger | Kann | AP-18 | geplant (Platzhalter) |
| FA-22 | Einkaufsliste, Bestellvorschlag je Lieferant, Bestellung zum Kopieren, Einkauf im Markt mit Beleg, Preisbeobachtung | Muss | – | gebaut (F-07, F-20 bis F-24) |
| FA-23 | Speisekarte aus Rezepten, Gästeansicht mit Filter, Export als Datei; Herkunft von Fleisch und Fisch | Muss | – | gebaut |
| FA-24 | Bilder und Texte für Gäste in drei Formaten, ohne Anbindung und ohne Zeichen von Randen | Kann | AP-11 | geplant |

### 7.3 Küchenmonitor

| Nr. | Anforderung | Prio | Paket | Stand |
| --- | --- | --- | --- | --- |
| FA-30 | Gästebestellung mit Status als Ledger (Neu, In Arbeit, Fertig, Unterwegs, Ausgegeben, Zurückholen, Storniert), Zustand berechnet | Muss | AP-13 | geplant |
| FA-31 | Erfassen mit Kacheln, Hinweis-Chips, Kanal als Etikett, Abgabe mit MWST-Satz, Kurz-Bon, Allergie-Hinweis | Muss | AP-13 | geplant |
| FA-32 | Schiene im Gerätemodus «Pass» mit Uhr, Zielzeit als Richtwert, Aufleuchten nach WCAG, Ton und wacher Bildschirm nach «Monitor starten», «Alles offen», Abholanzeige | Muss | AP-13 | geplant |
| FA-33 | Geschäftstag mit Ende 04:00 (änderbar), Abholnummer je Geschäftstag | Muss | AP-13 | geplant |
| FA-34 | Lieferung mit Adresse, versprochener Zeit, Fahrer:in, Zahlart; Gästedaten am Ende des Geschäftstags gelöscht | Muss (Pizza) | AP-13 (E-05) | geplant |
| FA-35 | Beim Ausgeben Portionen in den Verkauf; Zutaten nur mit Option; Beträge am Bon nur mit Option, nie als Beleg | Muss | AP-13 (E-03) | geplant |
| FA-36 | Kopplung von Geräten im WLAN per QR-Code; Vermittler nur für den verschlüsselten Handschlag, gelöscht nach höchstens 60 Sekunden | Soll | AP-19 | geplant |

### 7.4 Kasse und Belege

| Nr. | Anforderung | Prio | Paket | Stand |
| --- | --- | --- | --- | --- |
| FA-40 | Kassenbuch als Ledger mit Prüfkette, kein Minussaldo, Korrektur als Gegenbuchung | Muss | AP-16 | geplant |
| FA-41 | Tagesabschluss mit Zählen nach Stückelung oder Total, Karte, Bezahl-App, Plattform, Wechselgeld; Kasse mit Z-Bon oder offene Kasse; Papier im Stil «Streifen» | Muss | AP-16 | geplant |
| FA-42 | Beleg per Foto oder PDF als Ausgabe mit Original und Prüfsumme; ein Befehl bucht Ausgabe, Wareneingang und Barausgabe | Muss | AP-16 | geplant |
| FA-43 | «Wie steht es heute» mit höchstens fünf Zahlen, nur mit Recht | Muss | AP-16 | geplant |
| FA-44 | Monatspaket als ZIP mit CSV, PDF, Belegen und `LIESMICH.txt`; Nachträge statt Änderungen | Muss | AP-16 | geplant |
| FA-45 | Fahrerkasse, Trinkgeldtopf, blind zählen als Optionen | Kann | AP-16 | geplant |
| FA-46 | MWST-Methode am Betrieb, nur als Vorschau | Soll | AP-16 (E-09) | geplant |

### 7.5 Team und Zeit

| Nr. | Anforderung | Prio | Paket | Stand |
| --- | --- | --- | --- | --- |
| FA-50 | Rollenprofile mit Stufen, heiklen Rechten, Vorlagen und Regeln der Weitergabe; geprüft an jeder Operation (`no_access`) | Muss | AP-2, Teil 1 | geplant |
| FA-51 | Arbeitsplatz je Rolle: Startseite, Leiste, «＋ Erfassen», Cockpit und «Mehr» aus Rollenprofil und Funktionen berechnet; die fünf Ziele nach ADR-0036 bleiben | Muss | AP-2, Teil 1 | geplant |
| FA-52 | Person wechseln mit PIN als Sichtschutz; PIN nie in Sicherung oder Export | Muss | AP-2, Teil 1 | geplant |
| FA-53 | Daten der Mitarbeitenden mit Zweck: Pensum, Vertragsart, Sollstunden, Ein- und Austritt, «volljährig ab» statt Geburtsdatum; Datenblatt und Löschplan | Muss | AP-2, Teil 2 | geplant |
| FA-54 | Zeit-Ledger (Kommen, Pause, Weiter, Gehen, Korrektur), Saldi berechnet; Stempeluhr; Monatsblatt im Stil «Formular»; Runden aus | Muss | AP-3 | geplant |
| FA-55 | Dienstplan mit Vorlagen, geteiltem Dienst, Regelprüfung als Hinweis mit Quelle, Lohnkosten nur mit Recht, Plan gegen Stempelungen | Soll | AP-4 | geplant |
| FA-56 | Abwesenheiten und Saldi, Feiertage je Kanton | Soll | AP-5 | geplant |
| FA-57 | Monatsabschluss und Lohn-Export als CSV und PDF; «Meine Daten» je Person | Soll | AP-6 | geplant |
| FA-58 | Einladung per QR mit Schlüssel des Betriebs; Lesekopie auf Handys mit Grenze für Handys, Ablauf des Profils und Sperren | Soll | AP-19, Teil 3, AP-2, Teil 3 | geplant |

### 7.6 Selbstkontrolle (Modul), Zahlen, Stände, Laden und Theke

| Nr. | Anforderung | Prio | Paket | Stand |
| --- | --- | --- | --- | --- |
| FA-60 | Checklisten Öffnen, Schliessen, Mise en place mit Vorlagen je Art; Übergabe-Logbuch; Schulungsnachweise | Muss | AP-7 | geplant |
| FA-61 | Zahlen mit Einkauf, Wareneinsatz, Abschreiber, Budget, Break-even, Monatsbericht | Soll | – | gebaut |
| FA-62 | Personal- und Warenkosten, ruhige Zeile bei gestiegenem Einkaufspreis, Prognose nach Wochentag als offene Regel | Soll | AP-10 | geplant |
| FA-63 | Standplätze mit Wochenplan und Anlässen; Bewilligungen mit Ablauf und Datei | Muss (Stände) | AP-17 | geplant |
| FA-64 | Vorbestellungen, Verkauf nach Gewicht als Tagessumme, Etiketten für Abgepacktes, Zerlegen nach Wert, Backplan mit Retouren | Kann (Muss für Metzgerei und Bäckerei) | AP-18 | geplant |

### 7.7 Stufe 2 (nur mit Albans JA zu E-24)

Konten mit Passkeys und Sync Ende-zu-Ende verschlüsselt (AP-20), Mitteilungen (AP-21), Zugang für Mitarbeitende über Netze mit Fernlöschung (AP-22), Speisekarte im Netz mit QR-Code (AP-23), mehrere Standorte mit Übersicht (AP-24), Assistent nur mit JA zur KI (AP-25). Alle **Kann**, keines gebaut.

## 8. Nicht-funktionale Anforderungen

| Nr. | Bereich | Anforderung | Prüfung |
| --- | --- | --- | --- |
| NF-01 | Offline | Jede Funktion der Stufe 1 läuft ohne Netz; die App lädt aus dem Vorab-Cache | E2E ohne Netz |
| NF-02 | Daten auf dem Gerät | Betriebsdaten bleiben auf dem Gerät (ADR-0006); die CSP erlaubt nur die eigene Herkunft (WebAssembly nach E-17); jede Nebenwirkung steht in `nebenwirkungen.md` | Test der Nebenwirkungen, CSP |
| NF-03 | Was hinausgeht | Was die Person teilt, druckt oder sichert, löst sie selbst aus und sieht vorher, was es enthält | Durchsicht je Paket |
| NF-04 | Daten der Mitarbeitenden | Nur Felder mit Zweck aus dem Arbeitsvertrag; Gesundheit nur als Art, Datum, Grad; keine Ortung, kein Foto beim Stempeln, keine Ranglisten; Information nach DSG im Datenblatt; Löschplan beim Austritt (ADR-0030; `fakten.md`, «Arbeit und Zeit › Datenschutz für Daten der Mitarbeitenden») | Tests je Vorlage, Durchsicht |
| NF-05 | Daten von Gästen | Nur für die Lieferung, gelöscht am Ende des Geschäftstags; nie in Ereignissen oder Ergebnissen von Befehlen; keine Kundenkartei (E-05) | Test |
| NF-06 | Grenzen des Schutzes | Eine Rolle oder PIN auf einem gemeinsamen Gerät ist ein Sichtschutz, keine Verschlüsselung; die App sagt das («Die PIN schützt vor Blicken, nicht vor dem Auslesen des Geräts»). Echte Grenze ist nur, was nie auf ein Gerät gelangt (Filter beim Senden an Handys). Gerätecode und App-Sperre empfohlen (E-12) | Text-Test, Test des Filters über alle Datentypen |
| NF-07 | Zugänglichkeit | Ziele mindestens 44 px, Felder mindestens 16 px, Kontrast bewiesen (`pnpm contrast`), sichtbarer Fokus, Farbe nie allein, «Bewegung reduzieren» schaltet Bewegung und Aufleuchten ab, axe ohne Befund | E2E mit axe, hell und dunkel |
| NF-08 | Geräte | iPhone (390 px), iPad hochkant (820 px), iPad quer (1180 px), Web (1440 px); als installierte App auf iOS und im Browser; kein seitliches Scrollen, nichts hinter Leisten | Vorschaubilder in vier Ansichten |
| NF-09 | Tempo der Arbeit | Tägliche Handlung unter 10 Sekunden; Stempeln unter 5 Sekunden; Bon unter 10 Sekunden, Bon mit Varianten unter 5 Sekunden; Tagesabschluss unter einer Minute; Liste «Schliessen» unter 30 Sekunden; im Modus «Einfach» alles Tägliche unter einer Minute | Messung im Pilot (Abschnitt 9) |
| NF-10 | Tempo des Starts | Einrichten unter 5 Minuten; Import eines Betriebs in 15 Minuten; Marronistand in höchstens 10 Bildschirmen | Beobachtung bei drei Testpersonen (AP-12) |
| NF-11 | Recht | Werte aus Hygiene, Arbeitsrecht, Steuer und Buchführung nur aus `fakten.md` mit Quelle und «gültig ab»; in der App «Richtwert», vom Betrieb änderbar; Regelprüfungen nur als Hinweis | Test der Regelwerke |
| NF-12 | Geld und Zeit | Geld als Ganzzahl in Rappen; Ablaufdaten als Kalendertag Europe/Zurich, Zeitpunkte als ISO-UTC; Zeitumstellung und Mitternacht getestet | Eigenschaftstests |
| NF-13 | Nachvollziehbar | Bestand, Zeit, Kasse und Bons nur als angefügte Buchungen mit Person; Korrektur als neue Buchung | Eigenschaftstests der Ledger |
| NF-14 | Aufbewahrung | Was als Buchungsbeleg dient, bleibt zehn Jahre lesbar und exportierbar; Zeitbuchungen nach Richtwert 10 Jahre, nie unter 5 Jahre (`fakten.md`, «Arbeit und Zeit › Aufbewahrung»; «Buchführung, Kasse und Mehrwertsteuer › Aufbewahrung») | Durchsicht der Löschwege |
| NF-15 | Migration | Jede Datenänderung mit Migration und Test; die eingefrorene Sicherung vom 23.11.2026 kommt nach jedem Paket zurück | Test |
| NF-16 | Sprache | Deutsch (Schweiz) mit «ss», «du», inklusive Schreibweise, keine Ausrufezeichen; verbotene Wörter wie «Archiv» oder «Buchhaltung» als Versprechen | Test der Textkataloge |
| NF-17 | Suche | Die App erscheint nie in Suchmaschinen (`noindex`) | Kopfzeilen |

## 9. Erfolgsmessung

Gemessen wird **auf dem Gerät und nur für die Person**, nie gesendet (K-29). Kein Analytics, keine Zählung auf einem Server.

| Messung | Wie | Ziel |
| --- | --- | --- |
| Dauer des Einrichtens | Randen misst vom ersten Bildschirm bis «Fertig» und zeigt die Zeit der Person (AP-12) | unter 5 Minuten |
| Einrichten ohne Hilfe | beobachtet bei drei Testpersonen der ersten Kunden | alle drei ohne Hilfe |
| Tempo der Handlungen | Messung im Pilot mit der Uhr, je Handlung aus Abschnitt 8, NF-09 | alle Ziele erreicht |
| Ein Tag am Stand | Taps und Beträge eines Tages am Marronistand | 8 bis 9 Taps, 2 Beträge, unter 90 Sekunden |
| Frage nach einer Woche | eine Frage in der App; die Person schickt die Antwort selbst (aus Rettich übernommen) | Rückmeldung jedes Pilotbetriebs |
| Nutzung im Alltag (Vorschlag) | auf dem Gerät gezählt und nur der Person gezeigt: Tage mit Tagesabschluss, Tage ohne offene Messung, Anteil der Belege mit Foto | Pilotbetrieb arbeitet nach drei Wochen jeden Öffnungstag mit Randen |

Der Pilot gilt als bestanden, wenn die ersten Kunden ihren Tag mit Randen führen, die Ziele aus NF-09 und NF-10 halten und nach einer Woche weiterarbeiten. Albans Abnahme des Versuchs der Kopplung auf echten Geräten ist eine eigene Messung (AP-19).

## 10. Abgrenzung und Stufen

| Stufe | Was | Pakete | Bedingung |
| --- | --- | --- | --- |
| 1: lokal | Alles auf dem Gerät des Betriebs, offline, ohne Konto. Mehrere Geräte nur über Dateien, die die Person weitergibt, und über die Kopplung im WLAN des Betriebs (Bons, gefilterte Lesekopien auf Handys); der Vermittler reicht nur den verschlüsselten Handschlag weiter | AP-0 bis AP-19 | kostenlos; ADR-0006 mit den Ausnahmen aus ADR-0028, ADR-0033, ADR-0034 |
| 2: Server | Konten, Sync, Mitteilungen, Zugang für Mitarbeitende über Netze mit Fernlöschung, Speisekarte im Netz, mehrere Standorte, Assistent | AP-20 bis AP-25 | nur mit Albans JA (E-24); bis dahin Entscheidungsvorlage ADR-0025 und Nahtstellen im Code |
| 3: Vision | Aushilfen nach Region, anonymer Vergleich mit ähnlichen Betrieben, Anbindungen | AP-30 bis AP-32 | nur im Masterplan; braucht Server, Recht oder eine Änderung von CLAUDE.md durch Alban |

Stufe 1 bereitet Stufe 2 vor, ohne einen Server zu bauen: eigene IDs, `updatedAt`, `deletedAt`, Befehle mit `commandId`, Ledger, die nur anfügen, Rollenprofile je Betrieb und die Kopplung per QR-Code als Muster.

**Die Suite Onestrand** (ADR-0020, ADR-0035, beide Entwurf): Onestrand ist Firma und Dachmarke. Randen ist die Ausgabe für die Gastronomie; der Name kann noch ändern (E-27). Weitere Branchen bekommen eigene Ausgaben. Allgemeine Teile (Register, Rechte, Zeit, Erinnerungen, Dokumente, Kasse, Kopplung, Kalender, Checklisten) baut Randen **plattformfähig** in eigenen Ordnern `platform/` mit neutralen Namen; die Suite übernimmt jeden fertigen Teil einmal und gibt ihn als gestempelte Kopie zurück. **Randen geht vor:** Keine Regel der Suite hält AP-0, AP-13 oder den Pilot auf. Technische Namen (`randen`, `randen:`, `randen-backup`) werden nie umbenannt. Rettich bleibt die getrennte App für Haushalte; von Randen fliesst nichts zurück.

## 11. Risiken und Annahmen

### 11.1 Risiken

| Risiko | Folge | Umgang |
| --- | --- | --- |
| Falsche Allergene (F-06, F-11, F-12) | Gefahr für Gäste, Haftung des Betriebs | AP-0 zuerst; «nicht erfasst» statt «keine»; Tests |
| Datenverlust: ein Gerät, Sicherung durch die Person, F-33 | Verlust von Pflichtaufzeichnungen | AP-0; Erinnerung an die Sicherung; ehrlicher Satz, wann etwas als gesichert gilt |
| Zu viele Funktionen schrecken ab | Kein Pilot, keine Nutzung | Baukasten, Umfang «Schlank», Modus «Einfach» (W19), erste Kunden zuerst |
| Rechte auf einem gemeinsamen Gerät werden für Schutz gehalten | falsche Sicherheit bei Löhnen | ehrlicher Text, Gerätecode empfohlen; Löhne nie auf Handys |
| Recht ändert sich (GAV Fleisch ab 1.1.2027, MWST-Sätze, kantonale Feiertage) | falsche Hinweise | Werte mit «gültig ab» in `fakten.md`; Richtwerte änderbar; Hinweis statt Sperre |
| Belegfoto gilt nicht als Archiv (`fakten.md`, «Belege elektronisch und Scans») | Betrieb wirft Papier weg | Randen sagt nie, das Papier dürfe weg; Original mit Prüfsumme; Monatspaket an die Treuhand |
| Lieferadresse und MWST: Ein Beleg mit Zustellort bleibt zehn Jahre, die Lieferung löscht die Adresse am Ende des Geschäftstags (`fakten.md`, «Daten von Gästen bei Lieferungen», offen) | Widerspruch zwischen Datenschutz und Steuer | E-05 vor dem Bau der Lieferung; der Bon ist kein Beleg |
| Grenzen der installierten App auf iOS: Drucken stumm (G-01), keine Verbindung im Hintergrund, Mitteilungen nur mit Server | Erwartungen nicht erfüllt | Teilen-Menü, Dokument-Ansicht, Kalenderdatei; Push erst Stufe 2 |
| Kopplung im WLAN scheitert (Gäste-WLAN mit getrennten Geräten, Sperre des Geräts) | zwei Geräte reden nicht | «Versuch» bis zur Messung auf echten Geräten; ein Gerät bleibt der Normalfall |
| Umfang: 22 Pakete der Stufe 1, viele Sitzungen | Pilot verzögert sich | Reihenfolge nach den ersten Kunden; jedes Paket einzeln abnehmbar |

### 11.2 Annahmen

Von Claude entschieden, im Masterplan Abschnitt 0.3; Alban kann jede ändern:

- Die ersten Kunden haben ein iPad oder iPhone und im Lokal ein WLAN; am Stand fehlt beides oft.
- Der Geschäftstag endet um 04:00; der Arbeitstag beim Stempeln ist der Kalendertag des Beginns.
- Zielzeiten am Pass (5, 3 und 15 Minuten, Lieferung 30), die Schwelle der Kassendifferenz (CHF 20) und die Löschfrist der Vorbestellungen (30 Tage) sind Richtwerte ohne Quelle.
- Der Küchenmonitor bucht Portionen; der Umsatz kommt aus dem Tagesabschluss. Jeder Franken zählt einmal.
- Teamgrösse «allein oder zu zweit», «3 bis 9», «10 oder mehr»; Selbstkontrolle «einfach» bis 9 Personen.
- Die Treuhand nimmt CSV und PDF in einem ZIP an; ein Format für ein bestimmtes Programm kommt erst mit einer Treuhand.
- Runden beim Stempeln ist aus; Pausen werden gestempelt.
- Im Modus «Einfach» starten neue Betriebe (W19, zur Bestätigung).

## 12. Offene Entscheide

Die vollständige Liste mit (a), (b) und Empfehlung steht im Masterplan, Abschnitt 8 ([`intern/ausbau.md`](intern/ausbau.md#8-entscheide-für-alban)). Gefallen sind E-28 (Vermittler, JA) und E-29 (Handys der Mitarbeitenden, von Claude nach Albans Wort). Diese halten die nächsten Pakete auf:

| Entscheid | Hält auf | Frage | Art |
| --- | --- | --- | --- |
| W19 | Modus «Einfach» | Drei Stufen der Ansicht; neue Betriebe starten in «Einfach» | Bestätigung |
| E-01, E-02 | AP-1 | Wörter des Baukastens; was nie schaltbar ist | – |
| E-03, E-04 | AP-13 | Beträge am Bon; Wörter des Küchenmonitors | – |
| **E-05** | AP-13 (Lieferung), AP-18, AP-19 | Daten von Gästen: Adresse und Telefon bis Ende des Geschäftstags, keine Kundenkartei; **jetzt fragen** | Datenfluss |
| E-06, E-07 | AP-15 | Stil der Dokumente; Drucken am Computer | – |
| E-11, E-12 | AP-2 | Standard für «Löhne sehen»; keine Verschlüsselung in Stufe 1 | – |
| E-08, E-09, E-10 | AP-16 | Bild des Belegs behalten; MWST im Wareneinsatz; Format der Sicherung | – |
| E-13, E-14 | AP-3 | Kein Foto beim Stempeln; Stempeluhr auf einem zweiten Gerät | Datenfluss (E-14) |
| E-16 | AP-5 | Abwesenheiten mit Gesundheitsbezug | Datenfluss |
| E-17 | AP-9, AP-19 | WebAssembly in der CSP | harte Regel |
| E-19, E-31 | AP-12 | Adresse der Pilotküchen; Production läuft inzwischen auch unter randen.onestrand.ch, der Masterplan führt beide noch als offen | – |
| E-32, E-33 | AP-19, Teil 3 | Befehle vom Handy; Adressen auf dem Handy der Fahrer:innen | Datenfluss |
| E-24 | AP-20 bis AP-25 | Server für Stufe 2 | Server, Geld |
| E-26, E-27 | jederzeit, vor dem Pilot | «du» oder «Sie»; Name der Ausgabe | – |

Wie eine Sitzung mit offenen Entscheiden umgeht, regelt der Masterplan: Bei Server, Geld und KI fragt sie immer; bei Datenfluss und harter Regel vor dem betroffenen Teil; sonst baut sie mit der Empfehlung als Annahme.

## 13. Glossar

Die Wörter dieses Dokuments stehen im [Glossar](glossar.md). Wörter des Ausbaus, die noch nicht gebaut sind (Bon, Gästebestellung, Pass, Geschäftstag, Rollenprofil, heikles Recht, Arbeitsplatz, Lesekopie, Vermittler, Monatspaket, Zeit-Ledger und weitere), stehen im Masterplan, Abschnitt 2.1, und kommen mit ihrem Paket ins Glossar.
