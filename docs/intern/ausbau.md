# Ausbau von Randen: Masterplan

Für Alban und für jede Session, die am Ausbau arbeitet. Stand 23.11.2026, geschrieben in Teil A. Grundlage sind Albans Auftrag ([`auftraege/ausbau-auftrag.md`](auftraege/ausbau-auftrag.md)) und seine Wünsche und Entscheide vom 23.11.2026 (W1 bis W13, Abschnitt 0.2). Wo die Wünsche vom Auftrag abweichen, gehen sie vor.

**Öffentlich lesbar.** Das Repo `BanioX/Randen` ist seit 13.11.2026 öffentlich und bleibt es vorerst (W12). Diese Datei ist darum für alle lesbar. Sie schreibt ruhig und ohne Preise. Abschnitt 7 (Geschäftsmodell) zieht auf Albans Wort nach `rettich-intern` um (E-23).

**Jede Session** liest zuerst `CLAUDE.md` und diese Datei, nimmt das nächste offene Paket aus Abschnitt 9, baut es nach den Regeln aus Abschnitt 1.3 und führt danach den Stand nach (Abschnitt 9.2). Albans Entscheide in Abschnitt 0 gelten für jede Session.

Inhalt: [0. Albans Entscheide](#0-albans-entscheide) · [1. Ziel und Leitsätze](#1-ziel-und-leitsätze) · [2. Der Baukasten](#2-der-baukasten) · [3. Stufen](#3-stufen) · [4. Arbeitspakete](#4-arbeitspakete) · [5. Reihenfolge](#5-reihenfolge) · [6. Widersprüche und Lösungen](#6-widersprüche-und-lösungen) · [7. Geschäftsmodell](#7-geschäftsmodell) · [8. Entscheide für Alban](#8-entscheide-für-alban) · [9. Stand](#9-stand) · [10. Quellen](#10-quellen)

---

## 0. Albans Entscheide

### 0.1 Entscheide für diesen Auftrag (Abschnitt 0 des Auftrags, unverändert)

Es gelten CLAUDE.md, Arbeitsweise 4 und ADR-0006. Ohne JA gilt NEIN.

| Frage | Antwort |
| --- | --- |
| Personal, Dienstplan, Arbeitszeit und Stempeln werden Teil von Randen (grössere Erweiterung des Produkts) | **JA** |
| Server, Konten, Sync oder Push bauen (Betriebsdaten verlassen das Gerät) | **NEIN**: nur ADR-Entwurf, Entscheidungsvorlage und Nahtstellen |
| Dienste, die Geld kosten (Domain, Hosting, Push-Dienst, Stores) | **NEIN** |
| Sprachmodelle oder fremde KI-Dienste aufrufen (ADR-0011) | **NEIN**: nur Verfahren, die auf dem Gerät laufen |

Dazu kommt ein einziges JA vom 23.11.2026 (W13): Gästebestellungen dürfen von einem Gerät des Betriebs zu einem anderen gehen, über eine Kopplung im WLAN des Betriebs, ohne Server und ohne fremden Dienst, als Versuch. Das ist die einzige Ausnahme von ADR-0006, mit den Grenzen aus [ADR-0028](../adr/0028-kopplung-von-geraeten-im-wlan-des-betriebs.md). Für alle anderen Daten und für jeden Server gilt die Tabelle oben unverändert.

### 0.2 Wünsche und Entscheide vom 23.11.2026 (W1 bis W13)

Albans Worte stehen kurz und wörtlich in «…», danach, was daraus gilt.

| Nr. | Albans Worte | Was gilt |
| --- | --- | --- |
| W1 | «bestellung kommt brein blinkt auf wird rausgeschickt» | Ein Küchenmonitor wie in der Systemgastronomie: Eine Gästebestellung kommt herein, leuchtet auf dem Bildschirm in der Küche auf, wird zubereitet und mit einem Tipp ausgegeben. Gemeint sind Bestellungen von Gästen, nicht die Bestellung beim Lieferanten, die Randen heute «Bestellung» nennt. Modul «Küchenmonitor», AP-13, [ADR-0027](../adr/0027-kuechenmonitor-und-bons-auf-einem-geraet.md) |
| W2 | «Drucken löst kein teilne aus sondern ein PDF Dashboard mit deinem eigenen style wie bei rettich» | «Drucken» zeigt zuerst das Dokument in der App, im Stil von Randen, wie Rettich seine Auszüge zeigt. Von dort drucken, sichern oder teilen. In der installierten iPhone-App führt der Weg zum Drucker weiter über das Teilen-Menü (`window.print()` schweigt dort, WebKit 327504); die Ansicht ist der Schritt davor. AP-15, [ADR-0026](../adr/0026-dokument-ansicht-vor-dem-drucken.md) |
| W3 | «Zeitstempeln», «Lohn», «Hygiene Vorschriften etc» | Steht im Auftrag (AP-3, AP-6, AP-7 und Selbstkontrolle im Kern); Alban betont es |
| W4 | «Wenn du musst Bau alles neu du darfst alles sofern zweckdienlich» | Freigabe für Umbauten im Code. Sie hebt kein NEIN aus 0.1 und keine harte Regel aus CLAUDE.md auf. Umgebaut wird schrittweise, mit Migration und Test (Abschnitt 1.3) |
| W5 | «Ich plane eventuell open Source Ansatz oder Freemium» | Geschäftsmodell und Lizenz sind offen. Optionen und Empfehlung in Abschnitt 7, Entscheid E-22 |
| W6 | «Denke es in Modulen wo man dazu freischalten kann» | Randen wird ein Baukasten: ein Kern, dazu Module, die der Betrieb einschaltet. Ein Modul ist eine Gruppe von Funktionen im Register `FEATURE_CATALOG`, mit Abhängigkeiten. «Freischalten» heisst heute: Der Betrieb schaltet ein, kostenlos. In der App heisst es «einschalten» (E-01). Das Feld `availability` kann ein Modul später an ein Abo binden, ohne Umbau; der Kern nie (E-02). Abschnitt 2, AP-1, [ADR-0022](../adr/0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) |
| W7 | «Meine ersten Kunden wären Imbiss Dönerstand und Pizza Lieferdienste» | Was diese Betriebe täglich brauchen, kommt zuerst; alles andere bleibt für sie ausgeschaltet. «Rausgeschickt» heisst beim Lieferdienst: fertig und mit der Fahrerin oder dem Fahrer hinaus; beim Dönerstand: über die Theke, Nummer aufrufen. Typisch: kleines Team mit vielen Aushilfen im Stundenlohn, Stosszeiten am Mittag und am Abend, Bestellungen über Telefon, eigene Website und Plattformen (von Hand erfasst, keine Anbindung), wenige Gerichte mit vielen Varianten, Lieferung mit Adresse und versprochener Zeit, Hygiene beim Drehspiess und beim Transport warmer Speisen, Allergene auch bei Bestellungen auf Distanz |
| W8 | «Gastronomen haben oft kein Dashboard und müssen manuell quittungen zählen und ware etc.» | Randen nimmt das Zählen ab, ohne Anbindung: jeden Tag ohne Zutun sehen, wie es steht; Belege per Foto; Kassenbuch mit Tagesabschluss; MWST vorbereitet; am Monatsende ein Paket für die Treuhand, das die Person selbst weitergibt. Eigenes Modul «Kasse und Belege», AP-16, [ADR-0029](../adr/0029-kasse-und-belege.md). Randen ist dabei ein Vorsystem, keine Buchhaltung |
| W9 | «Was ist mit Maroni stand oder gelato verkäufer wir decken alles ab» | Randen deckt jeden Lebensmittelbetrieb ab, auch die kleinsten und die saisonalen. Neu: Saison, wechselnde Standplätze und Anlässe, Bewilligungen, oft nur Bargeld, kein WLAN und wenig Akku am Stand, Hygiene je Produkt. In der App heisst es «Marroni». AP-17, [ADR-0031](../adr/0031-betriebsarten-saison-und-standplaetze.md) |
| W10 | «Kleines Kaffee» | Die kleine Kaffeebar gehört zu den ersten Kunden. Alban meint eine Kaffeebar für Spezialitätenkaffee, wie er sie am Beispiel einer Zürcher Kette beschreibt; deren Name steht nie in Demo-Daten, Fixtures, Commits oder Texten der App (dort «Kaffeebar am Bahnhof»). Merkmale: kleine Fläche, viel zum Mitnehmen, Schlange am Morgen, Bohnen per kg mit Röstdatum, Milch und Pflanzendrinks, wenig Gebäck, Rezept je Getränk, Reinigung von Maschine, Milchschäumer und Mühle. Mehrere Standorte einer Kette sind später AP-24 |
| W11 | «Was ist mit Metzgerei und Bäckerei?» | Metzgerei und Bäckerei (mit Konditorei und Confiserie) gehören dazu: vorverpackte Ware mit voller Kennzeichnung, Verkauf nach Gewicht, Zerlegen mit Ausbeute, Backplan und Retouren, Vorbestellungen, Rückverfolgbarkeit, Nachtarbeit, eigene Gesamtarbeitsverträge. Modul «Laden und Theke», AP-18 |
| W12 | «bleibt es aktuell öffentlich wegen ci/cd» | `BanioX/Randen` ist seit 13.11.2026 öffentlich und bleibt es vorerst, weil die Gratis-Minuten der CI für private Repos aufgebraucht waren. Alban nimmt in Kauf, dass `docs/intern` lesbar ist, und kann das Repo später privat stellen (rund 90 von 2000 Minuten im Monat nach heutigem Rhythmus). CLAUDE.md, README und ADR-0020 nennen den wahren Stand (Teil A). Strategie bleibt hier, ruhig und ohne Preise (E-23) |
| W13 | «… ich will dieses feature unbedingt», Entscheid «Ein Gerät, WLAN als Versuch (Recommended)» | Der Küchenmonitor ist Albans wichtigstes neues Feature und kommt gleich nach AP-0 und AP-1. (1) Zuerst auf einem Gerät: Bons erfassen und anzeigen auf demselben iPad (Gerätemodus «Pass»). (2) Daneben ein Versuch ohne Server: Geräte des Betriebs werden einmal per QR-Code gekoppelt und reden verschlüsselt direkt im WLAN des Betriebs. Bons verlassen das Gerät, aber nicht den Betrieb; es kostet nichts. Eigener ADR mit Grenzen (ADR-0028), Zeile in `docs/nebenwirkungen.md`. (3) Mehrere Geräte über einen Server bleiben Stufe 2 |

### 0.3 Annahmen (von Claude entschieden, Alban kann jede ändern)

Aus den Wünschen gedeutet:

- W1 meint Gästebestellungen. «Bestellung» allein bleibt in der App die Bestellung beim Lieferanten; der Bildschirm zeigt «Bons» (Abschnitt 2.1).
- W2 ersetzt ADR-0019 nicht: Die Dokument-Ansicht kommt vor dem Drucken, das Teilen-Menü bleibt auf dem iPhone der Weg zum Drucker.
- W4 erlaubt Umbauten, kein Lockern von Regeln.
- W6 «freischalten» heisst heute «einschalten», kostenlos; Gedanken zu Abo und Lizenz stehen nur in Abschnitt 7 dieser Datei.

Für den Plan entschieden:

- Eigene Arten für Döner und Pizza-Lieferdienst; «Geliefert» bleibt eine Antwort für jede Art mit Mitnehmen.
- Wahl der Betriebsart in zwei Schritten (Gruppe, dann Art); Metzgerei als eigene Art in der Gruppe «Bäckerei und Metzgerei».
- Rezepte und Betriebskalender sind Kern; Standplätze und Bewilligungen ein eigenes Modul; «Laden und Theke» ein eigenes Modul mit Zerlegen und Backplan.
- Allergenliste und Aushang gehören zum Kern statt zur Speisekarte.
- Varianten sind Teil der Rezepte, ohne Schalter.
- Teamgrösse «3 bis 9» und «10 oder mehr»; Selbstkontrolle «einfach» bis 9 Personen.
- Kasse und Belege braucht hart nur den Kern.
- Der Geschäftstag endet um 04:00; der Arbeitstag beim Stempeln ist der Kalendertag des Beginns.
- Der Küchenmonitor bucht Portionen, der Umsatz kommt aus dem Tagesabschluss; Zutaten ausbuchen ist aus.
- Zielzeiten, Schwelle der Kassendifferenz (CHF 20) und Löschfrist der Vorbestellungen (30 Tage) sind Annahmen und heissen in der App «Richtwert».
- Jugendschutz als Kalendertag «volljährig ab», gelöscht, sobald keine Altersgrenze mehr greift.
- Runden beim Stempeln ist aus; Pausen werden gestempelt.
- Zerlegen verteilt die Kosten nach Wert; Nährwerte auf Etiketten nur als Option; Filialen laufen in Stufe 1 über das Gerät der Backstube; Verkauf nach Gewicht als Tagessumme; die Prognose ist eine einfache, offene Regel für Backplan, Dienstplan und Zahlen; kein Wetter aus dem Netz.
- Schreibweise «Marroni».
- Reihenfolge der Pakete nach Abschnitt 5, mit begründeter Abweichung vom Auftrag.

---

## 1. Ziel und Leitsätze

### 1.1 Ziel

Randen wird das ruhige Betriebssystem eines Lebensmittelbetriebs, vom Marronistand mit einer Person über Imbiss, Dönerstand, Pizza-Lieferdienst, Kaffeebar, Metzgerei und Bäckerei bis zur Kantine und zur Produktionsküche (W9 bis W11): Küche, Team, Zeit, Gäste, Kasse und Zahlen an einem Ort. Wer in der Hochsaison allein am Stand oder zu zweit hinter der Theke steht, wird trotzdem nicht überfordert.

**Warum:** Die grössten Sorgen der Branche sind die Personalkosten und der Mangel an Fachkräften, danach kommen Warenkosten und Bürokratie. Viele Wirt:innen haben keinen Überblick und zählen Quittungen und Ware von Hand (W8). Sie haben keine Zeit für neue Software. Randen gewinnt nur, wenn es Arbeit abnimmt, statt neue zu machen.

### 1.2 Leitsätze

1. **Erledigt statt verwaltet.** Jede tägliche Handlung dauert unter 10 Sekunden. Ein Foto oder ein Tippen ersetzt das Formular; Randen zählt, was heute von Hand gezählt wird (W8).
2. **Ein Baukasten: Jede Küche wählt ihre Komplexität, bis zur einzelnen Option** (W6). Ein Kern, den jeder Betrieb hat, dazu Module mit Funktionen und Optionen. Ein Imbiss zu zweit sieht nach dem Einrichten nichts von Dienstplan und Stempeln, eine Kantine mit 40 Mitarbeitenden sieht alles, der Marronistand die kleinste Einrichtung (Abschnitt 2.15).
3. **Local-first bleibt der Kern.** Was ohne Server geht, kommt zuerst. Was einen Server braucht, wird vorbereitet (Ports, Felder, ADR), aber nicht gebaut (Abschnitt 0.1). Die einzige Ausnahme ist die Kopplung im WLAN des Betriebs für Bons (W13).
4. **Recht nur mit Quelle.** Arbeitsrecht, Hygiene, Steuer und Buchführung werden behandelt wie HACCP: nur aus `docs/fakten.md`, mit Marke nach Regel L-R17 (in `fakten.md` «L-17» genannt) und «gültig ab», in der App als «Richtwert» bezeichnet und vom Betrieb änderbar (ADR-0012).
5. **Schweiz zuerst:** Arbeitsgesetz, L-GAV des Gastgewerbes, GAV für Bäckerei und Fleisch, kantonale Feiertage, CHF, Lernende, Militär- und Zivildienst.
6. **Die ersten Kunden setzen die Reihenfolge** (W7, W10): Imbiss, Dönerstand, Pizza-Lieferdienst und die kleine Kaffeebar. Was sie täglich brauchen (Bons, Varianten, Kasse, Aushilfen, Hygiene), kommt zuerst.
7. **Pflicht ist an nichts gebunden.** Selbstkontrolle, Allergene, Rezepte, Kalender, Sichern, Zurückholen und Löschen gehören zum Kern, sind nie schaltbar und hängen nie an `availability` (E-02).

### 1.3 Regeln für jedes Paket

1. **Abschnitt 0.1 bleibt.** Server, Konten, Sync, Push NEIN; Dienste mit Kosten NEIN; Sprachmodelle und fremde KI-Dienste NEIN. W4 erlaubt Umbauten im Code und hebt keine harte Regel und kein NEIN auf. Bei diesen Themen fragt jede Session immer.
2. **Einzige Ausnahme von ADR-0006** ist die Kopplung von Geräten im WLAN des Betriebs für Bons (W13), mit den Grenzen aus ADR-0028.
3. **Umbau schrittweise.** Jede Änderung an Daten kommt mit Dexie-Migration und Test. Eine Sicherung vom 23.11.2026 (Format v1) muss sich nach jedem Paket zurückholen lassen (eingefrorene Testdatei aus AP-0). Kennungen werden nur angehängt, nie umbenannt oder entfernt. `main` ist Production (CLAUDE.md, Arbeitsweise 10).
4. **Geschäftsmodell nur hier.** Preise, Abo, Freemium und Open Source stehen nur in dieser Datei, nie in UI-Texten, Demo-Daten, Commits oder Kommentaren im Code. Code, Kommentare, Texte und Commits beschreiben `availability` nur als Feld des Registers (ADR-0022, Punkt 13).
5. **Recht nur mit Quelle.** Jede Zahl aus Arbeitsrecht, Hygiene, Steuer und Buchführung steht zuerst in `docs/fakten.md` mit Marke nach L-R17 und «gültig ab». Ohne Quelle keine Zahl; in der App heisst sie «Richtwert» und ist änderbar.
6. **Erste Kunden zuerst** (W7, W10). Was sie nicht brauchen, bleibt für sie ausgeschaltet.
7. **Keine echten Namen** von Firmen, Personen oder Plattformen in Doku ausserhalb von `docs/intern`, in Demo-Daten, Fixtures, Commits und UI-Texten. Beispiele heissen «Kaffeebar am Bahnhof», «Plattform 1», «Musterweg 12, 8000 Beispielstadt».
8. **Definition of Done, ergänzt** (CLAUDE.md, mit AP-1 nachgeführt): Jede neue Funktion hat ihre Kennung im Register, ihre Optionen, ihre Rollen, ihren Teil unter «Erweitert», ihre Stufe und ihre Texte in `messages.ts`. Jedes Paket trägt seine Funktion selbst ins Register ein, wenn es sie baut; das Register enthält nie eine Funktion ohne Seiten. Jedes Paket führt Nebenwirkungen, Schulden, Glossar, Lernbuch und Demo-Daten nach.

---

## 2. Der Baukasten

Entschieden in [ADR-0022](../adr/0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) (Module, Optionen, Rollen, Gerätemodus) und [ADR-0031](../adr/0031-betriebsarten-saison-und-standplaetze.md) (Betriebsarten, Saison, Standplätze). Diese Tabellen sind die Vorlage für AP-1 und AP-17; wer ein Paket baut, übernimmt Namen und Kennungen wörtlich.

### 2.1 Wörter

Sie gelten in App, Doku und Glossar.

| Wort in der App | Kennung im Code | Bedeutung |
| --- | --- | --- |
| Modul | `FeatureGroupId` | Gruppe von Funktionen, die zusammen eingeschaltet werden (W6). Nicht verwechseln mit dem Code-Modul in `packages/core/src/modules/` |
| Funktion | `FeatureId` (Alias `ModuleId` bleibt) | Ein Schalter am Betrieb. Gespeichert weiter in `Business.modules` |
| Kern | `core` | Was jede Küche hat; nie schaltbar, nie an `availability` gebunden |
| Option | `featureOptions` | Feineinstellung je Funktion, gespeichert am Betrieb |
| Umfang | `lean`, `usual`, `all`, `custom` | «Schlank», «Üblich», «Alles», «Eigene Auswahl»: setzt nur Startwerte. Nie «Paket» |
| einschalten | – | Nie «freischalten», «kaufen», «Abo» |
| Rolle | `StaffRole` | Wer welche Funktion sieht und bedient |
| Gerätemodus | `DeviceMode`: `normal`, `pass`, `clock` | «Normal», «Pass», «Stempeluhr»; gespeichert auf dem Gerät |
| Ansicht «Erweitert» | `useDetailed` | wie heute, pro Gerät |
| Gästebestellung | `GuestOrder` | Was Gäste bestellen. «Bestellung» allein bleibt die Bestellung beim Lieferanten (`PurchaseOrder`) |
| Bon | `GuestOrder` auf dem Bildschirm | Die Gästebestellung auf der Schiene |
| Küchenmonitor | Funktion `kitchen_display` | Bildschirm mit den Bons |
| Pass | Gerätemodus `pass` | Gerät, auf dem erfasst und ausgegeben wird |
| Neu, In Arbeit, Fertig, Unterwegs, Ausgegeben | Ereignisse `placed`, `started`, `ready`, `out`, `served` | Schritte eines Bons; «Unterwegs» nur bei Lieferung |
| Zurückholen, Storniert | `recalled`, `cancelled` | Bon zurück auf die Schiene; Bon fällt weg |
| Abholnummer | `pickupNumber` | fortlaufend je Geschäftstag ab 1 |
| Alles offen | Abfrage `guestOrders.openTotals` | Summe der offenen Positionen (in der Systemgastronomie «all day») |
| Kurz-Bon | `shortTicket` | Bon einer Plattform nur mit Nummer, Kanal und Zeit |
| Geschäftstag | `Business.businessDayEndsAt` | Tag für Kasse und Bons; endet um 04:00, änderbar |
| Abgabe | `serving`: `here`, `takeaway`, `delivery` | «hier», «mitnehmen», «Lieferung»; setzt die MWST |
| Kanal | `channel` | vom Betrieb benannter Eingang (Theke, Telefon, Website, Plattform 1); nur ein Etikett, keine Anbindung |
| Beleg | `Voucher` | Quittung, Rechnung, Lieferschein eines Lieferanten als Ausgabe. Nie «Quittung» für etwas, das Randen erstellt |
| Kassenbuch | `CashEntry` | jede Bewegung von Bargeld, nur angefügt |
| Tagesabschluss | `Closing` | Zählen und Abschliessen des Geschäftstags |
| Kassendifferenz | `difference` | gezählt minus erwartet, ruhig gezeigt |
| Abschöpfung | `skim` | Geld aus der Kasse in Tresor oder Bank |
| Fahrerkasse | `driver_float`, `driver_settlement` | Wechselgeld und Abrechnung einer Fahrerin oder eines Fahrers |
| Monatspaket | `MonthPackage` | Dateien des Monats für die Treuhand |
| Zeit-Ledger | `TimeEntry` | Stempelungen, nur angefügt |
| Kommen, Pause, Weiter, Gehen, Korrektur | `clock_in`, `break_start`, `break_end`, `clock_out`, `correction` | Buchungsarten der Zeit |
| Monatsblatt | – | Arbeitszeit einer Person im Monat, zum Unterschreiben |
| Regelwerk | `Business.ruleSet`: `arg`, `l_gav`, `gav_bakery`, `gav_meat` | Arbeitsgesetz allein, L-GAV, GAV Bäckerei, GAV Fleisch |
| Betriebskalender | `Business.calendar`, Tabelle `closures` | Öffnungstage, Ruhetage, Betriebsferien, Saison |
| Saison | `seasons` | wiederkehrender Zeitraum, in dem der Betrieb offen ist. Nicht der «Saisonbetrieb» des L-GAV |
| Standplatz | `Pitch` | Ort, an dem derselbe Stand verkauft; kein zweiter Betrieb |
| Anlass (Stand) | `Pitch` mit Datum | Standplatz mit Datum; nicht der Auftrag eines Caterings (`dispatch`) |
| Bewilligung | `Permit` | eingetragene Bewilligung mit Ablauf |
| Varianten | `VariantGroup`, `VariantOption` | Grösse, Wahl (Fleisch, Sauce), Extra mit Aufpreis, «ohne» |
| Dokument-Ansicht | Route `/document` | zeigt ein PDF in der App vor Drucken, Sichern, Teilen |
| Stile der Dokumente | `overview`, `slip`, `form` | «Übersicht» (A4, Kacheln), «Streifen» (80 mm), «Formular» (nüchtern, zum Unterschreiben und für Behörden) |
| Vorbestellung | `Preorder` | Bestellung von Kundschaft für einen Tag (Torte, Platte) |
| Verkauf nach Gewicht | Funktion `counter_sales` | Tagessumme je Artikel in kg oder Stück |
| Zerlegen | Funktion `cutting` | ein Stück, viele Teilstücke, Kosten nach Wert verteilt |
| Backplan | Funktion `bake_plan` | was morgen gebacken wird |
| Retoure, Verbleib | `return`, `destination` | was am Abend zurückkommt und wohin es geht |

### 2.2 Ebenen

| Ebene | Gespeichert | Wer wählt |
| --- | --- | --- |
| Betriebsart | Betrieb | Einrichten, später «Betrieb › Funktionen» |
| Modul | – (Gruppe im Register) | Katalog zeigt Module; ein Tipp schaltet die vorgeschlagenen Funktionen des Moduls ein |
| Funktion | Betrieb (`Business.modules`) | Einrichten schlägt vor, jede einzeln schaltbar |
| Option | Betrieb (`Business.featureOptions`) | aufklappbar je Funktion |
| Rolle | Betrieb (Rolle der Person, Standard im Register) | Inhaber:in |
| Gerätemodus | Gerät (`localStorage` `randen:device-mode`) | auf dem Gerät, Verlassen mit PIN |
| Ansicht «Erweitert» | Gerät (`randen:extras`) | wie heute |

Ausschalten blendet nur aus: Daten bleiben und rechnen weiter, Adressen bleiben erreichbar (ADR-0015). Eine Rolle ohne Zugriff blendet genauso aus.

### 2.3 Das Register `FEATURE_CATALOG`

Datei `packages/core/src/domain/feature-catalog.ts`, reine Daten, einzige Quelle für Navigation, Einrichten, Katalog-Seite und Tests. Je Eintrag:

| Feld | Inhalt |
| --- | --- |
| `id` | `FeatureId` in snake_case, nie umbenannt |
| `group` | `FeatureGroupId` (Modul) |
| `core` | `true` für Teile des Kerns: nie schaltbar |
| `requires` | harte Abhängigkeiten, über alle Stufen aufgelöst (Ein- und Ausschalten) |
| `uses` | weiche Abhängigkeiten: nutzt sie, wenn an |
| `options` | Liste `{ key, type, default, values?, detailed }`; `type` ist `boolean`, `enum`, `number`, `minutes`, `rappen`, `time`, `list`; `key` in camelCase |
| `roles` | Zugriff je Rolle: `all`, `work`, `none` (Abschnitt 2.7) |
| `suggest` | je Betriebsart `on`, `answer`, `off`, dazu die Antworten, die einschalten |
| `detailed` | Kennungen der Teile, die nur «Erweitert» zeigt |
| `stage` | `local` oder `server`; heute stehen nur gebaute Funktionen mit `local` im Register |
| `availability` | heute immer `available`; für Kern-Teile per Test nie etwas anderes |

Texte stehen nie im Kern (K-08): Name, ein Satz und «Was du danach siehst» je Funktion, Name und Satz je Modul, Name je Option in `apps/web/src/features/settings/messages.ts` unter `catalog.functions`, `catalog.groups`, `catalog.options`. Ein Test verlangt für jede Kennung alle Texte und prüft sie auf «du», «ss», Ausrufezeichen und verbotene ganze Wörter («Paket», «Pakete», «freischalten», «Abo»); «Monatspaket» bleibt erlaubt.

### 2.4 Kern und Module

Zusammen: 9 Teile im Kern, 11 Module mit dem Kern, 31 schaltbare Funktionen (11 bestehende, 20 neue). Dazu kommt in Stufe 2 das Modul «Geräte und Netz» mit drei Funktionen, die erst mit ihrem Paket ins Register kommen. `Business.modules` bekommt darum `max(64)` statt `max(20)` an allen drei Stellen (K-09).

**Kern** · `core` · «Was jede Küche braucht, immer dabei.» · Stufe lokal · nie schaltbar, nie an `availability` gebunden (LMG Art. 26, K-34)

| Teil | Kennung | Inhalt | Status |
| --- | --- | --- | --- |
| Heute | `today` | Cockpit, Liste «Heute», «＋ Erfassen», Suche | besteht |
| Lager | `stock` | Wareneingang, Ablauf, Abschreiber, Inventur, Journal | besteht |
| Artikel und Lieferanten | `articles` | Stammdaten, Preisverlauf | besteht |
| Rezepte | `recipes` | Wareneinsatz, Marge, Preisänderung (ADR-0016), Varianten (AP-14); am Stand heisst es «Angebot» | besteht, erweitert |
| Allergene | `allergens` | Allergenliste für das Personal, Allergen-Aushang für die Theke; zieht aus `menu_card` in den Kern | verschoben in AP-1 |
| Selbstkontrolle | `haccp` | Temperaturen, Reinigungsplan, Bericht für die Kontrolle, Umfang «einfach», «üblich», «ausführlich» (AP-17) | besteht, erweitert |
| Betriebskalender | `calendar` | Öffnungstage, Ruhetage, Betriebsferien, Saison | neu in AP-17 |
| Erinnerungen | `reminders` | Liste «Heute», Kalenderdatei, Zahl am App-Symbol | neu in AP-8 |
| Daten des Betriebs | `data` | Sichern, Zurückholen, Importieren aus Datei, Exportieren, Alles löschen | besteht, Import in AP-9 |

Dazu gehören ohne eigene Kennung: Dokument-Ansicht und Drucken (AP-15), Gerätemodus (AP-1), Geschäftstag (AP-13).

**Küche** · `kitchen` · «Selbst herstellen, planen und ausliefern.» · Stufe lokal

| Funktion | Kennung | Braucht | Status |
| --- | --- | --- | --- |
| Produktion | `production` | – | besteht |
| Menüplan | `planning` | – | besteht |
| Mahlzeiten zählen | `meals` | – | besteht |
| Auslieferung | `dispatch` | `production` | Platzhalter; gebaut spätestens in AP-18 |
| Wo ist was? | `places` | – | besteht |

**Einkauf** · `purchasing` · «Ware holen und bestellen.» · Stufe lokal

| Funktion | Kennung | Braucht | Status |
| --- | --- | --- | --- |
| Einkauf im Markt | `market` | – | besteht |
| Bestellen bei Lieferanten | `ordering` | – | besteht |

Belege und Lieferscheine lesen, Barcode und QR-Rechnung sind Optionen des Kerns (`stock`) und von `vouchers`, keine eigenen Funktionen (AP-9).

**Speisekarte und Gäste** · `guests` · «Was Gäste sehen: Karte, Aushang und Bilder.» · Stufe lokal

| Funktion | Kennung | Braucht | Status |
| --- | --- | --- | --- |
| Speisekarte | `menu_card` | – | besteht; Karten, Wochenmenü, Gästeansicht, Export, Thekenschild als Option |
| Bilder und Texte für Gäste | `guest_media` | – (nutzt `menu_card`, `pitches`) | neu in AP-11 |

**Küchenmonitor** · `guest_orders` · «Bestellungen von Gästen kommen als Bon auf den Bildschirm und gehen mit einem Tipp hinaus.» · Stufe lokal (ein Gerät; Kopplung im WLAN als Option)

| Funktion | Kennung | Braucht | Status |
| --- | --- | --- | --- |
| Küchenmonitor | `kitchen_display` | – (nutzt `menu_card`, `sales`, `cash_book`) | neu in AP-13 |
| Lieferung an Gäste | `guest_delivery` | `kitchen_display` | neu in AP-13 |

**Kasse und Belege** · `books` · «Belege, Kasse und Monat für die Treuhand, ohne Buchhaltung.» · Stufe lokal

| Funktion | Kennung | Braucht | Status |
| --- | --- | --- | --- |
| Kassenbuch und Tagesabschluss | `cash_book` | – | neu in AP-16 |
| Belege | `vouchers` | – (nutzt `market`, `ordering`, `cash_book`) | neu in AP-16 |
| Monatspaket | `month_package` | – (nutzt `cash_book`, `vouchers`, `payroll_export`) | neu in AP-16 |

**Team und Zeit** · `team_time` · «Wer arbeitet, wann, und was die Treuhand für den Lohn braucht.» · Stufe lokal

| Funktion | Kennung | Braucht | Status |
| --- | --- | --- | --- |
| Team | `team` | – | besteht; erweitert in AP-2 |
| Stempeln | `time_clock` | `team` | neu in AP-3 |
| Dienstplan | `roster` | `team` (nutzt `time_clock`, `absences`, `numbers`) | neu in AP-4 |
| Abwesenheiten und Saldi | `absences` | `team` | neu in AP-5 |
| Monatsabschluss und Lohn-Export | `payroll_export` | `time_clock` (nutzt `absences`) | neu in AP-6 |

**Selbstkontrolle** · `self_check` · «Mehr als die Pflicht: Listen, Übergabe und Schulungen.» · Stufe lokal. Die Pflicht selbst ist Kern (`haccp`).

| Funktion | Kennung | Braucht | Status |
| --- | --- | --- | --- |
| Checklisten | `checklists` | – | neu in AP-7 |
| Übergabe | `handover` | – | neu in AP-7 |
| Schulungsnachweise | `trainings` | `team` | neu in AP-7 |

**Zahlen** · `figures` · «Umsatz, Wareneinsatz und Kosten im Überblick.» · Stufe lokal

| Funktion | Kennung | Braucht | Status |
| --- | --- | --- | --- |
| Verkäufe | `sales` | – | Befehle in AP-0, Seiten in AP-0 und AP-10 |
| Budget und Zahlen | `numbers` | – (nutzt `sales`, `time_clock`) | besteht; Kostenradar in AP-10 |

**Standplätze und Bewilligungen** · `stands` · «Wo der Stand heute steht und welche Bewilligung wann abläuft.» · Stufe lokal

| Funktion | Kennung | Braucht | Status |
| --- | --- | --- | --- |
| Standplätze | `pitches` | – | neu in AP-17 |
| Bewilligungen | `permits` | – | neu in AP-17 |

**Laden und Theke** · `shop_counter` · «Was zwischen Backstube oder Werkstatt, Theke und Kundschaft geschieht.» · Stufe lokal

| Funktion | Kennung | Braucht | Status |
| --- | --- | --- | --- |
| Vorbestellungen | `preorders` | – | neu in AP-18 |
| Verkauf nach Gewicht | `counter_sales` | – | neu in AP-18 |
| Etiketten für Abgepacktes | `packed_labels` | `production` | neu in AP-18 |
| Zerlegen | `cutting` | – | neu in AP-18 |
| Backplan | `bake_plan` | `production` (nutzt `dispatch`, `preorders`, `sales`) | neu in AP-18 |

**Geräte und Netz** · `network` · «Mehrere Geräte und Standorte über Netze.» · Stufe Server (`stage: server`). Kommt erst mit Albans JA zu E-24 ins Register und ist nie Teil des Kerns (Abschnitt 7.5).

| Funktion | Kennung | Braucht | Status |
| --- | --- | --- | --- |
| Konten und Abgleich | `sync` | – | Stufe 2, AP-20 |
| Mitteilungen | `push` | `sync` (nutzt `reminders`) | Stufe 2, AP-21 |
| Mehrere Standorte | `locations` | `sync` | Stufe 2, AP-24 |

### 2.5 Die elf Funktionen von ADR-0015 im Katalog

| Funktion | Kennung | Modul neu | Änderung |
| --- | --- | --- | --- |
| Speisekarte | `menu_card` | Speisekarte und Gäste | Allergenliste für das Personal wandert in den Kern (`allergens`) |
| Bestellen bei Lieferanten | `ordering` | Einkauf | – |
| Einkauf im Markt | `market` | Einkauf | – |
| Produktion | `production` | Küche | – |
| Menüplan | `planning` | Küche | – |
| Mahlzeiten zählen | `meals` | Küche | – |
| Auslieferung | `dispatch` | Küche | – |
| Verkäufe | `sales` | Zahlen | wird in AP-0 und AP-10 gebaut |
| Budget und Zahlen | `numbers` | Zahlen | – |
| Wo ist was? | `places` | Küche | – |
| Team | `team` | Team und Zeit | – |

Diese elf bilden `LEGACY_MODULE_IDS`. Ein Betrieb ohne Liste hat diese elf (mit «Erweitert») oder `STARTER_MODULES` (ohne), nie das ganze Register (K-09).

### 2.6 Abhängigkeiten zwischen Modulen

- **Hart** (Register `requires`): `dispatch` → `production`; `guest_delivery` → `kitchen_display`; `time_clock`, `roster`, `absences`, `trainings` → `team`; `payroll_export` → `time_clock` → `team`; `packed_labels`, `bake_plan` → `production`. Einschalten zieht die Kette mit, Ausschalten nimmt alles mit, was darauf baut, über alle Stufen (heute nur eine).
- **Weich** (Register `uses`): Küchenmonitor nutzt Speisekarte (Kacheln), Verkäufe (Buchen) und Kassenbuch (Umsatz); Kasse und Belege nutzt Einkauf (an Lager buchen), Zahlen und Team und Zeit (Lohn im Paket); Dienstplan nutzt Stempeln, Abwesenheiten und Zahlen (Personalkosten); Backplan nutzt Auslieferung, Vorbestellungen, Verkäufe; Bilder für Gäste nutzt Speisekarte und Standplätze.
- Kasse und Belege braucht hart nur den Kern. Kein Modul braucht hart «Zahlen».

### 2.7 Rollen und Standard je Modul

Rollen heute: `owner` Inhaber:in, `chef` Küchenchef:in, `cook` Köch:in, `service` Service, `purchasing` Einkauf, `other` Andere. Neu in AP-2: `counter` Verkauf, `driver` Fahrer:in, `helper` Aushilfe, `trainee` Lernende:r. Eine Person kann mehrere Rollen haben (`StaffMember.roles`).

Zugriff: `all` = sehen, bedienen, Beträge und Einstellungen; `work` = mitarbeiten ohne Lohn, Marge, Kassenstand und Einstellungen; `none` = ausgeblendet wie eine ausgeschaltete Funktion. Inhaber:in hat immer `all` (K-16). Jede Person sieht ihre eigenen Stunden, Saldi und ihren eigenen Lohn.

| Modul | owner | chef | cook, trainee | service | counter | driver | helper | purchasing | other |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Kern | all | all | work | work | work | work | work | work | work |
| Küche | all | all | work | none | none | none | work | work | work |
| Einkauf | all | all | work | none | none | none | none | all | none |
| Speisekarte und Gäste | all | all | work | work | work | none | work | none | work |
| Küchenmonitor | all | all | work | work | work | work | work | none | work |
| Kasse und Belege | all | work | none | work | work | work | work | work | none |
| Team und Zeit | all | work | work | work | work | work | work | work | work |
| Selbstkontrolle | all | all | work | work | work | work | work | work | work |
| Zahlen | all | all, Personalkosten nur nach E-11 | none | none | none | none | none | none | none |
| Standplätze | all | all | work | work | work | work | work | work | work |
| Laden und Theke | all | all | work | none | work | none | work | work | none |

`work` in «Team und Zeit» heisst: eigene Stempelungen, eigener Plan, eigene Saldi. Lohnbeträge sieht nur `owner` (E-11). Der Betrieb kann jede Zelle ändern, nur nicht die Zeile `owner`.

### 2.8 Gerätemodus

- Werte: `normal` («Normal»), `pass` («Pass», Küchenmonitor im Vollbild, ab AP-13), `clock` («Stempeluhr», ab AP-3). AP-1 baut nur den Rahmen und `normal`.
- Gespeichert in `localStorage` unter `randen:device-mode`, nicht in der Sicherung; neue Zeile in `docs/nebenwirkungen.md` (K-41).
- Rahmen ohne `AppShell`, wie die Gästeansicht. Verlassen mit langem Druck (2 Sekunden) auf «Verlassen», ab AP-2 zusätzlich mit der PIN einer Rolle mit `all`. Anleitung «Geführter Zugriff» für das iPad in der App.
- Zwei Fenster auf demselben Gerät teilen den Modus; die Abholanzeige ist darum eine eigene Adresse, kein Modus.
- Adressen: `/pass` (Pass), `/pass/pickup` (Abholanzeige) und `/clock` (Stempeluhr) laufen wie die Gästeansicht ohne `AppShell`; die Dokument-Ansicht `/document` hat einen eigenen Kopf mit Zurück und Teilen.

### 2.9 Umfang

| Umfang | Kennung | Setzt |
| --- | --- | --- |
| Schlank | `lean` | nur die Funktionen mit «an» für die Betriebsart; Optionen auf dem kleinsten Wert (Selbstkontrolle «einfach») |
| Üblich | `usual` | Vorschlag aus Betriebsart und Antworten (heute `proposeSetup`) |
| Alles | `all` | jede Funktion der Stufe lokal |
| Eigene Auswahl | `custom` | erscheint, sobald ein Schalter vom gewählten Umfang abweicht |

«Anderer Betrieb» bekommt «Üblich», nicht alle Funktionen. Die Demo nennt ihre Funktionen ausdrücklich.

### 2.10 Optionen der neuen Funktionen

Zeiten und Schwellen ohne Quelle sind Annahmen und heissen in der App «Richtwert».

| Funktion | Option (`key`) | Werte | Standard | Abweichung |
| --- | --- | --- | --- | --- |
| `kitchen_display` | `withStarted` | ja, nein | nein | – |
| | `channels` | Liste | «Theke» | Pizza: Theke, Telefon, Website, Plattform 1 |
| | `callout` | `number`, `pager`, `name` | `number` | – |
| | `targetMinutes` | Minuten oder leer | 5 | Döner 3, Pizza 15 (Theke) |
| | `flash` | `on`, `calm` | `on` | «Bewegung reduzieren» erzwingt `calm` |
| | `sound` | ja, nein | nein | Pizza ja |
| | `keepAwake` | ja, nein | ja | – |
| | `pickupScreen` | ja, nein | nein | – |
| | `recallMinutes` | Minuten | 15 | – |
| | `bookSales` | ja, nein | ja | – |
| | `bookStock` | ja, nein | nein | – |
| | `amounts` | ja, nein | nein | an beim Pizza-Lieferdienst (Lieferung mit Fahrerkasse, E-03) |
| | `shortTicket` | ja, nein | nein | Pizza ja |
| | `pairing` | ja, nein | nein, Versuch | AP-19 |
| `guest_delivery` | `targetMinutes` | Minuten | 30 | – |
| | `assignDriver` | ja, nein | ja | – |
| | `paymentNote` | ja, nein | ja | – |
| | `departureTemperature` | ja, nein | nein | Pizza ja, ab AP-17 (Stichprobe Transportbox; die Messart `transport` kommt mit AP-17) |
| `cash_book` | `register` | `system`, `open` | aus dem Einrichten | – |
| | `counting` | `denominations`, `total` | `denominations` | Stand: `total` |
| | `payments` | `cash`, `card`, `payment_app`, `platform`, `invoice` | bar, Karte, Bezahl-App | Stand: bar (Bezahl-App nach Antwort); Pizza: dazu Plattform |
| | `float` | Rappen | leer, dann vom Vortag | – |
| | `differenceThreshold` | Rappen | 2000 (Erweitert) | – |
| | `driverCash` | ja, nein | nein | Pizza ja |
| | `tipsPot` | ja, nein | nein (Erweitert) | – |
| | `blindCount` | ja, nein | nein (Erweitert) | – |
| `vouchers` | `readText` | ja, nein | ja ab AP-9 | – |
| | `keepImage` | ja, nein | ja (E-08) | – |
| | `toStock` | `ask`, `always`, `never` | `ask` | ohne Einkauf `never` |
| | `expenseKinds` | Liste | Ware, Getränke, Verpackung, Reinigung, Fahrzeug und Lieferung, Plattform und Gebühren, Miete und Nebenkosten, Unterhalt und Geräte, Übriges (Erweitert) | – |
| `month_package` | `images` | ja, nein | ja | – |
| | `csvSeparator` | `semicolon`, `comma` | `semicolon` (Erweitert) | – |
| `haccp` (Kern) | `scope` | `simple`, `usual`, `full` | `simple` bis 9 Personen, `usual` ab 10 | `full` für Produktionsküche, Spital und Heim |
| `time_clock` | `pin` | ja, nein | ja ab 3 Personen | – |
| | `breaks` | `clock`, `auto_rule`, `none` | `clock` | – |
| | `rounding` | `none` | `none`; weitere Werte nur mit Quelle in `fakten.md` (GAV Fleisch: höchstens 5 Minuten, im Mittel ausgeglichen) | – |
| | `selfCorrection` | ja, nein | nein | – |
| `roster` | `weekStart` | Wochentag | Montag | – |
| | `shiftTemplates` | Liste | leer, mit «geteilter Dienst» als Vorlage | – |
| | `ruleCheck` | `warning`, `hint` | `hint` | – |
| `payroll_export` | `tips` | ja, nein | nein | – |
| | `tipsKey` | `hours`, `fixed` | `hours` | – |
| | `tipsAhv` | `yes`, `no`, `trustee` | `trustee` | – |
| `team` | `wageVisibility` | `owner`, `owner_chef` | `owner` (E-11) | – |

Neue Felder am Betrieb, alle optional: `featureOptions` (AP-1), `businessDayEndsAt` (AP-13, «04:00»), `ruleSet`, `seasonal`, `smallBusiness` (AP-2), `canton` (AP-5, gefragt beim ersten Bedarf), `vatMethod` (`none`, `effective`, `flat_rate`, `imbiss_flat`, `unknown`) und `flatRates` (AP-16), `calendar` (AP-17).

### 2.11 Betriebsarten

Gewählt in zwei Schritten: erst die Gruppe, dann die Art. «Anderer Betrieb» steht unter den Gruppen. Neue Kennungen werden an `BusinessKindSchema` angehängt; die Bezeichnungen ziehen nach `messages.ts` (TD-04). **Erste Kunden** sind markiert.

| Gruppe | Art | Kennung | Ein Satz | Neu |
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
| Café und Bar | Café und Kaffeebar · **erste Kunden** | `cafe` | «Kaffee und Getränke, Gebäck und kleine Küche für Toast, Salat und Suppe.» | Bezeichnung neu (heute «Café und Bar») |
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

7 Gruppen, 23 Arten und «Anderer Betrieb». Neue Kennungen: `chestnut_stand`, `ice_cream`, `food_truck`, `market_stall`, `kiosk`, `popup`, `kebab`, `pizza_delivery`, `bar`, `butcher`.

### 2.12 Fragen beim Einrichten

Höchstens 11 Bildschirme, je unter 20 Sekunden, zusammen unter 5 Minuten. Gruppe und Art stehen auf einem Bildschirm (die Arten erscheinen unter der gewählten Gruppe). Die Antworten werden nicht gespeichert, nur ihr Ergebnis. Fragen sprechen eine Person mit «du» an (K-10).

| Bildschirm | Frage | Antworten | Wirkung | Für |
| --- | --- | --- | --- | --- |
| Start | – | «Randen einrichten», «Erst ein Beispiel ansehen» | Demo der gewählten Art, wo es eine gibt | alle |
| Gruppe, Art | «Was für einen Betrieb führst du?» | 7 Gruppen, dann die Arten | Vorschlag der Art | alle |
| Ware | «Woher kommt deine Ware?» | wie heute | `market`, `ordering` | alle |
| Team | «Wie viele Personen arbeiten in deinem Betrieb, mit Aushilfen?» | «Ich allein oder zu zweit», «3 bis 9», «10 oder mehr» (`solo`, `small`, `large`) | `team`, `places`, Ansicht, Umfang der Selbstkontrolle | alle |
| Dein Team | «Arbeitet dein Team in Schichten?» und «Wie erfasst du heute die Arbeitszeit deines Teams?» | ja, nein; «Auf Papier», «Mit einer Tabelle», «Gar nicht», «Mit einem anderen Programm» | `roster`; `time_clock` ausser bei «anderes Programm» | Team ab 3; erscheint erst, wenn `time_clock` im Register steht (AP-3) |
| Gäste | «Wie kommt das Essen zu deinen Gästen?» (mehrfach) und «Wie nimmst du heute Bestellungen auf?» | «Hier im Lokal», «Zum Mitnehmen», «Geliefert»; «Mündlich an der Theke», «Mit einer Kasse», «Telefon und Zettel», «Tablets von Plattformen» | MWST neuer Gerichte; `guest_delivery`; `kitchen_display` an, ausser bei «Mit einer Kasse» (K-01) | Stand und mobil, Take-away, Café und Bar |
| Selbst machen | «Machst du selbst, was du verkaufst?» | «Das meiste», «Einiges», «Nein, ich kaufe es fertig ein» | `production` an, vorgeschlagen, aus | Glace, Foodtruck, Marktstand, Kiosk, Pop-up, Café |
| Wann und wo | «Wann und wo verkaufst du?» | «Das ganze Jahr», «In einer Saison» (Monate vorbelegt), «Nur an Anlässen»; «Immer am selben Platz», «An wechselnden Plätzen», «An Märkten und Anlässen» | Saison im Kalender; `pitches`, `permits` | Stand und mobil; Hotelküche nur «Hast du das ganze Jahr offen?» |
| Werkstatt | «Wie kaufst du Fleisch ein?», «Arbeitet jemand in der Nacht?» | «Ganze Tiere oder Hälften», «Viertel und grosse Stücke», «Fertig zugeschnitten»; ja, nein | `cutting`; Nachtregeln im Regelwerk | Metzgerei; Bäckerei nur die Nacht |
| Laden | «Was gehört zu deinem Laden?» (mehrfach) | «Abgepackte Ware für andere Läden», «Filialen oder Wiederverkäufer», «Bestellungen für einen bestimmten Tag», «Ein Café oder Take-away» | `packed_labels`, `dispatch`, `preorders`, `menu_card` | Bäckerei, Metzgerei |
| Zahlen | «Wie zahlen deine Gäste?» (mehrfach) und «Hast du eine Kasse, die einen Tagesabschluss druckt?» | bar, Karte, Bezahl-App; ja, nein | `cash_book` mit `payments` und `register` | alle mit Verkauf an Gäste (nicht Spital und Heim, Kita, Produktionsküche) |
| Name | «Wie heisst dein Betrieb?» | Text | – | alle |
| Funktionen | «Das richtet Randen für dich ein» | nach Modulen, Umfang wählbar | speichern mit «Fertig» | alle |

Später gefragt, nicht im Einrichten: «Wer macht deine Buchhaltung?» und «Bist du MWST-pflichtig?» beim ersten Monatspaket; der Kanton beim ersten Feiertag oder Dienstplan; das Regelwerk beim ersten Stempeln (vorgeschlagen nach Art, Abschnitt 2.13); «Welche Kühlgeräte hast du?» und «Was verkaufst du?» als erste Karten in «Heute».

### 2.13 Startmodule je Art

Legende: **An** = vorgeschlagen; **Antwort** = die genannte Frage entscheidet; alles Übrige bleibt aus. Einkauf entscheidet immer die Ware, `team` immer die Teamgrösse. Das Regelwerk ist ein Vorschlag mit Quelle.

| Art | An | Antwort | Schlüsseloptionen | Regelwerk |
| --- | --- | --- | --- | --- |
| Marronistand | `cash_book`, `vouchers`, `pitches`, `permits` | `month_package` (später gefragt) | Saison 1.10. bis 31.3.; `counting` total; `payments` bar (Bezahl-App nach Antwort); `haccp.scope` simple ohne Kühlgerät; MWST neuer Angebote zum Mitnehmen | L-GAV, Grenzfall |
| Glace und Gelato | `menu_card`, `checklists`, `cash_book`, `vouchers` | `production` (Selbst machen), `pitches`, `permits` (Wann und wo), `guest_media`, `team` | Saison 1.4. bis 30.9.; Messpunkt «Glacevitrine» mit Grenzwert vom Betrieb; Aufgabe «Softeismaschine reinigen» | L-GAV, Grenzfall |
| Foodtruck | `menu_card`, `checklists`, `cash_book`, `vouchers`, `pitches`, `permits`, `guest_media` | `production`, `kitchen_display` (Gäste), `team` | Wochenplan der Standplätze; Händewaschen, Wasser, Heisshalten | L-GAV |
| Marktstand | `cash_book`, `vouchers`, `pitches`, `permits` | `production`, `menu_card`, `team` | Markttage im Wochenplan | L-GAV, Grenzfall |
| Kiosk | `cash_book`, `vouchers` | `production`, `menu_card`, `numbers`, `team` | Ablauf zuerst in «Heute»; Abschreiber am Abend mit einem Knopf | Arbeitsgesetz, Grenzfall |
| Pop-up, Buvette | `menu_card`, `cash_book`, `vouchers`, `pitches`, `permits` | `kitchen_display`, `production`, `team` (Freiwillige ohne Lohn) | Abschluss je Anlass | L-GAV |
| Imbiss und Take-away | `menu_card`, `cash_book`, `vouchers` | `kitchen_display` (Gäste), `checklists`, `team`, `time_clock` | `kitchen_display.targetMinutes` 5; Abholnummer ab 1; Messpunkte Fritteuse, Heisshalten | L-GAV |
| Dönerstand und Kebab | `menu_card`, `cash_book`, `vouchers`, `checklists` | `kitchen_display` (Gäste), `team`, `time_clock` | Ziel 3 Minuten; Messpunkte Drehspiess, Auftauen mit Datum, Restspiess am Abend; Tierart neben jedem Gericht | L-GAV |
| Pizza-Lieferdienst | `production` («Teig und Saucen»), `menu_card`, `kitchen_display`, `guest_delivery`, `cash_book`, `vouchers`, `team`, `time_clock`, `checklists` | `roster` (Dein Team), `guest_media` | Ziel Theke 15, Lieferung 30; Ton an; Fahrer:in zuteilen; `driverCash` an; `amounts` an; Kurz-Bon an; Transportbox als Stichprobe (ab AP-17) | L-GAV |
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
| Spital und Heim | `menu_card`, `production`, `planning`, `meals`, `numbers`, `places`, `checklists`, `team`, `time_clock`, `roster` | – | `haccp.scope` full | Arbeitsgesetz, L-GAV unklar |
| Kita, Schule und Mittagstisch | `planning`, `meals` | `team`, `time_clock` | Kalender mit Schulferien | Arbeitsgesetz |
| Catering und Events | `menu_card`, `production`, `planning`, `dispatch`, `numbers`, `places`, `checklists`, `team`, `time_clock`, `cash_book`, `vouchers`, `permits` | `roster`, `guest_media` | Anlässe bleiben Aufträge in `dispatch` | L-GAV |
| Produktionsküche | `production`, `planning`, `dispatch`, `numbers`, `places`, `checklists`, `team`, `time_clock`, `roster` | `packed_labels` (Laden) | `haccp.scope` full | Arbeitsgesetz |
| Anderer Betrieb | Umfang «Üblich»: `menu_card`, `cash_book` | Ware, Team, Selbst machen | – | Arbeitsgesetz |

Für `team`, `time_clock` und `roster` gehen die Antworten der Art vor: Bei «Ich allein oder zu zweit» bleiben alle drei aus (Leitsatz 2); «Mit einem anderen Programm» lässt `time_clock` aus; «Schichten: nein» lässt `roster` aus, wo die Art ihn nur als Antwort führt.

### 2.14 Die ersten Kunden in einem Satz je Betrieb

- **Imbiss:** Kern, Einkauf im Markt, Speisekarte, Küchenmonitor an der Theke, Kasse und Belege; Stempeln erst mit Aushilfen.
- **Dönerstand:** wie Imbiss, dazu Checklisten mit Restspiess am Abend und die Selbstkontrolle für Drehspiess und Auftauen; Speisekarte mit Tierart und Allergenen je Variante.
- **Pizza-Lieferdienst:** Kern, Einkauf, Produktion für Teig und Saucen, Speisekarte, Küchenmonitor mit Lieferung und Fahrerkassen, Kasse und Belege, Team mit Stempeln für Fahrer:innen.
- **Café und Kaffeebar:** Kern, Einkauf, Speisekarte mit Rezept je Getränk, Checklisten für Maschine und Milch, Kasse und Belege; Stempeln für Aushilfen nach Antwort.

### 2.15 Die kleinste Einrichtung

Eine Person am Marronistand:

- **An:** Kern mit Betriebskalender (Saison «Marroni» 1.10. bis 31.3.), Selbstkontrolle «einfach» ohne Kühlgerät, Angebot in einfacher Form (Marroni 100 g, 200 g); `cash_book` mit «nur Total» und bar (Bezahl-App nach Antwort), `vouchers`; `pitches` mit einem festen Platz, `permits` mit einer Bewilligung bis 31.3.
- **Tabs auf dem iPhone:** Heute · Lager · ＋ · Kasse · Mehr. Regel: Ist `cash_book` an und weder `menu_card` noch `ordering`, wird «Kasse» der vierte Tab.
- **Ein Tag:** 8 bis 9 Taps und 2 Beträge, unter 90 Sekunden (Ziel zum Messen): Wasser abhaken, Röstpfanne abhaken, Weggeworfen mit Mengen-Rad, Tagesabschluss mit dem Total in bar und über die Bezahl-App.
- **Unsichtbar:** Speisekarte, Bestellen, Produktion, Menüplan, Küchenmonitor, Zahlen, Team, Stempeln, Lohn, Charge, Lagerbereich, Etikett, Person, PIN, Stückelung.

### 2.16 Demo-Betriebe

`demo.load` bekommt eine Art (`variant`); jede Demo nennt ihre Funktionen ausdrücklich. Alle Namen, Adressen, Telefonnummern und Preise sind erfunden.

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

---

## 3. Stufen

| Stufe | Was | Pakete | Bedingung |
| --- | --- | --- | --- |
| **1: lokal, ohne Server** | Alles läuft auf dem Gerät des Betriebs, offline, ohne Konto. Mehrere Geräte nur über Dateien, die die Person selbst weitergibt, und für Bons über die Kopplung im WLAN des Betriebs (Versuch) | Teil A, AP-0 bis AP-19 | kostenlos; Abschnitt 0.1 und ADR-0006, mit der Ausnahme aus W13 |
| **2: braucht Server** | Konten, Sync, Push, Zugang für Mitarbeitende, Speisekarte im Netz, mehrere Standorte, Assistent | AP-20 bis AP-25 | nur mit Albans JA (Abschnitt 0.1, E-24); bis dahin nur [ADR-0025](../adr/0025-konten-sync-und-push.md) als Entscheidungsvorlage und Nahtstellen im Code |
| **3: Vision** | Aushilfen-Pool, anonymer Branchenvergleich, Anbindungen | AP-30 bis AP-32 | nur in diesem Plan; braucht Server, Geld, Recht oder eine Änderung von CLAUDE.md durch Alban |

**Was Stufe 1 für Stufe 2 vorbereitet**, ohne einen Server zu bauen: UUIDv7, `updatedAt`, `deletedAt`, `commandId` und Ereignisse mit `actor` (bestehen); Ledger, die nur anfügen (Lager, Zeit, Kassenbuch, Bons); im Register das Feld `stage` (lokal oder Server) und das Feld `availability`; die Kopplung per QR aus AP-19 als Muster für das Koppeln weiterer Geräte; Befehle mit `commandId`, damit dieselben Befehle später über einen Abgleich oder eine Anbindung kommen können (ADR-0011).

---

## 4. Arbeitspakete

Jedes Paket nennt Modul, Ziel, Umfang, Abnahme, Abhängigkeiten, Grösse, Stufe, die ADRs, die Entscheide, die vorher fallen sollten (Abschnitt 8), und den Stand (offen, in Arbeit, fertig). Jedes Paket ergibt einen oder mehrere PRs mit je einem Thema.

Grössen: **S** ein kleiner PR; **M** ein bis zwei PRs mit neuem Feld, Abfrage oder Seite; **L** mehrere PRs oder neue Tabellen mit Befehlen, Seiten und Tests. Jedes Paket führt Register, Nebenwirkungen, Schulden, Glossar und Demo-Daten nach (Abschnitt 1.3, Regel 8).

AP-0 bis AP-12 und AP-20 bis AP-32 kommen aus dem Auftrag, zum Teil erweitert. AP-13 bis AP-19 sind neu aus W1, W2, W6 bis W11 und W13. Kürzel: **F-** Befund in `docs/fehler.md`, **TD-** Schuld in `docs/schulden.md`, **U-** Ungeklärtes in `docs/fehler.md`, **K-** Widerspruch (Abschnitt 6), **E-** Entscheid (Abschnitt 8).

### Teil A: Grundlage

- **Modul:** – · **Ziel:** Plan, Entscheide und Fakten, bevor Code entsteht.
- **Umfang:** Masterplan `docs/intern/ausbau.md` mit der Tabelle aus Abschnitt 0 des Auftrags (unverändert) und W1 bis W13; ADR-Entwürfe 0022 bis 0032 und `docs/adr/README.md`; `docs/fakten.md` Abschnitte 10 bis 13 («Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk», «Take-away, Lieferung und Stände», «Handwerk: Metzgerei und Bäckerei», «Buchführung, Kasse und Mehrwertsteuer»); `docs/plan.md` mit neuen Abschnitten und offenen Entscheiden; CLAUDE.md (Arbeitsweise 5), README und ADR-0020 nennen den wahren Stand «öffentlich seit 13.11.2026» (W12, Albans Entscheid); Bericht an Alban.
- **Abnahme:** Kein Produktcode geändert; `pnpm check` grün (Format, Sprachtest); Links mit einem Skript von Hand geprüft.
- **Braucht:** – · **Grösse:** M · **Stufe:** –
- **ADR:** [ADR-0022] bis [ADR-0032], alle «Entwurf, zur Bestätigung durch Alban»
- **Stand:** in Arbeit

### Stufe 1: lokal, ohne Server

**AP-0 Fundament**

- **Modul:** Kern, Zahlen (`sales`) · **Ziel:** Befunde mit hohem Risiko weg, Grundlage für neue Tabellen.
- **Umfang:** (1) F-06 und TD-51: Zustand «Allergene nicht erfasst», ein Import und ein Rezept ohne Zutaten sind nie «allergenfrei» oder «vegan»; (2) F-07 Markt anlegen, F-16 Bedarf je Plantag, F-25 Demo löscht nur eigene Daten, U-01 Formular «Betrieb»; (3) F-30 und TD-44: Befehle `sales.record` und `sales.list` (Portionen je Gericht und Tag, Umsatz ohne Rezept) und echte Seiten statt «Nicht gefunden»; (4) F-27: «Heute» wechselt um Mitternacht; (5) Sicherung: fehlende neue Tabellen in alten Dateien gelten als leer, eingefrorene Testdatei «Sicherung Stand 23.11.2026»; (6) `fehler.md` und `plan.md` zählen gleich (K-39).
- **Abnahme:** Befunde gestrichen und je mit Test belegt; alte Sicherung kommt zurück; `pnpm check` grün.
- **Braucht:** Teil A · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0008], [ADR-0017] · **Entscheide vorher:** –
- **Stand:** offen

**AP-1 Funktionen 2.0**

- **Modul:** Kern (Register) · **Ziel:** Jede Küche wählt ihre Komplexität bis zur Option (ADR-0022).
- **Umfang:** (1) Register `FEATURE_CATALOG` mit Modulen, transitiven Abhängigkeiten, Optionen, Rollen-Standard, Vorschlägen, «Erweitert»-Teilen, Stufe und `availability`; (2) Migration: `LEGACY_MODULE_IDS`, `max(64)`, `Business.featureOptions`, «Anderer Betrieb» mit «Üblich», Demo mit eigener Liste; (3) Katalog «Betrieb › Funktionen» mit Gruppen, Suche, Karten, «Was du danach siehst», Optionen, «braucht Team»; (4) Umfang Schlank, Üblich, Alles, Eigene Auswahl; (5) Rahmen des Gerätemodus mit `normal`; Allergene in den Kern; (6) Regel für die Fragen «Dein Team» (sichtbar ab AP-3); Definition of Done in CLAUDE.md ergänzt.
- **Abnahme:** Ein Imbiss zu zweit ist nach dem Einrichten so schlank wie heute; eine ausgeschaltete Funktion hinterlässt keine Spur in Navigation, Cockpit, «＋ Erfassen», Suche, Listen und Demo (Test); alter Betrieb ohne Liste, mit Liste und alte Sicherung bestehen die Tests.
- **Braucht:** AP-0 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0022] · **Entscheide vorher:** E-01, E-02
- **Stand:** offen

**AP-2 Team und Rollen**

- **Modul:** Team und Zeit (`team`) · **Ziel:** Wer im Betrieb arbeitet, mit Rechten, ohne mehr Daten als nötig (ADR-0030).
- **Umfang:** (1) `StaffMember` mit Rollen-Liste (neu `counter`, `driver`, `helper`, `trainee`), Pensum, Vertragsart, Wochenstunden, Stundenlohn oder Monatslohn, Ein- und Austritt, `adultFrom` nur bei Jugendlichen, Lernende mit Berufsschultagen, Verfügbarkeiten freiwillig; (2) Regelwerk, Saisonbetrieb und Kleinbetrieb am Betrieb; (3) Rechte je Rolle in den Use Cases durchgesetzt; (4) PIN als Hash in eigener Tabelle des Geräts, nicht in der Sicherung; Person wechseln mit PIN; Verlassen des Gerätemodus mit PIN; (5) Datenblatt für Mitarbeitende und Löschplan beim Austritt; (6) U-02, U-03, TD-55.
- **Abnahme:** Lohn sieht nur, wer darf (Test je Rolle); PIN nie im Export; ehrlicher Text «Die PIN schützt vor Blicken, nicht vor dem Auslesen des Geräts».
- **Braucht:** AP-1 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0022], [ADR-0030] · **Entscheide vorher:** E-11, E-12
- **Stand:** offen

**AP-3 Stempeln**

- **Modul:** Team und Zeit (`time_clock`) · **Ziel:** Arbeitszeit in unter 5 Sekunden, nach Gesetz und Vertrag nachvollziehbar (ADR-0023).
- **Umfang:** (1) Zeit-Ledger mit `clock_in`, `break_start`, `break_end`, `clock_out`, `correction`; Minuten als Ganzzahl, Saldi berechnet; (2) Gerätemodus «Stempeluhr»: Vollbild, Kacheln mit Vorname, PIN, zwei Taps, Anleitung «Geführter Zugriff», offline; (3) Plausibilität: Uhr zurückgestellt, vergessen auszustempeln, Korrektur durch die Küchenleitung mit Grund; (4) Monatsblatt im Stil «Formular» über die Dokument-Ansicht; (5) harte Regel in CLAUDE.md «Arbeitszeit ändert nur das Zeit-Ledger»; (6) Fragen «Dein Team» im Einrichten sichtbar.
- **Abnahme:** Stempelung unter 5 Sekunden; Eigenschaftstest über beliebige Buchungsfolgen; Monatsblatt = Summe der Tage = Saldo; Tests für Schicht über Mitternacht (Tag des Beginns) und die Umstellung auf Sommer- und Winterzeit.
- **Braucht:** AP-2, AP-15 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0023], [ADR-0030] · **Entscheide vorher:** E-13, E-14
- **Stand:** offen

**AP-4 Dienstplan**

- **Modul:** Team und Zeit (`roster`) · **Ziel:** Die Woche planen, die Regeln kennen, die Kosten sehen.
- **Umfang:** (1) Woche und Monat, Schichtvorlagen mit geteiltem Dienst und Zimmerstunde, Posten, Ziehen und Ablegen mit Knopf als Alternative, Woche kopieren; (2) Regelprüfung gegen `fakten.md` (Ruhetage, Höchstarbeitszeit, Ruhezeit, Jugendliche) als Hinweis mit Quelle; (3) Lohnkosten der Woche gegen den erwarteten Umsatz (Prognose aus AP-10), nur für berechtigte Rollen; (4) Teilen als PDF, Bild und Kalenderdatei je Person (ADR-0024), mit Satz, was hinausgeht; (5) Plan gegen gestempelte Zeit; (6) Demos Tagesrestaurant und Kantine.
- **Abnahme:** Ein Verstoss gegen eine belegte Regel zeigt Hinweis und Quelle; Plan für 10 Personen in unter 10 Minuten (Ziel zum Messen); keine Vergleiche zwischen Personen.
- **Braucht:** AP-3, AP-5, AP-10 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0023], [ADR-0024] · **Entscheide vorher:** –
- **Stand:** offen

**AP-5 Abwesenheiten und Saldi**

- **Modul:** Team und Zeit (`absences`) · **Ziel:** Ferien, Krankheit und Feiertage richtig im Saldo, ohne Gesundheitsdaten.
- **Umfang:** (1) Arten nach E-16: Ferien, Krankheit, Unfall, Militär, Zivildienst und Zivilschutz, Mutterschaft und Vaterschaft, unbezahlt; nur Art, Datum, Grad; (2) Kanton am Betrieb, Feiertage je Kanton als Daten mit Quelle und «gültig ab»; (3) Saldi je Person für Überstunden, Ferien, Ruhetage, Feiertage und Jahresübersicht; (4) Betriebsferien und Ruhetage aus dem Betriebskalender (AP-17), Ferien-Check nach Rettich-ADR-0069.
- **Abnahme:** Saldo eines Jahres stimmt mit der Formel der Kontrollstelle überein (Test mit Beispielen aus `fakten.md`); andere Personen sehen nur «abwesend».
- **Braucht:** AP-3, AP-17 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0023], [ADR-0030] · **Entscheide vorher:** E-16
- **Stand:** offen

**AP-6 Monatsabschluss und Lohn-Export**

- **Modul:** Team und Zeit (`payroll_export`) · **Ziel:** Was die Treuhand für den Lohn braucht, als Datei (E-15).
- **Umfang:** (1) je Person Stunden, Nacht, Sonntag, Feiertag, Überzeit, Zuschläge nach Regel mit Quelle, Abwesenheiten, Saldi, Fassung der Regeln; (2) CSV im offenen, beschriebenen Format und PDF im Stil «Formular»; (3) Option `tips`: Topf, Verteilung nach Stunden oder Schlüssel, Merkmal AHV «Treuhand entscheidet»; (4) `lohn.csv` im Monatspaket; (5) Export «Meine Daten» je Person.
- **Abnahme:** Summe im Export = Summe der Monatsblätter; keine AHV-Nummer, Adresse oder Geburtsdatum in den Dateien.
- **Braucht:** AP-3, AP-5, AP-16 · **Grösse:** M · **Stufe:** lokal
- **ADR:** [ADR-0023], [ADR-0030] · **Entscheide vorher:** E-15
- **Stand:** offen

**AP-7 Checklisten, Übergabe und Schulungen**

- **Modul:** Selbstkontrolle (`checklists`, `handover`, `trainings`) · **Ziel:** Hygiene-Vorschriften im Alltag erledigt statt verwaltet (W3).
- **Umfang:** (1) Öffnen, Schliessen und Mise en place als wiederkehrende Listen mit «wer» und «wann»; Reinigung bleibt im Kern (K-47); (2) Vorlagen je Art, darunter «Restspiess am Abend» und «Gebäck vom Tag»; (3) Übergabe-Logbuch zwischen Schichten; (4) Schulungsnachweise nach HyV Art. 22 mit Bestätigung per PIN und Einführung neuer Mitarbeitender; (5) offene Punkte in «Heute»; TD-47, TD-48, TD-50.
- **Abnahme:** Liste «Schliessen» in unter 30 Sekunden abgehakt; Schulungen erscheinen im Bericht der Selbstkontrolle.
- **Braucht:** AP-2, AP-17 · **Grösse:** M · **Stufe:** lokal
- **ADR:** [ADR-0015], [ADR-0022] · **Entscheide vorher:** –
- **Stand:** offen

**AP-8 Erinnerungen ohne Server**

- **Modul:** Kern (`reminders`) · **Ziel:** Fälliges kommt rechtzeitig, ohne Server (ADR-0024).
- **Umfang:** (1) Kalenderdatei `.ics` nach Rettich-ADR-0090 für Messungen, Reinigung, Bestelltage, eigene Schichten, Bewilligungen, Saisonbeginn, Sicherung; (2) Teilen über `share-file.ts`, vorher auf einem iPhone prüfen, ob «Zum Kalender hinzufügen» erscheint; (3) Zahl am App-Symbol nach einem Tipp mit Erlaubnis für Mitteilungen; (4) Pause in der Saisonpause; Zeilen in `nebenwirkungen.md`.
- **Abnahme:** Datei besteht den Test nach RFC 5545 (CRLF, 75 Byte, Zeitzone); keine Mitteilung wird je gesendet; das Wort «Abo» kommt nicht vor.
- **Braucht:** AP-1, AP-4 (Schichten) · **Grösse:** M · **Stufe:** lokal
- **ADR:** [ADR-0024] · **Entscheide vorher:** –
- **Stand:** offen

**AP-9 Schnell erfassen**

- **Modul:** Kern (`stock`, `data`) und Kasse und Belege (`vouchers.readText`) · **Ziel:** Ein Foto oder eine Datei ersetzt das Abtippen.
- **Umfang:** (1) Texterkennung auf dem Gerät (tesseract.js, selbst gehostet) für Beleg und Lieferschein; PDF-Text mit pdf.js; (2) QR-Rechnung und Barcode lesen (ADR-0032), Kamera nur nach Tipp, Fallback Foto aus Dateien und Eintippen; (3) Mengen-Rad nach Rettich-ADR-0083; (4) Import aus CSV für Artikel, Lieferanten, Preislisten, Rezepte, Mitarbeitende mit Vorlage, Vorschau und Fehlerzeilen; XLSX erst nach Prüfung einer Bibliothek (K-15); (5) Spracheingabe nur nach Messung und neuem Entscheid (E-20).
- **Abnahme:** Ein neuer Betrieb ist mit dem Import in 15 Minuten eingerichtet; ein Kassenzettel mit bekannten Artikeln in unter 30 Sekunden gebucht (Ziel); Import setzt Allergene nie auf «keine».
- **Braucht:** AP-0, AP-15, AP-16, E-17 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0032], [ADR-0029] · **Entscheide vorher:** E-17, E-18; E-20 nur für die Spracheingabe
- **Stand:** offen

**AP-10 Kostenradar**

- **Modul:** Zahlen (`numbers`, `sales`) · **Ziel:** Personal und Ware in einer Zahl, ruhig im Cockpit.
- **Umfang:** (1) Personalkostenquote und Prime Cost mit Formeln aus `fakten.md`, nur für berechtigte Rollen, «Lohn fehlt» statt Zahl; (2) Zeile im Cockpit «Einkaufspreis gestiegen: Butter +15 %, 4 Gerichte über dem Ziel» aus `priceWatch` (Nachtrag zu ADR-0016, kein «Alarm»); (3) Tagesabschluss einer Kasse als Datei mit einmaliger Zuordnung der Spalten (ADR-0029); (4) Prognose nach Wochentag mit einer offenen Regel, die auch Backplan und Dienstplan nutzen; (5) Seiten Margen und Menu-Engineering fertig; TD-24, F-13, TD-27 nach E-21. Bildschirm und Papier heissen «Personal- und Warenkosten»; «Kostenradar» bleibt nur der Name des Pakets.
- **Abnahme:** Jede Zahl nennt ihre Quelle und sagt, wenn sie unvollständig ist; Prognose ist in `docs/` beschrieben und getestet.
- **Braucht:** AP-0, AP-3, AP-9, AP-16 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0016] (Nachtrag), [ADR-0029] · **Entscheide vorher:** E-18; E-21 für TD-27
- **Stand:** offen

**AP-11 Gäste und Sichtbarkeit**

- **Modul:** Speisekarte und Gäste (`guest_media`) · **Ziel:** Ein Bild für Gäste ohne Grafikprogramm.
- **Umfang:** (1) Aus Speisekarte oder Tagesmenü ein Bild in 1:1, 9:16 und A4 (Canvas zu PNG, Systemschrift); (2) «Heute stehen wir …» mit Standplatz und Zeiten; (3) Text zum Kopieren fürs Profil in einer Suchmaschine; (4) Teilen über das Teilen-Blatt, Allergene berechnet, Lücken benannt, kein Zeichen von Randen.
- **Abnahme:** Bild in unter 30 Sekunden; keine Anbindung an fremde Dienste.
- **Braucht:** AP-1, AP-17 · **Grösse:** M · **Stufe:** lokal
- **ADR:** [ADR-0018] · **Entscheide vorher:** –
- **Stand:** offen

**AP-12 Pilot-Kit**

- **Modul:** Kern (Demo, Einrichten) · **Ziel:** Die ersten Kunden starten ohne Hilfe.
- **Umfang:** (1) Demos Dönerstand, Pizzakurier, Imbiss, Kaffeebar und Saisonstand (Abschnitt 2.16); (2) Dauer des Einrichtens wird auf dem Gerät gemessen und der Person gezeigt, nie gesendet (K-29); (3) Frage nach einer Woche nach Rettich-ADR-0089, die Person schickt die Antwort selbst; (4) Anleitung zum Installieren für iPhone, iPad und Computer; (5) F-29, F-31, TD-29.
- **Abnahme:** Einrichten in unter 5 Minuten bei drei Testpersonen (beobachtet); jede Demo zeigt nur ihre Funktionen.
- **Braucht:** AP-3, AP-7, AP-13, AP-14, AP-16, AP-17, E-19 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0020], [ADR-0031] · **Entscheide vorher:** E-19
- **Stand:** offen

**AP-13 Küchenmonitor auf einem Gerät**

- **Modul:** Küchenmonitor (`kitchen_display`, `guest_delivery`) · **Ziel:** «Bestellung kommt rein, leuchtet auf, geht hinaus», auf einem iPad am Pass, ohne Netz (W1, W13, ADR-0027).
- **Umfang:** (1) Gästebestellung mit Status-Ledger, Abholnummer je Geschäftstag, Kanal, Abgabe mit MWST-Satz, Kurz-Bon; `Business.businessDayEndsAt`; (2) Erfassen mit Kacheln der häufigsten Gerichte, Hinweis-Chips je Gericht (bis AP-14 ohne Wirkung auf Allergene, so beschriftet), Allergie-Hinweis des Gastes gross mit Wort; (3) Schiene mit Uhr, Farben, Aufleuchten nach WCAG, Ton nach «Monitor starten», Wake Lock, Weiterschalten mit einem Tipp, Rückgängig 5 Sekunden, Zurückholen 15 Minuten, Leiste «Alles offen»; Gerätemodus «Pass»; Abholanzeige als zweite Adresse; (4) Lieferung: Adresse, versprochene Zeit, Fahrer:in, Zahlart-Vermerk; Gästedaten am Ende des Geschäftstags gelöscht; (5) beim Ausgeben `Sale` je Gericht, Tag und Abgabe (`serving`, `source`), Zutaten nur mit Option; (6) Flächen: offene Bons in «Heute», Tagesliste, Detail mit Verlauf; Wartezeiten nur «Erweitert».
- **Abnahme:** Bon in unter 10 Sekunden; läuft offline auf einem iPad; kein Netz, keine neue Nebenwirkung ausser Wake Lock und Ton; Eigenschaftstest des Status-Ledgers; keine Zahl je Person.
- **Braucht:** AP-0, AP-1 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0027] · **Entscheide vorher:** E-03, E-04, E-05
- **Stand:** offen

**AP-14 Varianten von Gerichten**

- **Modul:** Kern (`recipes`), genutzt von `menu_card` und `kitchen_display` · **Ziel:** Wenige Gerichte mit vielen Varianten, Allergene und Kosten je Variante richtig.
- **Umfang:** (1) Variantengruppen am Rezept: Grösse, Wahl (Fleisch, Sauce), Extra mit Aufpreis, «ohne»; jede Option ersetzt, ergänzt oder entfernt Zutaten; (2) Allergene, Diät, Herkunft und Tierart, Wareneinsatz und Marge je Variante berechnet (ADR-0008); (3) Speisekarte, Aushang und Export zeigen Varianten mit Allergenen und Tierart; (4) Bon-Chips aus den Varianten; (5) Wunschpizza als Grundgericht mit Extras.
- **Abnahme:** «Döner Kalb, scharf, ohne Zwiebeln, mitnehmen» in unter 5 Sekunden boniert; Sauce mit Sesam ändert die Deklaration; Poulet statt Kalb ändert die Tierart.
- **Braucht:** AP-13 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0008], [ADR-0027] · **Entscheide vorher:** –
- **Stand:** offen

**AP-15 Dokument-Ansicht vor dem Drucken**

- **Modul:** Kern (Drucken) · **Ziel:** «Drucken» zeigt zuerst das Dokument in der App, im Stil von Randen (W2, ADR-0026).
- **Umfang:** (1) Seite «Dokument» mit pdf.js auf dem Gerät, Blätter auf dem Grund, «Seite 1 von 3», Zeichnen beim Sichtbarwerden, Zoom; (2) Kopf mit Zurück und Teilen; Drucken und Sichern ausser in der installierten iOS-App; am Computer öffnet Drucken das PDF (E-07); (3) `PrintButton` und `usePrintAction`: ein Tipp erstellt das PDF und öffnet die Ansicht (entlastet TD-60, TD-62); (4) Stile «Übersicht», «Streifen», «Formular» im PDF-Kit (E-06); (5) alle PDF-Bauer (die 11 von heute und die Tagesliste der Bons aus AP-13) laufen durch die Ansicht; fester Rückweg nach ADR-0021.
- **Abnahme:** Jede Druckseite öffnet die Ansicht; in der installierten iPhone-App führt Teilen zu «Drucken»; pdf.js läuft unter der heutigen CSP ohne `eval` und ohne WebAssembly; Grösse im Vorab-Cache gemessen.
- **Braucht:** AP-0 · **Grösse:** M · **Stufe:** lokal
- **ADR:** [ADR-0026], [ADR-0019], [ADR-0021] · **Entscheide vorher:** E-06, E-07
- **Stand:** offen

**AP-16 Kasse und Belege**

- **Modul:** Kasse und Belege (`cash_book`, `vouchers`, `month_package`) · **Ziel:** Jeden Tag wissen, wie es steht, ohne Quittungen zu zählen (W8, ADR-0029).
- **Umfang:** (1) Tagesabschluss mit Zählen nach Stückelung oder Total, Karte, Bezahl-App, Plattform, Wechselgeld; Kassenbuch als Ledger mit Prüfkette, kein Minussaldo, Differenz ruhig; schreibt `Sale` ohne Rezept je MWST-Satz; (2) «Wie steht es heute»: höchstens fünf Zahlen, Umsatz in der dunklen Karte, Zeilen `closing_open`, `vouchers_unchecked`, `cash_difference`, `driver_cash_open`, `month_package_ready` in «Heute»; (3) Beleg per Foto oder PDF als Ausgabe, Datei als Blob mit SHA-256; ein Befehl `vouchers.book` bucht Ausgabe, Wareneingang und Barausgabe zugleich; (4) Fahrerkassen; MWST-Methode am Betrieb mit Vorschau; (5) Monatspaket als ZIP ohne neue Abhängigkeit, Übersicht im Stil «Übersicht», CSV mit `LIESMICH.txt`, über `share-file.ts`, Nachträge statt Änderungen; Tagesabschluss als «Streifen».
- **Abnahme:** Tagesabschluss unter einer Minute; jeder Franken zählt einmal (Tests); kein Text sagt «Buchhaltung», «Archiv» oder «Papier darf weg»; alte Sicherung kommt zurück.
- **Braucht:** AP-0, AP-1, AP-15 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0029] · **Entscheide vorher:** E-08, E-09, E-10
- **Stand:** offen

**AP-17 Betriebsarten, Saison und Standplätze**

- **Modul:** Kern (Einrichten, `calendar`, `haccp`) und Standplätze und Bewilligungen (`pitches`, `permits`) · **Ziel:** Jeder Lebensmittelbetrieb findet sich, vom Marronistand bis zur Produktionsküche (W9, W10, W11, ADR-0031).
- **Umfang, in dieser Reihenfolge der PRs:** (1) 23 Arten in 7 Gruppen, Wahl in zwei Schritten, Vorschläge je Art im Register; (2) Fragen nach Abschnitt 2.12 mit höchstens 11 Bildschirmen; (3) Selbstkontrolle je Art: Umfang «einfach», «üblich», «ausführlich», neue Messarten `transport` und `thawing`, Messpunkte und Aufgaben als Vorschlag (Drehspiess, Auftauen, Frittieröl, Transportbox, Glacevitrine, Softeismaschine, Kaffeemaschine und Milch, Händewaschen am Stand); (4) Betriebskalender mit Öffnungstagen, Ruhetagen, Betriebsferien und Saisons; ruhende Tage verlangen nichts; Saisonabschluss und Saisonbeginn geführt; (5) Standplätze mit Wochenplan und Anlässen, «Wo stehst du heute?», Bewilligungen mit Ablauf und Datei.
- **Abnahme:** Marronistand in höchstens 10 Bildschirmen eingerichtet, ein Tag mit 8 bis 9 Taps; ein Stand in der Pause hat keine offenen Zeilen; Imbiss zu zweit bleibt so schlank wie nach AP-1.
- **Braucht:** AP-1, AP-16 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0031], [ADR-0022] · **Entscheide vorher:** –
- **Stand:** offen

**AP-18 Laden und Theke**

- **Modul:** Laden und Theke (`preorders`, `counter_sales`, `packed_labels`, `cutting`, `bake_plan`) · **Ziel:** Metzgerei und Bäckerei arbeiten mit Randen (W11).
- **Umfang:** (1) Auslieferung (`dispatch`) nach ADR-0015 bauen, falls noch Platzhalter; Filialen und Wiederverkäufer als Empfänger auf dem Gerät der Backstube; (2) Vorbestellungen mit Abholtag, Verkaufsstelle, Gramm pro Person, Rüstliste, Name und Telefon mit Löschfrist (E-05); (3) Verkauf nach Gewicht und Stück als Tagessumme von Hand oder als Datei, Ausbuchen nach FEFO; (4) Etikett für Abgepacktes mit Zutatenverzeichnis, hervorgehobenen Allergenen, Herkunft je Charge, Nettomenge, Grundpreis, Datum, Nährwerte als Option; (5) Zerlegen mit Ausbeute je Teilstück und Kosten nach Wert, ein Vorgang mit vielen Eingängen im Ledger; (6) Backplan aus Verkäufen, Bestellungen und Vorbestellungen mit der Prognose aus AP-10, Retouren mit Verbleib; Demos Metzgerei und Bäckerei.
- **Abnahme:** Filet kostet nach Wert mehr als gleich je kg (Test mit Demo-Zahlen); Etikett eines Rindshackfleischs trägt die Pflichtangaben aus `fakten.md`; Retoure wird «Vortag» oder Teig statt verloren.
- **Braucht:** AP-10, AP-15, AP-17 · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0031], [ADR-0015], [ADR-0007] · **Entscheide vorher:** E-05 (Vorbestellungen)
- **Stand:** offen

**AP-19 Kopplung im WLAN (Versuch)**

- **Modul:** Küchenmonitor (Option `pairing`) · **Ziel:** Theke und Ofen auf zwei Geräten, ohne Server (W13, ADR-0028).
- **Umfang:** (1) Kopplung per QR-Tausch: Angebot und Antwort mit Fingerabdruck, WebRTC-Datenkanal, `iceServers: []`, nur lokale Kandidaten; (2) übertragen werden nur Gästebestellungen und ihre Ereignisse, idempotent über `commandId`, Nachholen nach Abbruch; (3) Anzeige «verbunden» oder «getrennt», neu koppeln mit zwei QR-Codes, Entkoppeln löscht den Schlüssel; (4) QR lesen mit Kamera nach Tipp (ADR-0032 oder reiner JS-Leser); Zeile in `nebenwirkungen.md` mit «Alban, 23.11.2026, ADR-0028»; CLAUDE.md, harte Regel «Nichts verlässt das Gerät», bekommt den Zusatz «ausser Gästebestellungen über die Kopplung im WLAN des Betriebs (ADR-0028)», ADR-0011, Zeile «Mehrere Geräte», den Zusatz «dazu Bons über die Kopplung im WLAN (ADR-0028)»; (5) Messung auf zwei echten iPads im WLAN eines Betriebs: Dauer der Kopplung, Verhalten nach Sperre und App-Wechsel, Hotspot eines iPhones.
- **Abnahme:** Option heisst «Versuch», bis Alban die Messung auf echten Geräten abnimmt; kein Server, kein STUN, kein TURN (Test); andere Tabellen gehen nie über die Kopplung (Test).
- **Braucht:** AP-13, AP-12 (Monitor im Pilot in Gebrauch), E-17 oder ein reiner JS-Leser für QR-Codes · **Grösse:** L · **Stufe:** lokal
- **ADR:** [ADR-0028], [ADR-0032] · **Entscheide vorher:** E-17 (oder reiner JS-Leser); E-14 (b) erst nach dem Versuch
- **Stand:** offen

### Stufe 2: braucht Server

Nur mit JA in Abschnitt 0.1. Bis dahin nur [ADR-0025] und Nahtstellen (Abschnitt 3).

**AP-20 Konten und Sync**

- **Modul:** Geräte und Netz (`sync`) · **Ziel:** Mehrere Geräte eines Betriebs über Netze hinweg.
- **Umfang:** Konten mit Passkeys; Sync Ende-zu-Ende verschlüsselt, Schlüssel beim Betrieb, Kopplung per QR wie AP-19; Chargen beim Abgleich aus den Bewegungen neu rechnen, Inventur als Differenz (K-30); Küchenmonitor, Stempeluhr und Büro auf getrennten Geräten.
- **Abnahme:** Server sieht nur Chiffretext und Metadaten (Prüfung); lokales Arbeiten ohne Netz bleibt.
- **Braucht:** E-24 · **Grösse:** L · **Stufe:** Server
- **ADR:** [ADR-0025] · **Stand:** offen, wartet auf JA

**AP-21 Web Push**

- **Modul:** Geräte und Netz (`push`, nutzt `reminders`) · **Ziel:** HACCP fällig, Schicht morgen, Bestellung bis 14 Uhr, Bon über Zeit als Mitteilung.
- **Umfang:** Push für Home-Screen-Apps ab iOS 16.4; Erlaubnis nur nach Tipp; Inhalt verschlüsselt.
- **Abnahme:** keine Mitteilung ohne Erlaubnis.
- **Braucht:** AP-20 · **Grösse:** M · **Stufe:** Server
- **ADR:** [ADR-0025], [ADR-0024] · **Stand:** offen, wartet auf JA

**AP-22 Zugang für Mitarbeitende**

- **Modul:** Team und Zeit · **Ziel:** Eigener Plan, Verfügbarkeiten, Tausch, eigene Stunden am eigenen Handy.
- **Umfang:** Rollen aus AP-2; Stempeln am eigenen Handy als Option mit Standort nur nach Einwilligung, nur «am Betrieb ja oder nein», nie Koordinaten oder Verlauf, immer auch am Gerät im Betrieb möglich (K-42); Handy der Fahrer:innen für Lieferungen.
- **Abnahme:** Person sieht nur eigene Daten.
- **Braucht:** AP-20 · **Grösse:** L · **Stufe:** Server
- **ADR:** [ADR-0025], [ADR-0030] · **Stand:** offen, wartet auf JA

**AP-23 Speisekarte im Netz**

- **Modul:** Speisekarte und Gäste · **Ziel:** Karte mit QR-Code und Allergenfilter für Gäste; später Gästebestellung und Vorbestellung über die eigene Karte.
- **Umfang:** öffentliche Adresse; Gäste-Texte sprechen niemanden an (ADR-0010).
- **Abnahme:** keine Analytics.
- **Braucht:** AP-20 oder eigene Adresse, Domain (Geld) · **Grösse:** M · **Stufe:** Server
- **ADR:** [ADR-0025], [ADR-0018] · **Stand:** offen, wartet auf JA

**AP-24 Mehrere Standorte**

- **Modul:** Geräte und Netz (`locations`) · **Ziel:** Übersicht über Standorte, gemeinsame Rezepte als Kopie mit Herkunft, Personal zwischen Standorten, Filialen von Bäckerei und Kaffeebar.
- **Umfang:** Organisation über Betrieben (K-31), kein Verweis über Betriebe.
- **Abnahme:** ein Betrieb bleibt eine Küche (ADR-0003).
- **Braucht:** AP-20 · **Grösse:** L · **Stufe:** Server
- **ADR:** [ADR-0025], [ADR-0003] · **Stand:** offen, wartet auf JA

**AP-25 Assistent**

- **Modul:** – · **Ziel:** Antworten auf Bewertungen, Rezept aus Foto, Vorschlag für Dienstplan und Menü.
- **Umfang:** nur mit JA zur KI; Opt-in, so wenige Daten wie möglich, gekennzeichnet.
- **Abnahme:** –
- **Braucht:** JA zur KI (Abschnitt 0.1) · **Grösse:** L · **Stufe:** Server
- **ADR:** [ADR-0011] · **Stand:** offen, wartet auf JA

### Stufe 3: Vision, nur in diesem Plan

- **AP-30 Aushilfen-Pool je Region:** Modul Team und Zeit; Ziel Marktplatz für Aushilfen; rechtlich Personalverleih nach AVG prüfen; braucht Server, Geld, Recht; Grösse L; Stufe 3.
- **AP-31 Anonymer Branchenvergleich:** Modul Zahlen; Wareneinsatz und Personalkostenquote im Vergleich, opt-in; braucht Server und Albans Entscheid (ADR-0006, `regeln.md` E.4); Grösse L; Stufe 3.
- **AP-32 Anbindungen:** alle Module; Kasse, Waage, Lieferanten, Buchhaltung, Profil in Suchmaschinen über dieselben Befehle wie heute (ADR-0011); braucht Änderung von CLAUDE.md durch Alban; Grösse L; Stufe 3.

---

## 5. Reihenfolge

| Schritt | Paket | Begründung |
| --- | --- | --- |
| 1 | Teil A | Plan, Entscheide und Fakten vor dem Code |
| 2 | AP-0 Fundament | Allergen-Fehler sind die grösste Gefahr; Verkäufe, Mitternacht und Sicherung sind Voraussetzung für Bons und neue Tabellen |
| 3 | AP-1 Funktionen 2.0 | Jedes neue Modul braucht Register, Optionen und Gerätemodus |
| 4 | AP-13 Küchenmonitor auf einem Gerät | Albans wichtigste neue Funktion, zugesagt gleich nach Fundament und Modul-System (W13); braucht keinen Entscheid aus Abschnitt 0. E-03 und E-04 baut die Session mit der Empfehlung, die Gästedaten der Lieferung (E-05, [Datenfluss]) erst nach Albans Antwort |
| 5 | AP-15 Dokument-Ansicht | W2; jedes spätere Papier (Tagesabschluss, Monatspaket, Monatsblatt) baut darauf; bringt pdf.js für AP-9 |
| 6 | AP-14 Varianten | Die ersten Kunden bonieren Gerichte mit vielen Varianten; Allergene und Tierart je Variante sind Pflicht |
| 7 | AP-16 Kasse und Belege | W8: Umsatz und Kasse jeden Tag ohne Quittungen zählen; Kassenbuch ist für Imbiss und Stand ausdrücklich verlangt |
| 8 | AP-17 Betriebsarten, Saison und Standplätze | Döner und Pizza-Lieferdienst finden sich im Einrichten; Selbstkontrolle je Art; Stände und Saison (W9) |
| 9 | AP-2 Team und Rollen | Pizza und Kaffeebar arbeiten mit Aushilfen; PIN schützt den Pass und die Stempeluhr |
| 10 | AP-3 Stempeln | Aushilfen im Stundenlohn brauchen erfasste Zeit (W3) |
| 11 | AP-7 Checklisten, Übergabe und Schulungen | Hygiene-Vorschriften im Alltag (W3), Restspiess am Abend, Schulung nach HyV |
| 12 | AP-12 Pilot-Kit | Demos und Anleitung für die ersten Kunden; danach kann der Pilot starten |
| 13 | AP-19 Kopplung im WLAN | Versuch, sobald der Monitor auf einem Gerät im Pilot läuft (W13) |
| 14 | AP-5 Abwesenheiten und Saldi | Saldi nach L-GAV brauchen Ferien und Feiertage |
| 15 | AP-6 Monatsabschluss und Lohn-Export | Lohn für die Treuhand (W3), ergänzt das Monatspaket |
| 16 | AP-9 Schnell erfassen | Belege lesen statt tippen; braucht E-17 |
| 17 | AP-10 Kostenradar | Personal und Ware zusammen, sobald Stunden und Umsatz da sind |
| 18 | AP-4 Dienstplan | Für Restaurant, Kantine, Hotel; braucht Saldi und Prognose |
| 19 | AP-8 Erinnerungen ohne Server | Kalenderdatei auch für Schichten, sobald der Dienstplan steht |
| 20 | AP-11 Gäste und Sichtbarkeit | Bilder für Gäste, wenn Karte und Standplätze stehen |
| 21 | AP-18 Laden und Theke | Metzgerei und Bäckerei sind nicht die ersten Kunden; braucht Prognose und Betriebsarten |
| – | AP-20 bis AP-25 | erst nach Albans JA (E-24, Abschnitt 0.1) |
| – | AP-30 bis AP-32 | Vision |

**Abweichung vom Auftrag** (Abschnitt 5 dort: Teil A, AP-0, AP-1, AP-2, AP-3, AP-4, AP-5, AP-7, AP-6, AP-8, AP-9, AP-10, AP-11, AP-12): Küchenmonitor, Dokument-Ansicht, Varianten, Kasse und Belege und Betriebsarten kommen vor AP-2; AP-4 rückt nach AP-10; AP-7 kommt vor AP-5. Grund: W7 (erste Kunden) und W13 (Küchenmonitor gleich nach Fundament und Modul-System). Der Auftrag erlaubt begründete Abweichungen.

**Wenn ein Paket wartet:** Fehlt ein Entscheid, den ein Paket vorher braucht, baut die Session den Teil, der nicht davon abhängt, oder nimmt das nächste Paket, dessen Abhängigkeiten erfüllt sind, und nennt das im Bericht. Die Abhängigkeiten stehen bei jedem Paket unter «Braucht». AP-3 braucht AP-15; AP-12 braucht AP-3, AP-7, AP-13, AP-14, AP-16, AP-17; die Reihenfolge oben erfüllt das.

---

## 6. Widersprüche und Lösungen

Teil A hat jeden Punkt des Auftrags und der Wünsche gegen Code und Doku geprüft. Was einem ADR, einer Regel oder dem Code widerspricht, steht hier mit seiner Lösung und dem Ort, an dem sie entschieden oder gebaut wird.

| K | Kurz | Lösung | Gelöst in |
| --- | --- | --- | --- |
| K-01 | Woher kommen die Bons | Bons werden in Randen getippt, auf demselben Gerät (Gerätemodus «Pass»); ein zweites Gerät über die Kopplung im WLAN; Kasse und Plattformen bleiben ohne Anbindung | ADR-0027, AP-13 (ein Gerät); ADR-0028, AP-19 (WLAN) |
| K-02 | «Bestellung» dreifach belegt | «Gästebestellung» und «Bon» für Gäste; «Bestellung» allein bleibt die Bestellung beim Lieferanten | ADR-0027, Glossar in AP-13 |
| K-03 | Blinken gegen Gestaltungsregeln | Ausnahme nur im Gerätemodus «Pass»: höchstens dreimal pro Sekunde, Ende nach höchstens 5 Sekunden, bei «Bewegung reduzieren» nur der Rahmen, Zinnober nur für «über Zeit» mit Wort | ADR-0027 |
| K-04 | Mehrere Bildschirme | Kopplung im WLAN ohne Server (Versuch); über Netze hinweg erst in Stufe 2 | ADR-0028, AP-19; über Netze ADR-0025, AP-20 |
| K-05 | Bildschirm wach, Ton | Wake Lock und Ton als Zeilen in `nebenwirkungen.md`; Ton erst nach «Monitor starten» | ADR-0027, AP-13 |
| K-06 | Weg «Tipp → Teilen-Menü» festgeschrieben | Erst die Dokument-Ansicht; ADR-0019 bleibt, auf dem iPhone ist das Teilen-Menü weiter der Weg zum Drucker | ADR-0026, AP-15 |
| K-07 | Stil der Dokumente | Drei Stile auf hellem Papier, kein Strichcode | ADR-0026, E-06 |
| K-08 | Texte im Kern | Register nur mit Kennungen und Daten; Texte in `messages.ts` mit Test | ADR-0022, AP-1 |
| K-09 | Migration, «keine Liste heisst alles», Grenze 20 | `LEGACY_MODULE_IDS` statt «alles», `max(64)`, «Anderer Betrieb» mit «Üblich», Demo mit eigener Liste | ADR-0022, AP-1; «Anderer Betrieb» ADR-0031, AP-17 |
| K-10 | «ihr» in der Frage zur Arbeitszeit | «Wie erfasst du heute die Arbeitszeit deines Teams?» | ADR-0022, AP-1 (Wortlaut in Abschnitt 2.12) |
| K-11 | «Paket», «freischalten», `availability` | «Umfang» und «einschalten»; `availability` ohne Kommentar zu Abo oder Preis | ADR-0022, E-01 |
| K-12 | CSP für WebAssembly | `script-src 'self' 'wasm-unsafe-eval'`, weiter nur die eigene Herkunft | ADR-0032, E-17, AP-9 |
| K-13 | Spracheingabe | Web Speech ausgeschlossen; Spracherkennung auf dem Gerät nur nach Messung und neuem Entscheid | ADR-0032, E-20 |
| K-14 | Datei-Import gegen ADR-0011 | Datei-Import ist keine Anbindung: Die Person bringt die Datei, jede Zeile ruft dieselben Befehle auf | ADR-0029, E-18 |
| K-15 | Excel-Bibliothek | Erst CSV ohne Bibliothek, XLSX nach Prüfung von Lizenz, Pflege und Grösse | AP-9 (erst CSV, XLSX nach Prüfung) |
| K-16 | Rollen gegen Kern | Eine Rolle blendet aus wie eine ausgeschaltete Funktion; Inhaber:in sieht immer alles | ADR-0022, AP-2 |
| K-17 | Auswertungen je Person gegen «keine Überwachung» | Je Person nur, was Gesetz und Lohn verlangen; keine Vergleiche, keine Ranglisten | ADR-0023, ADR-0030 |
| K-18 | Stempeluhr auf zweitem Gerät | Stufe 1 auf dem Gerät, das den Betrieb hält; Zusammenführen per Datei | ADR-0023, E-14 |
| K-19 | Verschlüsselung sensibler Tabellen | Keine in Stufe 1; PIN als Sichtschutz, ehrlich benannt; Gerätecode und App-Sperre empfohlen | ADR-0030, E-12 |
| K-20 | Aufbewahrung gegen «jederzeit löschen» | Zeitbuchungen nur anfügen; «Alles löschen» warnt innerhalb der Frist und bietet die Sicherung an; «Person endgültig entfernen» nach Ablauf | ADR-0030, ADR-0023 |
| K-21 | Regel für das Zeit-Ledger fehlt | Neue harte Regel «Arbeitszeit ändert nur das Zeit-Ledger» | ADR-0023, AP-3 |
| K-22 | Arbeitsrecht als Richtwert, Kanton | Werte mit Quelle und «gültig ab», jede Lockerung sichtbar, Prüfung nur als Hinweis; Kanton am Betrieb | ADR-0023, AP-5 |
| K-23 | Gesundheitsdaten bei Abwesenheiten | Nur Art, Datum und Grad; andere sehen «abwesend» | ADR-0030, E-16 |
| K-24 | Kalender-Abo braucht Server | Kalenderdatei mit fester UID je Termin, neu teilen statt abonnieren; das Wort «Abo» kommt nicht vor | ADR-0024 |
| K-25 | Badge braucht Erlaubnis für Mitteilungen | Erlaubnis nur nach Tipp, mit dem Satz «Erlaubt die Zahl am App-Symbol. Randen schickt keine Mitteilungen.» | ADR-0024 |
| K-26 | «Kostenalarm» gegen ADR-0016 | Lesend, nicht gespeichert, eine ruhige Zeile im Cockpit, kein «Alarm» | AP-10 (Nachtrag zu ADR-0016, ruhige Zeile) |
| K-27 | Formeln und Sichtbarkeit der Personalkosten | Formeln mit Quelle in `fakten.md`; nur berechtigte Rollen; «Lohn fehlt» statt einer Zahl | AP-10, ADR-0030 |
| K-28 | Bild für Gäste | Nur der Betrieb auf dem Bild, kein Zeichen von Randen; Allergene berechnet, Lücken benannt | AP-11 |
| K-29 | Messen ohne Analytics, Adresse ohne Domain | Messung auf dem Gerät, der Person gezeigt, nie gesendet; Adresse vor dem ersten Pilot festlegen | AP-12, E-19 |
| K-30 | Konflikte bei Chargen | Chargen beim Abgleich aus den Bewegungen neu rechnen, Inventur als Differenz | ADR-0025 |
| K-31 | Mehrere Standorte gegen ADR-0003 | Organisation über Betrieben, Kopien mit Herkunft statt Verweise | ADR-0025, AP-24 |
| K-32 | Stufe 2 und 3 | Nur Entscheidungsvorlage und Nahtstellen, nichts gebaut | ADR-0025, Masterplan |
| K-33 | Lizenz und Veröffentlichung | Heute nichts an Lizenz und Code ändern; Optionen in Abschnitt 7 | E-22, E-23; `availability` neutral in ADR-0022 |
| K-34 | Selbstkontrolle als Modul | Pflicht im Kern, nie gebunden; das Modul «Selbstkontrolle» enthält nur Erweiterungen | ADR-0022, E-02 |
| K-35 | «Modul» dreifach belegt | «Modul» heisst Gruppe (`FeatureGroupId`), «Funktion» Schalter; `ModuleId` und `Business.modules` bleiben | ADR-0022, Glossar in AP-1 |
| K-36 | W4 «alles neu» gegen `main` als Production | Schrittweise, jede Datenänderung mit Migration und Test, eingefrorene Sicherung als Testdatei | Abschnitt 1.3, Regel 3; AP-0 (Sicherung als Testdatei) |
| K-37 | Was «Lohn» heisst | Export für die Treuhand, keine Lohnabrechnung | ADR-0023, E-15 |
| K-38 | L-17 gegen L-R17 | Der Plan schreibt «L-R17, in `fakten.md` L-17» | Teil A (dieser Plan) |
| K-39 | Zahl der Befunde | `fehler.md` und `plan.md` zählen gleich | AP-0 |
| K-40 | pdf.js als zweite PDF-Bibliothek | pdf.js nur zum Anzeigen, bei Bedarf geladen, im Vorab-Cache, Grösse gemessen | ADR-0026 |
| K-41 | Gerätemodus im Speicher des Geräts | `randen:device-mode` mit Zeile in `nebenwirkungen.md`; Verlassen mit langem Druck und PIN | ADR-0022 |
| K-42 | Standort am eigenen Handy | Stufe 1 kein Standort; Stufe 2 nur nach Einwilligung, nur «am Betrieb ja oder nein» | ADR-0025, AP-22, ADR-0030 |
| K-43 | Foto beim Stempeln | Nicht bauen | ADR-0030, E-13 |
| K-44 | PIN in der Sicherung | PIN nie in der Sicherung, nach dem Zurückholen neu setzen | ADR-0030 |
| K-45 | Dokumente für Dritte mit «du» | Stil «Formular» mit neutraler Sprache («Unterschrift Mitarbeiter:in») | ADR-0026 (Stil «Formular») |
| K-46 | «du» gegenüber Mitarbeitenden | «du» bleibt | E-26 |
| K-47 | Checklisten gegen Reinigungsplan | Reinigung bleibt im Kern; Öffnen, Schliessen und Mise en place als neue Listen | AP-7 |
| K-48 | Kamera für Barcode | Kamera nur nach Tipp, Fallback Foto aus Dateien oder Eintippen, Zeile `getUserMedia` in `nebenwirkungen.md` | ADR-0032, AP-9 |

---

## 7. Geschäftsmodell

Zu W5 («open Source Ansatz oder Freemium») und W6 («dazu freischalten»). **Dieser Abschnitt ist öffentlich lesbar** (W12). Er beschreibt Möglichkeiten, keine Preise und keine Zusagen. Auf Albans Wort zieht er in die private Ablage `rettich-intern` um, und hier bleibt nur ein Verweis (E-23). Nichts davon gehört in UI-Texte, Demo-Daten, Commits oder Kommentare im Code. Keine Rechtsberatung: Lizenz- und Markenfragen vor einem Entscheid von einer Fachperson prüfen lassen.

### 7.1 Ausgangslage

- **Lizenz heute proprietär:** `LICENSE`, `"license": "UNLICENSED"` in den drei `package.json`, der Satz unter «Über Randen» und die harte Regel in CLAUDE.md. Alle Rechte liegen bei Alban.
- **Öffentlich heisst nicht frei:** Bei einem öffentlichen, proprietären Repo dürfen andere den Code ansehen und auf GitHub forken, sonst nichts (Nutzungsbedingungen von GitHub, D.5). So steht es auch um Rettich.
- **Abhängigkeiten nur permissiv** (MIT, Apache-2.0, ISC, Zlib; `pnpm licenses:check`). Diese Regel hält jedes Modell offen und bleibt. Eine GPL- oder AGPL-Abhängigkeit würde die Wahl auf Copyleft festlegen.
- **Kopien aus Rettich** (`docs/rettich.md`): Eine neue Lizenz für Randen würde sie mitlizenzieren. Das ist zulässig, weil beides Alban gehört, gehört aber in den ADR, der die Lizenz ändert.
- **Kosten je Betrieb** sind heute fast keine (statische Dateien im Gratis-Plan). Laufende Kosten entstehen erst mit Stufe 2.
- **Befund, unabhängig vom Modell:** Im ausgelieferten Code fehlen die Lizenzhinweise der Abhängigkeiten. MIT verlangt den Copyright-Hinweis, Apache-2.0 die Hinweise aus einer `NOTICE`-Datei (Dexie hat eine). Randen braucht in jedem Modell eine Seite «Lizenzen von Drittanbietern»; das gehört als Schuld in `docs/schulden.md`.

### 7.2 Lizenzmodelle

| Modell | Beispiel-Lizenz | Was andere dürfen | Open Source nach OSI | Rückweg |
| --- | --- | --- | --- | --- |
| Proprietär (heute) | eigene `LICENSE` | ansehen und auf GitHub forken | nein | jederzeit offen für jedes andere Modell |
| Permissiv | MIT, Apache-2.0 | alles, auch in ein geschlossenes Produkt einbauen und verkaufen; Pflicht: Hinweise mitgeben | ja | veröffentlichte Versionen bleiben offen; neue Versionen können anders lizenziert werden, solange alle Rechte bei Alban liegen |
| Starkes Copyleft | AGPL-3.0 | nutzen, ändern, betreiben; wer eine geänderte Fassung über das Netz anbietet, muss deren Quelltext anbieten | ja | wie oben |
| Open Core | offener Kern, Zusatzteile proprietär | den Kern wie oben, die Zusatzteile nicht | nur der Kern | je Teil wie oben |
| Fair Source | FSL-1.1 (nach zwei Jahren Apache-2.0 oder MIT), BSL 1.1 (höchstens vier Jahre) | alles ausser einem konkurrierenden Angebot; nach Ablauf der Frist je Version alles | nein | jede veröffentlichte Version wird nach der Frist sicher offen |
| Quelltext einsehbar ohne Ablauf | Elastic License 2.0, PolyForm | je nach Lizenz: kein verwalteter Dienst, keine Umgehung eines Lizenzschlüssels, nur kleine Firmen oder nur nicht kommerziell | nein | wie Fair Source, ohne Ablauf |
| Doppellizenz | AGPL-3.0 und eine kommerzielle Lizenz | entweder mit Copyleft oder gegen Entgelt ohne | der offene Teil | setzt voraus, dass alle Rechte bei Alban liegen (CLA für fremde Beiträge) |

Bei einer PWA liegt der Quelltext ohnehin im Browser, wenn auch verkleinert. Den Schutz gibt vor allem die Lizenz; der Hebel einer Copyleft-Lizenz läge erst beim späteren Server.

### 7.3 Freemium bei einer App, die auf dem Gerät läuft

1. **Was nur auf dem Gerät läuft, lässt sich in offenem Code nicht sperren.** Eine Prüfung im Browser kann jede Person entfernen. In proprietärem Code wäre eine signierte Lizenzdatei denkbar, die das Gerät offline prüft; das ist nur skizziert, nicht geprüft.
2. **Was Kosten verursacht, entsteht mit Stufe 2.** Konten, Sync, Push und eine Speisekarte im Netz laufen auf einem Server. Dort ist eine Schranke in jedem Lizenzmodell durchsetzbar. Das ist der natürliche Ort für ein Abo.
3. **Frei heisst für immer.** Was einmal ohne Abo auf dem Gerät läuft, wird nicht nachträglich an ein Abo gebunden. Sonst verliert Randen das Vertrauen, auf das ein Werkzeug ohne Konto baut.
4. **Pflichten liegen nie hinter einer Schranke** (Abschnitt 7.6).

### 7.4 Was auf dem Gerät immer frei bleibt (Stufe 1)

Frei heisst: ein Betrieb, ein Gerät oder mehrere Geräte, die je für sich arbeiten oder im WLAN des Betriebs gekoppelt sind, ohne Konto.

| Modul | Frei auf dem Gerät | Begründung |
| --- | --- | --- |
| Kern (Heute, Lager, Artikel, Rezepte, Allergene, Selbstkontrolle, Kalender, Erinnerungen, Daten) | ja, immer, nie an `availability` | ohne Kern kein Produkt; Allergene und Selbstkontrolle sind Pflicht; Sichern und Löschen sind ein Recht der Person |
| Selbstkontrolle (Checklisten, Übergabe, Schulungen) | ja, immer | Teil der gesetzlichen Pflicht; hinter einer Schranke ein Risiko für den Betrieb und für den Ruf von Randen |
| Küche, Einkauf, Speisekarte und Gäste | ja | läuft lokal |
| Küchenmonitor | ja, auf einem Gerät und mit der Kopplung im WLAN | läuft ohne Server (W13) |
| Kasse und Belege | ja | läuft lokal; W8 ist das stärkste Argument für kleine Betriebe |
| Team und Zeit | ja, auf dem Gerät des Betriebs | läuft lokal; die Arbeitszeitkontrolle ist Pflicht |
| Zahlen, Standplätze und Bewilligungen, Laden und Theke | ja | läuft lokal |

### 7.5 Was ein Abo später einschalten könnte

Nur Dienste, die einen Server brauchen, und nur nach Albans JA zu Stufe 2 (E-24) und zum Modell (E-22). Ein Dienst mit Server ist nie ein Kern-Teil; Konto, Abgleich, Mitteilungen und mehrere Standorte bilden das Modul «Geräte und Netz» (Abschnitt 2.4).

| Dienst | Paket | Warum ein Server |
| --- | --- | --- |
| Konto mit Passkeys | AP-20 | Anmeldung und Verwaltung der Schlüssel; Voraussetzung für alles darunter |
| Abgleich über Netze, Ende-zu-Ende verschlüsselt | AP-20 | Geräte finden einander über Netze nicht ohne Vermittler; der Server sieht nur Chiffretext |
| Küchenmonitor über Netze (Bons von unterwegs, Handy der Fahrer:innen) | AP-20, AP-22 | wie oben; im WLAN des Betriebs bleibt er frei |
| Mitteilungen (Push) | AP-21 | braucht einen Push-Dienst |
| Zugang für Mitarbeitende am eigenen Handy | AP-22 | Daten verlassen das Gerät des Betriebs |
| Speisekarte im Netz mit QR-Code | AP-23 | braucht eine öffentliche Adresse |
| Mehrere Standorte | AP-24 | gemeinsame Rezepte und Personal über Geräte |
| Sicherung im Netz, verschlüsselt | neu | Speicher auf einem Server; ergänzt die Datei, ersetzt sie nie |

**Einnahmen ohne Server:** Einrichtung, Import von Karte und Artikeln und Schulung als Dienstleistung. Das ändert die App nicht und schafft keinen neuen Datenfluss. Ob und wie: Alban.

**Nicht als Abo vorgesehen:** alles, was heute auf dem Gerät läuft, die Selbstkontrolle, Export und Sicherung. Der Assistent (AP-25) bleibt ausserhalb, solange zur KI NEIN gilt.

**Offene Grenze:** Ob der Küchenmonitor über einen Server zum Abo gehört oder frei bleibt, entscheidet Alban mit E-22 und E-24. Vorschlag: auf einem Gerät und im WLAN frei, über Netze ein Kandidat für das Abo.

### 7.6 Die Selbstkontrolle wird nie gesperrt

- Der Kern hängt nie an `availability` (E-02): Selbstkontrolle, Allergene und Deklaration, Rezepte, Betriebskalender, Sichern, Zurückholen, Exportieren und Löschen. Ein Test hält das fest.
- Aufzeichnungen, die ein Betrieb aufbewahren und vorzeigen muss (Selbstkontrolle nach LMG Art. 26, Arbeitszeit nach Arbeitsgesetz; Fristen in `docs/fakten.md`), bleiben lesbar, exportierbar, druckbar und sicherbar, auch wenn ein Abo endet (ADR-0006, Punkt 3).
- Das Modul «Selbstkontrolle» (Checklisten, Übergabe, Schulungen) ist schaltbar, damit kleine Betriebe schlank bleiben, und nie an `availability` gebunden (Test, ADR-0022 Punkt 13).

### 7.7 Die Nahtstelle `availability` (gebaut in AP-1)

1. **Zwei getrennte Felder im Register:** `stage` sagt, ob eine Funktion einen Server braucht; `availability` sagt, ob der Betrieb sie nutzen kann. Heute gibt es nur den Wert `available`.
2. **Eigener Typname**, Vorschlag `FeatureAvailability`: `AvailabilitySchema` in den Rezepten (`packages/core/src/modules/recipes/contract.ts`) meint schon die Verfügbarkeit aus dem Lager. Ins Glossar.
3. **Eine Stelle wertet aus**, Vorschlag ein Port im Kern (etwa `EntitlementPort` mit `isAvailable(featureId)`), dessen Umsetzung heute immer «ja» sagt (ADR-0003). `useModule` liefert Schalter und Verfügbarkeit zusammen; keine Seite fragt `availability` selbst ab. Ob AP-1 den Port baut oder nur das Feld, entscheidet AP-1 im Sinn von ADR-0022.
4. **«Nicht verfügbar» wirkt wie «ausgeschaltet»** (ADR-0015): Einstiege verschwinden, Daten bleiben und rechnen weiter, Adressen bleiben erreichbar, Aufzeichnungen bleiben lesbar.
5. **Kein Hinweis in der App:** keine Preise, kein «Pro», kein Schloss-Symbol, keine Werbung für ein Abo, bis Alban das ändert.
6. **Tests:** Heute ist jede Funktion `available`, ein Kern-Teil nie etwas anderes; eine nicht verfügbare Funktion löscht nie Daten, und die Sicherung bleibt vollständig.
7. **Neutral im Code:** Code, Kommentare, Texte und Commits beschreiben das Feld nur als Feld des Registers (zum Beispiel «feature register: availability field»). Ein anderer Wert als `available` braucht ein eigenes ADR, das Alban entscheidet (ADR-0022, Punkt 13).

### 7.8 Beiträge von aussen, Marke und Firma

- **Beiträge:** Heute schreibt nur Claude im Auftrag von Alban, dazu Dependabot; die Rechtekette ist einfach. Fremde Beiträge nur mit Abtretung oder CLA, weil nur so Doppellizenz, Open Core und ein späterer Wechsel der Lizenz offen bleiben. Ein DCO genügt nur bei einer offenen Lizenz ohne solche Pläne. Wem Code gehört, den ein KI-Werkzeug im Auftrag schreibt, gehört zur Fachperson.
- **Marke:** Keine Lizenz gibt Rechte an der Marke. Bei offenem Code schützt vor allem die eingetragene Marke; in der Schweiz entsteht das Markenrecht mit der Eintragung, und es steht dem zu, der zuerst hinterlegt (MSchG Art. 5 und 6). Darum vor jeder bewussten Veröffentlichung Marke und Name der Firma festlegen (E-27). Die Vorschläge für den Firmennamen sind seit dem 16.11.2026 öffentlich lesbar (`firmenname.md`).
- **Rettich und die Suite:** Ein gemeinsames Modell ist nicht nötig. Gemeinsam sollten die Grundsätze sein: Was auf dem Gerät läuft, ist frei; was einen Server braucht, kann kosten; Export und Sicherung sind immer frei. Rettich bleibt öffentlich und proprietär, bis Alban anders entscheidet.

### 7.9 Wenn Randen bewusst offen wird

Nur bei (b) oder (c) aus 7.10:

- `docs/intern` zieht in eine private Ablage. Die Geschichte und die Refs alter Pull Requests zeigen `docs/intern` weiter; ein Umschreiben mit Force-Push löscht sie nicht. Darum ein neues öffentliches Repo mit einem ersten Commit aus dem bereinigten Stand; `BanioX/Randen` wird privat und bleibt das Arbeits-Repo. Die App hängt am Projektnamen bei Cloudflare, nicht am Repo.
- Ein Wächter-Test wie in Rettich (`private-ideas.test.ts`) mit `docs/intern` als verbotenem Pfad.
- `LICENSE`, `"license"` in den drei `package.json`, der Satz unter «Über Randen», eine kurze Markenrichtlinie und `CONTRIBUTING.md` mit CLA oder DCO.
- Verweise aus öffentlicher Doku nach `docs/intern` umschreiben.

### 7.10 Optionen und Empfehlung

**(a) Proprietär bleiben, Freemium über Dienste.** Alles aus Stufe 1 bleibt frei auf dem Gerät. Sobald Alban einen Server erlaubt, kann ein Abo die Dienste aus 7.5 über `availability` einschalten. Erste Einnahmen ohne Server: Einrichtung und Schulung.
- Dafür: hält jeden Weg offen, auch (b) und (c) später, weil Alban alle Rechte hält; keine Arbeit mit Beiträgen und Fragen von aussen; passt zu CLAUDE.md und ADR-0020; kostet nichts.
- Dagegen: kein Vertrauensbeweis durch offenen Code; keine Beiträge von aussen.

**(b) Fair Source oder Open Core.** Die App unter FSL-1.1-ALv2 in einem neuen öffentlichen Repo, die Teile auf dem Server proprietär im Abo. Voraussetzungen: Marke eingetragen, Name der Firma entschieden, `docs/intern` privat, neue Geschichte, CLA, Markenrichtlinie, Wächter-Test.
- Dafür: Betriebe, Treuhänder:innen und Fachleute können prüfen, dass nichts das Gerät verlässt; ein Mitbewerber darf zwei Jahre lang kein ähnliches Produkt daraus machen; danach wird jede Version Apache-2.0, ohne dass Alban etwas tun muss; Dienste auf dem Server bleiben bezahlbar.
- Dagegen: für veröffentlichte Versionen nicht umkehrbar; kein «Open Source» im Sinn der OSI (in Texten nur «Fair Source» oder «Quelltext offen»); Aufwand für ein sauberes öffentliches Repo; ältere Versionen werden nach zwei Jahren für alle frei.

**(c) Open Source für alles** (AGPL-3.0 oder Apache-2.0), Einnahmen über Betrieb auf einem Server, Einrichtung und Unterstützung.
- Dafür: grösste Reichweite, «Open Source» als Wort, Beiträge möglich; mit AGPL und CLA auch eine Doppellizenz.
- Dagegen: Mit Apache-2.0 darf jeder Anbieter Randen in ein geschlossenes Produkt einbauen; mit AGPL dürfen Mitbewerber es betreiben, wenn sie Änderungen offenlegen; das Geld hängt ganz an Diensten. Local-first-Produkte mit Abo, die eine einzelne Person trägt, sind schon am Aufwand gescheitert; die Offenlegung rettete dort das Produkt, nicht das Geschäft.

**Empfehlung: (a) bis nach dem ersten Pilot** (E-22). Heute gibt es keinen Dienst, der Geld bringen kann (Stufe 2 ist NEIN), keine eingetragene Marke und keinen Firmennamen. Eine offene Lizenz jetzt gäbe das ganze Produkt aus der Hand, ohne dass etwas zu verkaufen bliebe, und liesse sich nicht zurücknehmen. Die ersten Kunden wählen nach Nutzen, Zeit und Preis, kaum nach der Lizenz (Annahme). (a) verbaut nichts: Ist die Marke eingetragen und läuft der erste Dienst mit Server, ist (b) der vorbereitete nächste Schritt. Neu prüfen nach dem ersten Pilot und vor dem ersten Server.

**Jetzt in jedem Fall, kostenlos:** Seite «Lizenzen von Drittanbietern» (7.1); `availability` neutral nach 7.7; nur permissive Abhängigkeiten; keine fremden Beiträge ohne Abtretung oder CLA. Die Recherche empfahl zudem, das Repo privat zu stellen; Alban hat am 23.11.2026 anders entschieden (W12). Der Wechsel auf privat bleibt jederzeit möglich, kostet nichts und zählt dann CI-Minuten gegen das Kontingent für private Repos.

---

## 8. Entscheide für Alban

Markierungen: **[Abschnitt 0: Server]**, **[Abschnitt 0: Geld]**, **[Abschnitt 0: KI]** berühren ein NEIN aus Abschnitt 0.1; **[Lizenz]**; **[harte Regel]** ändert den Wortlaut einer Regel in CLAUDE.md; **[Datenfluss]** lässt Daten neu das Gerät verlassen oder schafft neue Personendaten.

**So geht eine Session mit offenen Entscheiden um:** Bei [Abschnitt 0] fragt sie immer und baut nichts davon ohne JA. Bei [Lizenz], [harte Regel] und [Datenfluss] fragt sie vor dem Teilstück, das es betrifft, und baut bis zur Antwort den Rest des Pakets. Alle übrigen Entscheide baut sie mit der Empfehlung als Annahme, nennt das im Bericht und trägt sie in Abschnitt 0.3 ein. Albans Antwort kommt mit Datum in die Spalte «Antwort».

### 8.1 Jetzt, vor AP-1, AP-13 und AP-15

| Nr. | Vor | Frage | (a) | (b) | Empfehlung | Antwort |
| --- | --- | --- | --- | --- | --- | --- |
| E-01 | AP-1 | Wörter des Baukastens | «Modul», «Funktion», «Option», «Umfang» (Schlank, Üblich, Alles, Eigene Auswahl), «einschalten» | Albans Wörter «Paket» und «freischalten» | (a): «Paket» und «freischalten» klingen nach Kauf und verraten das Geschäftsmodell in der App | offen |
| E-02 | AP-1 | Kern und Modul Selbstkontrolle nie an `availability` gebunden: Selbstkontrolle mit Checklisten, Übergabe und Schulungen, Allergene, Rezepte, Kalender, Sichern und Löschen | bestätigen | Selbstkontrolle als Modul, wie W6 wörtlich | (a): Selbstkontrolle ist für jeden Betrieb Pflicht (LMG Art. 26), Sichern und Löschen sind ein Recht der Person. **[Lizenz]** (Geschäftsmodell, W5) | offen |
| E-03 | AP-13 | Beträge auf dem Bon | Option, Standard aus; an beim Pizza-Lieferdienst (Lieferung mit Fahrerkasse); nie Beleg für Gäste, nie Zahlung, nur Schweiz | nie Beträge; den Betrag kennt die Kasse oder die Plattform | (a): Wer liefert, braucht den Betrag an der Tür. Eine Ausgabe für Deutschland oder Österreich ohne Kassenfunktion bleibt dein Entscheid | offen |
| E-04 | AP-13 | Wörter des Küchenmonitors | «Küchenmonitor», «Bon», «Gästebestellung», «Pass», «Ausgegeben», «Zurückholen», «Abholnummer» | «Bonschiene», «Hinaus» | (a) | offen |
| E-05 | AP-13 | Daten von Gästen | Lieferung: Adresse und Telefon bis Ende des Geschäftstags; Vorbestellung: Name und Telefon bis 30 Tage nach Abholung; keine Kundenkartei | dazu eine Kundenkartei mit Einwilligung, mit eigenem ADR | (a). **[Datenfluss]** | offen |
| E-06 | AP-15 | Stil der Dokumente | drei Stile auf hellem Papier: «Übersicht» für Berichte und Monatspaket, «Streifen» für Tagesabschluss und Stempel-Beleg, «Formular» für Kontrolle, Monatsblatt, Lohn; kein Strichcode | überall nüchtern, Stil nur in der Ansicht | (a): sieht aus wie Rettich, spart Toner und wird nicht mit einem amtlichen Beleg verwechselt | offen |
| E-07 | AP-15 | Drucken am Computer aus der Dokument-Ansicht | dasselbe PDF auf jedem Gerät | Druckansicht des Browsers wie heute | (a): jedes Gerät druckt dasselbe Papier | offen |

### 8.2 Vor den Paketen für die ersten Kunden und für Team und Zeit

| Nr. | Vor | Frage | (a) | (b) | Empfehlung | Antwort |
| --- | --- | --- | --- | --- | --- | --- |
| E-08 | AP-16 | Bild des Belegs behalten | Original mit Prüfsumme behalten; Randen sagt nie, das Papier dürfe weg | nichts behalten wie Rettich | (a): Buchungsbelege sind 10 Jahre aufzubewahren (OR Art. 958f); Rettich bleibt, wie es ist | offen |
| E-09 | AP-16 | MWST im Wareneinsatz (offen seit ADR-0015) | Einstellung «MWST» am Betrieb entscheidet: effektiv rechnet netto, sonst brutto | immer netto | (a), mit Quelle in `fakten.md` | offen |
| E-10 | AP-16 | Sicherung (ADR-0017, Entwurf) | Format v1 bleibt, neue Tabellen gelten in alten Dateien als leer; Bilder nur aus Monaten, die noch in keinem Monatspaket waren; Erinnerung wöchentlich, wenn nur ein Gerät mit Kasse die Daten hält; ADR-0017 bestätigen | Format v2 mit allen Bildern | (a) | offen |
| E-11 | AP-2 | Wer sieht Lohn | nur Inhaber:in; Küchenchef:in nach Freigabe | Inhaber:in und Küchenchef:in, wie im Auftrag | (a): nur wer es für die Aufgabe braucht (DSV Art. 3) | offen |
| E-12 | AP-2 | Verschlüsselung in IndexedDB | keine in Stufe 1; PIN als Sichtschutz; Gerätecode und App-Sperre empfohlen | Lohn und Abwesenheiten mit einem Passwort verschlüsseln | (a): Eine PIN ist kein Schlüssel, ein vergessenes Passwort löscht Daten, die aufbewahrt werden müssen | offen |
| E-13 | AP-3 | Foto beim Stempeln | nicht bauen | als Option, gelöscht nach dem Monatsblatt | (a): Die PIN genügt, ein Foto ist Überwachung | offen |
| E-14 | AP-3 | Stempeluhr auf einem zweiten Gerät | Stufe 1 auf dem Gerät des Betriebs, Zusammenführen per Datei | die Kopplung im WLAN nach dem Versuch auch für Zeitbuchungen öffnen | (a) jetzt, (b) nach dem Versuch neu fragen. **[Datenfluss]** | offen |
| E-15 | AP-6 | Was «Lohn» heisst | Export für die Treuhand: Stunden, Zuschläge, Abwesenheiten, Bruttolohn | volle Lohnabrechnung mit Abzügen | (a): (b) braucht alle Sozialversicherungen mit Quelle und trägt Haftung | offen |
| E-16 | AP-5 | Abwesenheiten mit Gesundheitsbezug | Arten wie im Auftrag, nur Art, Datum, Grad | nur «bezahlt», «unbezahlt» und Ferien | (a). **[Datenfluss]** | offen |
| E-17 | AP-19, AP-9 | CSP mit `'wasm-unsafe-eval'` | erlauben, alles aus eigener Herkunft | keine Texterkennung, keine Codes (QR nur mit reinem JS-Leser) | (a): nichts verlässt das Gerät. **[harte Regel]** | offen |
| E-18 | AP-9 | Datei-Import ist keine Anbindung (Kassen-Tagesabschluss, Waagenbericht, Listen) | bestätigen | jeder Import einzeln mit dir | (a) (ADR-0011 nennt den Kassen-Import «dein Entscheid») | offen |

### 8.3 Vor dem Pilot

| Nr. | Vor | Frage | (a) | (b) | Empfehlung | Antwort |
| --- | --- | --- | --- | --- | --- | --- |
| E-19 | AP-12 | Adresse der Pilotküchen ohne Domain | `randen.<konto>.workers.dev` wird die endgültige Adresse | Domain vor dem Pilot | (b), weil die Adresse vor dem ersten Pilot feststehen muss (ADR-0020) und ein späterer Wechsel die Daten der Küchen zurücklässt; sonst (a) bewusst. **[Abschnitt 0: Geld]** | offen |

### 8.4 Später

| Nr. | Vor | Frage | (a) | (b) | (c) | Empfehlung | Antwort |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E-20 | Spracheingabe in AP-9 | Spracheingabe | nur auf dem Gerät (Whisper) nach Messung | gar nicht | Web Speech von Safari (Audio geht an Apple) | (a) nach Messung, (c) nein. **[Abschnitt 0: KI]** | offen |
| E-21 | AP-10 | Wareneinsatz pro Mahlzeit (TD-27) | ganzer Verbrauch des Monats | nur die Mittag-Linien | – | offen; ohne Entscheid bleibt die Demo ohne Ziel pro Mahlzeit | offen |
| E-22 | nach dem Pilot | Lizenz und Modell | proprietär bleiben | offener Kern oder Fair Source, Server-Teile im Abo | ganz offen | (a) bis nach dem Pilot; vorher Marke und Name der Firma (E-27). Abschnitt 7. **[Lizenz]** **[Abschnitt 0: Geld]** | offen |
| E-23 | jederzeit | Ort der Strategie | bleibt in `docs/intern/ausbau.md`, öffentlich lesbar (W12) | zieht nach `rettich-intern` | – | (a) wie entschieden, ruhig und ohne Preise; (b) auf dein Wort | offen |
| E-24 | AP-20 | Server für Stufe 2 (ADR-0025) | ohne Server | Relais Ende-zu-Ende in der Schweiz | Relais im Gratis-Plan ohne Zusage zum Ort | (a) bis nach Pilot und Versuch AP-19, dann (b). **[Abschnitt 0: Server]** **[Abschnitt 0: Geld]** | offen |
| E-25 | nach dem Pilot | Mehrere Sprachen | nach dem ersten Pilot, in den Sprachen der Pilotbetriebe | vor dem Pilot | – | (a), bis dahin kurze, einfache Texte | offen |
| E-26 | jederzeit | «du» oder «Sie» (ADR-0010) | «du» bleibt, auch gegenüber Mitarbeitenden | «Sie» | – | (a) | offen |
| E-27 | vor einer Veröffentlichung | Marke «Randen» anmelden und Name der Firma (ADR-0020) | vor jeder bewussten Veröffentlichung | später | – | (a). **[Abschnitt 0: Geld]** | offen |

Was Claude ohne Rückfrage entschieden hat, steht in Abschnitt 0.3.

---

## 9. Stand

### 9.1 Pakete

In der Reihenfolge aus Abschnitt 5. Stand: **offen**, **in Arbeit** oder **fertig**; wartet ein Paket auf einen Entscheid, steht dieser dabei.

| Schritt | Paket | Modul | Stufe | Grösse | Stand | Erledigt (Datum, PRs) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Teil A Grundlage | – | – | M | in Arbeit | – |
| 2 | AP-0 Fundament | Kern, Zahlen | lokal | L | offen | – |
| 3 | AP-1 Funktionen 2.0 | Kern (Register) | lokal | L | offen | – |
| 4 | AP-13 Küchenmonitor auf einem Gerät | Küchenmonitor | lokal | L | offen | – |
| 5 | AP-15 Dokument-Ansicht vor dem Drucken | Kern (Drucken) | lokal | M | offen | – |
| 6 | AP-14 Varianten von Gerichten | Kern (Rezepte) | lokal | L | offen | – |
| 7 | AP-16 Kasse und Belege | Kasse und Belege | lokal | L | offen | – |
| 8 | AP-17 Betriebsarten, Saison und Standplätze | Kern, Standplätze und Bewilligungen | lokal | L | offen | – |
| 9 | AP-2 Team und Rollen | Team und Zeit | lokal | L | offen | – |
| 10 | AP-3 Stempeln | Team und Zeit | lokal | L | offen | – |
| 11 | AP-7 Checklisten, Übergabe und Schulungen | Selbstkontrolle | lokal | M | offen | – |
| 12 | AP-12 Pilot-Kit | Kern (Demo, Einrichten) | lokal | L | offen | – |
| 13 | AP-19 Kopplung im WLAN (Versuch) | Küchenmonitor | lokal | L | offen | – |
| 14 | AP-5 Abwesenheiten und Saldi | Team und Zeit | lokal | L | offen | – |
| 15 | AP-6 Monatsabschluss und Lohn-Export | Team und Zeit | lokal | M | offen | – |
| 16 | AP-9 Schnell erfassen | Kern, Kasse und Belege | lokal | L | offen | – |
| 17 | AP-10 Kostenradar | Zahlen | lokal | L | offen | – |
| 18 | AP-4 Dienstplan | Team und Zeit | lokal | L | offen | – |
| 19 | AP-8 Erinnerungen ohne Server | Kern | lokal | M | offen | – |
| 20 | AP-11 Gäste und Sichtbarkeit | Speisekarte und Gäste | lokal | M | offen | – |
| 21 | AP-18 Laden und Theke | Laden und Theke | lokal | L | offen | – |
| – | AP-20 Konten und Sync | Geräte und Netz | Server | L | offen, wartet auf E-24 | – |
| – | AP-21 Web Push | Geräte und Netz | Server | M | offen, wartet auf E-24 | – |
| – | AP-22 Zugang für Mitarbeitende | Team und Zeit | Server | L | offen, wartet auf E-24 | – |
| – | AP-23 Speisekarte im Netz | Speisekarte und Gäste | Server | M | offen, wartet auf E-24 und eine Adresse | – |
| – | AP-24 Mehrere Standorte | Geräte und Netz | Server | L | offen, wartet auf E-24 | – |
| – | AP-25 Assistent | – | Server | L | offen, wartet auf JA zur KI | – |
| – | AP-30 Aushilfen-Pool je Region | Team und Zeit | 3 | L | Vision | – |
| – | AP-31 Anonymer Branchenvergleich | Zahlen | 3 | L | Vision | – |
| – | AP-32 Anbindungen | alle | 3 | L | Vision | – |

### 9.2 Nach jedem Paket

1. **Bericht an Alban** nach 9.3.
2. **In dieser Datei:** die Zeile in 9.1 (Stand, Datum, PRs) und die Zeile «Stand» beim Paket in Abschnitt 4; beantwortete Entscheide in Abschnitt 8 (Spalte «Antwort» mit Datum und, wo kurz, Albans Worten); neue Annahmen in 0.3; Abweichungen von der Reihenfolge mit Grund in Abschnitt 5; neue Widersprüche als K-49 und folgende in Abschnitt 6. Was ein Paket nicht geschafft hat, steht als Rest beim Paket oder als eigenes Paket mit der nächsten freien Nummer (AP-26 bis AP-29 sind frei).
3. **In der übrigen Doku:** `docs/plan.md` (Stand und Gebaut), `docs/adr/README.md` (wenn Alban einen Entwurf bestätigt: Status «angenommen»), `docs/fehler.md`, `docs/schulden.md`, `docs/nebenwirkungen.md`, `docs/glossar.md`, `docs/lernbuch.md`, `docs/fakten.md` (jede neue Zahl mit Quelle).
4. **Prüfen und ausliefern** nach CLAUDE.md: `pnpm check` mit `ALL=GREEN`, Previews bei sichtbarer Änderung, Branch und `main` auf demselben Commit.

### 9.3 Bericht an Alban (Abschnitt 6 des Auftrags)

Auf Deutsch, kurz und fürs Handy lesbar:

1. Was gebaut ist (3 bis 5 Punkte)
2. Previews (`sheet.png`)
3. Was offen ist
4. Entscheide als (a), (b) mit Empfehlung
5. Das nächste Paket

Danach den Stand in dieser Datei nachführen (9.2).

### 9.4 Folge-Prompt für jede weitere Session

> Lies `CLAUDE.md` und `docs/intern/ausbau.md`. Nimm das nächste offene Arbeitspaket, baue es nach den Regeln dort, führe den Stand nach und berichte mir kurz. Es gelten Albans Entscheide in `docs/intern/ausbau.md`.

---

## 10. Quellen

Die Recherchen für Teil A (Doku und ADRs, Code, Rettich, Arbeitsrecht, Jugendschutz und Feiertage, Lohn und Datenschutz, Küchenmonitor und Geräte, Geschäftsmodell, Take-away und Lieferung, Buchführung und Kasse, Stände, Betriebsarten, Metzgerei und Bäckerei) lagen im Arbeitsordner der Session vom 23.11.2026 und sind **nicht im Repo**. Was daraus gilt, steht in diesem Plan, in den ADRs 0022 bis 0032 und in `docs/fakten.md`. Eine Zahl aus Recht, Hygiene, Steuer oder Buchführung nutzt ein Paket erst, wenn sie in `docs/fakten.md` mit Quelle, Marke nach L-R17 und «gültig ab» steht.

### 10.1 `docs/fakten.md`

| Abschnitt | Inhalt | Gebraucht von |
| --- | --- | --- |
| 1. Allergene | Liste nach LIV Anhang 6; Pflicht bei offen abgegebenen Speisen | AP-0, AP-13, AP-14, AP-18 |
| 2. Herkunft und weitere Pflichtangaben im Offenverkauf | Herkunft von Fleisch und Fisch, Brot, Pflichthinweise nach LGV | AP-14, AP-18 (Thekenschild, Etikett) |
| 3. Mehrwertsteuer | Sätze, Satz je Leistung (vor Ort, mitnehmen, Lieferung), Rückrechnung aus dem Bruttopreis, 2027 | AP-13 (Abgabe), AP-16 |
| 4. Selbstkontrolle und HACCP | 4.1 Recht (LMG Art. 26, HyV, Schulung nach HyV Art. 22), 4.2 Branchenleitlinie, 4.3 Temperaturen und Zeiten, 4.4 Aufbewahrung | AP-7, AP-17, AP-18 |
| 5. Kennzahlen | Formeln, übliche Grössen, Menu Engineering | AP-10 |
| 6. Food Waste | Ziel des Bundes, Mengen, Kategorien, Kosten | Zahlen |
| 7. Haltbarkeit von Eigenproduktion | Fristen für Selbstgemachtes | AP-18 (Etiketten) |
| 8. Rüstverluste (Ausbeute) | Ausbeuten | AP-18 (Zerlegen) |
| 9. Datumsarten | Verbrauchsdatum, MHD, nach dem Datum | AP-18 |
| 10. Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk (neu, Teil A) | L-GAV und GAV des Handwerks, Arbeitsgesetz mit ArGV 1, 2 und 5 (Jugendliche und Lernende), Feiertage je Kanton, Ferien und Abwesenheiten, Trinkgeld und AHV, Lohnunterlagen und Mindestlöhne, Datenschutz für Daten der Mitarbeitenden, Schulungsnachweise | AP-2 bis AP-7, AP-10 |
| 11. Take-away, Lieferung und Stände (neu, Teil A) | Vertrag je Betrieb, Allergene und Information bei Bestellungen auf Distanz, Daten von Gästen, Hygiene an Drehspiess, Pizzastation und Fritteuse, Transport, Fahrer:innen, Bewilligungen für Stände, Speiseeis, Marroni, Selbstkontrolle im kleinen Betrieb | AP-13, AP-14, AP-17 |
| 12. Handwerk: Metzgerei und Bäckerei (neu, Teil A) | Kennzeichnung vorverpackter Ware, Nährwerte und Ausnahme, Datum und Los, Brot und Fleisch, Hackfleisch, Rückverfolgbarkeit, Bewilligung, Hygiene, Nachtarbeit, GAV Bäckerei und Fleisch, Verkauf nach Gewicht | AP-18 |
| 13. Buchführung, Kasse und Mehrwertsteuer (neu, Teil A) | Buchführung und Aufbewahrung (OR Art. 958f), Belege und Scans, Kassenbuch und Kassensturz, Tagesabschluss, Steuerpflicht, Belege nach Abgabe, Pauschale für Imbisse, Saldosteuersätze, Fristen, was die Treuhand braucht | AP-13, AP-16 |
| 14. Was offen bleibt | offene Fragen der Fakten, je Abschnitt | alle |

**Was vor dem jeweiligen Paket noch geprüft wird oder in `docs/fakten.md` kommt** (die Abschnitte 10 bis 13 tragen die meisten Stellen schon mit Quelle und Marke; jedes Paket liest die Stellen, die es nutzt, beim Bau neu und nimmt die offenen Punkte aus Abschnitt 14 mit):

- **AP-10:** Formeln für Personalkostenquote und Prime Cost (K-27); Regel der Prognose (in `docs/` beschrieben).
- **AP-13, AP-14:** Tierart in der Sachbezeichnung (VLtH Art. 9); Allergene bei Bestellungen auf Distanz und bei Lieferung.
- **AP-16:** Methoden der MWST (effektiv, Saldosteuersatz, Aufteilung für Imbisse), Aufbewahrung von Geschäftsbüchern und Belegen (OR Art. 958f), Kassenbuch und Kassensturz.
- **AP-17:** Hygiene je Produkt (Speiseeis, Drehspiess, Frittieröl, Transport warmer Speisen, Händewaschen am Stand); Bewilligungen für Stände; Saisonbetrieb nach L-GAV.
- **AP-18:** Kennzeichnung vorverpackter Ware (Zutaten, hervorgehobene Allergene, Nährwerte oder Ausnahme, Datum, Los, Nettomenge, Grundpreis); Herkunft und Rückverfolgbarkeit von Fleisch; Nachtarbeit in der Backstube; GAV Bäckerei und GAV Fleisch; Waagen.

### 10.2 ADRs

Neu in Teil A, alle «Entwurf, zur Bestätigung durch Alban»:

| Nr. | Titel | Pakete |
| --- | --- | --- |
| [ADR-0022] | Funktionen 2.0: Module, Optionen, Rollen und Gerätemodus | AP-1, AP-2, AP-7, AP-17 |
| [ADR-0023] | Team, Arbeitszeit und Zeit-Ledger | AP-3 bis AP-6 |
| [ADR-0024] | Erinnerungen ohne Server | AP-4, AP-8, AP-21 |
| [ADR-0025] | Konten, Sync und Push (Stufe 2) | AP-20 bis AP-24 (Entscheidungsvorlage) |
| [ADR-0026] | Dokument-Ansicht vor dem Drucken | AP-15 |
| [ADR-0027] | Küchenmonitor und Bons auf einem Gerät | AP-13, AP-14 |
| [ADR-0028] | Kopplung von Geräten im WLAN des Betriebs | AP-19 |
| [ADR-0029] | Kasse und Belege: Kassenbuch, Belege mit Bild, Monatspaket | AP-9, AP-10, AP-16, AP-18 |
| [ADR-0030] | Daten der Mitarbeitenden: Minimierung, Sichtbarkeit, Aufbewahrung, Verschlüsselung | AP-2 bis AP-6, AP-22 |
| [ADR-0031] | Betriebsarten, Saison und Standplätze | AP-12, AP-17, AP-18 |
| [ADR-0032] | Erkennung auf dem Gerät: WebAssembly, Texterkennung, Codes und Sprache | AP-9, AP-19 |

Bestehend und für den Ausbau wichtig: [ADR-0003] (drei Schichten, ein Betrieb ist eine Küche), [ADR-0004] (Geld), [ADR-0005] (Contract-first), [ADR-0006] (Daten bleiben auf dem Gerät), [ADR-0007] (Lager-Ledger, Muster für Zeit, Kasse und Bons), [ADR-0008] (berechnet, nie gespeichert), [ADR-0010] («du»), [ADR-0011] (keine Anbindungen), [ADR-0012] (Fakten mit Quelle), [ADR-0013] (iPhone, iPad, Web), [ADR-0014] und [ADR-0015] (Betriebsarten und Funktionen), [ADR-0016] (Preisänderung), [ADR-0017] (Sicherung), [ADR-0018] (Speisekarte), [ADR-0019] (Drucken und Sichern), [ADR-0020] (Suite der Firma), [ADR-0021] (Zurück durch das System).

Aus Rettich übernommen oder als Vorlage (Nummern von Rettich, geführt in [`docs/rettich.md`](../rettich.md)): 0014 Barcode, 0028 Beleg lesen ohne Bild zu speichern (Randen weicht ab, E-08), 0030 Bericht als PDF mit Ansicht, 0069 Ferien-Check, 0083 Mengen-Rad, 0086 App-Sperre, 0089 Frage nach einer Woche, 0090 Kalender-Erinnerung als Datei.

### 10.3 Weitere Doku

`CLAUDE.md`, `AGENTS.md`, [`docs/plan.md`](../plan.md), [`docs/fehler.md`](../fehler.md), [`docs/schulden.md`](../schulden.md), [`docs/regeln.md`](../regeln.md), [`docs/design.md`](../design.md), [`docs/nebenwirkungen.md`](../nebenwirkungen.md), [`docs/glossar.md`](../glossar.md), [`docs/lernbuch.md`](../lernbuch.md), [`docs/previews.md`](../previews.md), [`docs/fakten.md`](../fakten.md); intern: [`auftraege/ausbau-auftrag.md`](auftraege/ausbau-auftrag.md) (Albans Auftrag im Wortlaut), [`suite.md`](suite.md), [`firmenname.md`](firmenname.md).

[ADR-0003]: ../adr/0003-three-layers-local-first.md
[ADR-0004]: ../adr/0004-money-units-and-prices.md
[ADR-0005]: ../adr/0005-contract-first-modules.md
[ADR-0006]: ../adr/0006-data-stays-on-the-device.md
[ADR-0007]: ../adr/0007-stock-ledger.md
[ADR-0008]: ../adr/0008-computed-not-stored.md
[ADR-0010]: ../adr/0010-du-in-a-business-product.md
[ADR-0011]: ../adr/0011-no-partner-integrations.md
[ADR-0012]: ../adr/0012-facts-with-sources.md
[ADR-0013]: ../adr/0013-iphone-ipad-web.md
[ADR-0014]: ../adr/0014-essentials-and-extras.md
[ADR-0015]: ../adr/0015-betriebsarten-und-funktionen.md
[ADR-0016]: ../adr/0016-preisaenderung-durchrechnen.md
[ADR-0017]: ../adr/0017-sicherung-format-und-verschluesselung.md
[ADR-0018]: ../adr/0018-speisekarte.md
[ADR-0019]: ../adr/0019-drucken-und-sichern-ueber-pdf-und-teilen.md
[ADR-0020]: ../adr/0020-suite-der-firma.md
[ADR-0021]: ../adr/0021-zurueck-durch-das-system-ohne-zweite-bewegung.md
[ADR-0022]: ../adr/0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md
[ADR-0023]: ../adr/0023-team-arbeitszeit-und-zeit-ledger.md
[ADR-0024]: ../adr/0024-erinnerungen-ohne-server.md
[ADR-0025]: ../adr/0025-konten-sync-und-push.md
[ADR-0026]: ../adr/0026-dokument-ansicht-vor-dem-drucken.md
[ADR-0027]: ../adr/0027-kuechenmonitor-und-bons-auf-einem-geraet.md
[ADR-0028]: ../adr/0028-kopplung-von-geraeten-im-wlan-des-betriebs.md
[ADR-0029]: ../adr/0029-kasse-und-belege.md
[ADR-0030]: ../adr/0030-daten-der-mitarbeitenden.md
[ADR-0031]: ../adr/0031-betriebsarten-saison-und-standplaetze.md
[ADR-0032]: ../adr/0032-erkennung-auf-dem-geraet.md
