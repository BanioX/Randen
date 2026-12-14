# Randen – Stand und Plan

> **Stand 24.11.2026:** Version 0.1.0 im Aufbau. Gebaut sind Fundament, Design, UI-Kit (Design-Stufe 2 im Kit), Werkzeuge, Artikel, Lager, Rezepte mit Kalkulation, Betriebsarten und Funktionen, Cockpit, Preisänderung, Einkauf, Produktion und Menüplan, Speisekarte, Zahlen, Selbstkontrolle, Betrieb mit Sicherung und der Demo-Betrieb. Drucken und Sichern laufen seit dem 17.11.2026 auch in der installierten App auf iPhone und iPad (Speisekarte als PDF, die übrigen Druckseiten folgen). In Arbeit sind die Korrektur der bekannten Fehler ([`fehler.md`](fehler.md)), die Design-Stufe 2 auf den Seiten, App und Desktop, Verkauf und Auslieferung. Für die Firma Onestrand und ihre Suite liegen Entwürfe vor (ADR-0020, ADR-0035). Seit dem 23.11.2026 liegt der Plan für den Ausbau vor (Abschnitt [«Ausbau (geplant)»](#ausbau-geplant)), am 24.11.2026 ergänzt um Rollenprofile mit eigenem Arbeitsplatz, Handys der Mitarbeitenden, den Vermittler für die Kopplung und die Bauregeln der Suite; gebaut ist davon noch nichts.

> **Neu am 14.12.2026:** Auftrag von Alban: Randen wird zu **Onestrand Kitchen** und erreicht Version 1.0, auf Deutsch und Englisch, mit Anleitung, Wiki und Trailer, danach Open Source. 1.0 ist, was gebaut ist, dazu ein schlanker Verkauf; die Auslieferung wird ausgeblendet ([ADR-0037](adr/0037-umfang-von-1-0.md)). Der Ausbau unten gehört zu 1.x und 2.0. Umfang, Bestand, Phasen und Stand: [`release-1.0.md`](release-1.0.md).

Dieses Dokument sagt, was gebaut ist, was gerade entsteht und was danach kommt. Entscheide stehen in den [ADRs](adr/README.md), Regeln in [`regeln.md`](regeln.md).

## Gebaut

| Teil | Inhalt |
| --- | --- |
| Fundament | Monorepo wie Rettich (pnpm, TypeScript strict, ESLint, Vitest, Vite, React, Tailwind, Dexie) |
| Modell | Betrieb, Team, Lagerbereiche und Plätze, Artikel und Lieferanten, Chargen und Lagerbewegungen, Wareneingang, Bestellung, Inventur, Rezept und Produktion, Speisekarte und Menüplan, Verkauf und Budget, Temperaturen und Reinigungsplan |
| Rechenregeln | Einheiten und Stückpreise, Ablauf und FEFO, Kalkulation mit Ausbeute, Mehrwertsteuer, Wareneinsatz, Deckungsbeitrag und Preisvorschlag, Deklaration von Allergenen, Diät und Herkunft durch alle Eigenproduktionen, Bedarf eines Rezepts, Menu-Engineering, Break-even |
| Preisänderung durchrechnen | Was ein neuer Einkaufspreis eines Artikels mit den Gerichten macht: Wareneinsatz und Ampel vorher und nachher, mit denselben Regeln wie die Rezeptkarte. Nur lesend, nichts wird gespeichert (ADR-0016) |
| Lager-Ledger | Eingang, Verbrauch nach FEFO, Abschreiben, Inventur, Verschieben; jede Mengenänderung als Bewegung; Eigenschaftstest über beliebige Buchungsfolgen |
| Schnittstelle | Befehle und Abfragen mit Zod, pro Modul; Idempotenz, Domain Events, JSON Schema |
| App-Rahmen | IndexedDB-Adapter, `useQuery` und `useCommand`, dieselben fünf Ziele in jedem Rahmen (Tab-Leiste unter 768 px, schmale Leiste in Traube auf dem iPad hochkant, Seitenleiste ab 1024 px), «Mehr» mit allen übrigen Bereichen, Zahnrad «Einstellungen» oben rechts (ADR-0036), Pfade, Textkataloge mit Test auf «du» und «ss» |
| Design | Rotwein, Traube, Kork; hell und dunkel; 118 Farbpaare bewiesen (`pnpm contrast`); App-Symbol; Entwurf in [`design/`](design/) |
| UI-Kit | Felder für Menge, Geld, Stückpreis, Prozent, Temperatur, Datum und Foto; Auswahlfelder; Seitenkopf, Listen, Tabelle, Sheet, Toast, Badges, sechs Diagramm-Arten; Styleguide unter `/styleguide`. Design-Stufe 2 im Kit (16.11.2026): Kennzahlen stehen auf einer Linie und füllen ihre Reihe, «heute zu tun» in Rotwein und Zinnober nur für Falsches, Ladezustand statt ausgegrauter Knöpfe, Löschen als Umriss und gefüllt nur im Bestätigungsdialog, ruhigere dunkle Flächen |
| Werkzeuge | `pnpm check`, E2E mit axe auf iPhone, iPad und Web (hell und dunkel), Vorschaubilder in vier Ansichten, CI, Register der Nebenwirkungen mit Test, Cloudflare-Vorschau |
| Artikel und Lieferanten | Stammdaten mit Allergenen, Herkunft, Ausbeute, Mindest- und Sollbestand; «Mehrere auf einmal»; Preisverlauf |
| Lager | Bestand nach Charge, Ablauf zuerst, Wareneingang mit Kontrolle an der Tür, Abschreiber, Entnahme, Verschieben, Inventur, Journal |
| Betriebsarten und Funktionen | 14 Betriebsarten, 11 schaltbare Funktionen, «Randen einrichten» mit Fragen nach Betriebsart, Ware, Team und Ort des Essens; «Betrieb › Funktionen»; Ansicht pro Gerät; Modell für Menülinien, Mahlzeiten, Tellerrücklauf, Märkte (ADR-0015) |
| Einkauf | Einkaufsliste für den Markt, Bestellvorschlag je Lieferant, Bestellungen, Einkauf im Markt mit Beleg, der aufgehen muss (Depot, Privates, Rabatt), Preisbeobachtung (ADR-0015) |
| Produktion und Menüplan | Produktionsläufe mit Charge und Etikett, Menüplan mit Menülinien und Allergenen je Tag, Woche füllen, Mahlzeiten zählen, Tellerrücklauf in Gramm (ADR-0015) |
| Speisekarte | Karten aus den Rezepten mit Abschnitten, Preisen, Fotos und offenen Punkten; veröffentlichen oder zurück in den Entwurf; Allergenmatrix und Liste für das Personal; Gästeansicht im Vollbild mit Filtern in der Adresse; Export als eigenständige HTML-Datei ohne Skript (ADR-0018, Funktion Speisekarte) |
| Zahlen | Übersicht mit Zeitraum, Einkauf, Wareneinsatz, Abschreiber nach Art und Grund, Budget pro Monat, Break-even, Monatsbericht; Wareneinsatz im Cockpit und in den Zahlen nach einer Regel (`domain/meals.ts`); die Definition des Wareneinsatzes pro Mahlzeit bleibt offen (TD-27) |
| Selbstkontrolle | Temperaturen mit Richtwerten und Massnahme bei Abweichung, Reinigungsplan mit Standardplan, Heute, Bericht für die Kontrolle mit Druckansicht; das Verlaufsdiagramm nur in «Erweitert» |
| Drucken und Sichern (ADR-0019) | Am Computer und im Safari-Tab der Druckdialog; in der installierten App auf iPhone und iPad, wo `window.print()` seit iOS 27 nichts tut, ein PDF auf dem Gerät, das ins Teilen-Blatt geht («Drucken», «In Dateien sichern»). Alle 13 Druckknöpfe laufen über einen Weg; die Speisekarte für Gäste ist das erste PDF. Sicherung und Export gehen dort ebenfalls übers Teilen-Blatt und gelten erst als gesichert, wenn die Datei weitergegeben ist. jsPDF wird nur bei Bedarf geladen |
| Betrieb, Team, Sicherung | Betrieb bearbeiten, Team, Sicherung mit optionalem Passwort und Wiederherstellen mit Prüfung, Alles löschen, Über Randen (ADR-0017) |
| Heute (Cockpit) | Zu tun: was verfällt, was heute fällig ist, Temperaturen, Selbstkontrolle, Mindestbestand; Lagerwert, Weggeworfen diesen Monat, Suche über Artikel, Rezepte, Lieferanten und Plätze; Erfassen nach Funktionen (ADR-0015) |
| Doku | Entscheide 0001 bis 0021 (0017 und 0020 als Entwurf zur Bestätigung durch Alban), dazu die Entwürfe 0022 bis 0035 für den Ausbau, bekannte Fehler ([`fehler.md`](fehler.md)), Regeln für Texte und Screens, Fakten mit Quellen, Glossar, Schulden, Lernbuch, Vorschau-Links |

## In Arbeit

| Teil | Inhalt |
| --- | --- |
| Druck-PDFs für alle Seiten | Jede Druckseite hat seit 23.11.2026 ihr PDF: Speisekarte für Gäste, Rezeptkarte, Bericht der Selbstkontrolle, Allergenmatrix, Etikett, Menüplan der Woche, Rundgang, Monatsbericht, Journal, Zählblatt, Bestellung. In der installierten App auf iPhone und iPad geht es über das Teilen-Menü an «Drucken» oder «In Dateien sichern». Noch auf einem echten iPhone zu prüfen: Teilen-Menü, Etikett im Format 80 mm, Fotos im Rundgang, PDF offline (TD-40, TD-60) |
| Bekannte Fehler | 30 bestätigte Befunde, 29 davon aus dem Code-Review vom 16.11.2026, vier mit hohem Risiko (Allergene beim Import, Märkte nur über die Demo, Wochenbedarf mit abgelaufener Ware, Demo löscht eigene Aufzeichnungen); neun warten auf die Gegenprüfung, einer davon mit hohem Risiko (das Formular «Betrieb» kann das Einrichten zurücksetzen). «Drucken» auf dem iPhone ist teilweise behoben (G-01) ([`fehler.md`](fehler.md)) |
| Design-Stufe 2 auf den Seiten | Das Kit ist gebaut; fünf Pakete folgen: Cockpit und Rahmen, Lager und Einkauf, Rezepte mit Plan und Produktion, Zahlen und Speisekarte, Selbstkontrolle und Betrieb |
| App und Desktop | Aus der Prüfung vom 16.11.2026: Fenstertitel je Seite, Hinweis auf eine neue Version, Anleitung zum Installieren, Erinnerung an die erste Sicherung, Druckseiten mit eigenem Seitenformat, Rückweg oben in der Gästeansicht, breiterer Inhalt auf grossen Bildschirmen, Tastenkürzel |
| Module, Welle 3 | Verkauf mit Slot (Mittag, Abend; offen, TD-26) · Auslieferung an Aussenstellen und Anlässe mit Lieferschein und Etikett. Im Ausbau geplant: Verkäufe in AP-0 und AP-10, Auslieferung spätestens in AP-18 |
| Demo-Betrieb | Gebaut. Die Auslieferung ist für 1.0 ausgeblendet (ADR-0037); die Verweise auf Verkäufe, Margen und Menu-Engineering führen auf «Nicht gefunden», bis das Modul Verkauf gebaut ist (TD-44, F-30 in [`fehler.md`](fehler.md)) |
| Ausbau, Teil A | Plan und Entscheide vor dem Code (23. und 24.11.2026): Masterplan in [`intern/ausbau.md`](intern/ausbau.md), ADR-Entwürfe 0022 bis 0035 (0033 bis 0035 zu Albans Wünschen vom 24.11.2026), die Abschnitte 10 bis 13 in [`fakten.md`](fakten.md) (Arbeit und Zeit, Take-away und Stände, Handwerk, Buchführung und Kasse), Bericht an Alban. Kein Produktcode |

## Ausbau (geplant)

> **Stand 24.11.2026:** Teil A (Plan, Entscheide, Fakten) in Arbeit, alle Arbeitspakete offen. Nichts in diesem Abschnitt ist gebaut. Den ganzen Plan mit Ziel, Umfang, Abnahme, Abhängigkeiten und Stand jedes Pakets führt [`intern/ausbau.md`](intern/ausbau.md); die Entscheide stehen als Entwürfe in ADR-0022 bis ADR-0035.

Randen soll vom Werkzeug der Küche zum ruhigen Werkzeug des ganzen Betriebs werden: Küche, Team, Zeit, Gäste, Kasse und Zahlen an einem Ort. Jede Küche wählt ihre Komplexität bis zur einzelnen Option, und ein Imbiss zu zweit bleibt so schlank wie heute.

- **Stufe 1 läuft auf dem Gerät:** ohne Server für Daten, ohne Konto, Sync oder Push, ohne Dienste, die Geld kosten, ohne Sprachmodelle und fremde KI-Dienste (Albans Entscheide zum Auftrag vom 23.11.2026). Stufe 2 braucht einen Server und kommt nur mit Albans JA; bis dahin gibt es nur die Entscheidungsvorlage [ADR-0025](adr/0025-konten-sync-und-push.md) und Nahtstellen.
- **Ausnahmen von ADR-0006, jede eng begrenzt:** (1) Geräte desselben Betriebs tauschen Bons im WLAN des Betriebs aus, einmal per QR-Code gekoppelt und verschlüsselt (Alban, 23.11.2026; als Versuch, [ADR-0028](adr/0028-kopplung-von-geraeten-im-wlan-des-betriebs.md)). (2) Handys der Mitarbeitenden bekommen über dieselbe Kopplung eine nach ihren Rechten gefilterte Lesekopie, nie Löhne, Margen oder Kasse (E-29, [ADR-0034](adr/0034-rollenprofile-stufen-und-arbeitsplatz.md)). (3) Ein kleiner Vermittler im Gratis-Plan von Cloudflare reicht nur den verschlüsselten Handschlag der Kopplung weiter, damit niemand täglich scannt; er trägt keine Betriebsdaten und ist nicht der Server der Stufe 2 (Alban, 24.11.2026; [ADR-0033](adr/0033-vermittler-fuer-die-kopplung.md)). Für alle anderen Daten gilt ADR-0006 unverändert.
- **Erste Kunden:** Imbiss, Dönerstand, Pizza-Lieferdienst und die kleine Kaffeebar. Was sie täglich brauchen, kommt zuerst.
- **Umbau Schritt für Schritt:** Jede Änderung an Daten kommt mit Migration und Test; eine Sicherung vom 23.11.2026 muss sich nach jedem Paket zurückholen lassen.
- **Recht nur mit Quelle:** Zahlen zu Arbeitszeit, Hygiene, Steuer und Buchführung stehen in [`fakten.md`](fakten.md) und heissen in der App «Richtwert» (ADR-0012).
- **Plattformfähig für die Suite:** Die allgemeinen Teile (Register, Rollen und Rechte, Team und Zeit, Erinnerungen, Dokument-Ansicht, Kasse und Belege, Kopplung und Vermittler) baut Randen nach den Bauregeln R-1 bis R-12 der Suite in eigenen Ordnern `platform/`, mit Importgrenze und neutralen Namen. Die Suite übernimmt jeden fertigen Teil einmal (Ernte), danach bekommt Randen ihn als gestempelte Kopie zurück. Randen geht vor: AP-0 und AP-13 warten auf nichts aus der Suite ([ADR-0035](adr/0035-plattformfaehig-bauen-fuer-die-suite.md)).

### Neu am 24.11.2026

Albans Wünsche W14 bis W18, im Wortlaut und mit Deutung im Masterplan, Abschnitt 0.2.

| Nr. | Thema | Was gilt | Wo |
| --- | --- | --- | --- |
| W14 | Arbeitsplatz je Rolle und Handys der Mitarbeitenden | Jede Rolle hat ihren Arbeitsplatz: Startseite, Leiste unten, «＋ Erfassen» und Cockpit folgen dem Rollenprofil. Mitarbeitende scannen eine Einladung mit Person, Rollenprofil und Unterschrift des Betriebs; auf ihr Handy geht nur eine gefilterte Lesekopie. Ohne Server gibt es keine Fernlöschung: Jedes Profil auf einem Handy läuft ohne Verlängerung ab (Vorschlag 30 Tage, jede Verbindung im Betrieb verlängert es), und «Sperren» beendet jede weitere Kopplung. Fernlöschung erst in Stufe 2 | AP-2, AP-19, [ADR-0034](adr/0034-rollenprofile-stufen-und-arbeitsplatz.md) |
| W15 | Einmal koppeln reicht | Der Vermittler reicht nur den verschlüsselten Handschlag weiter und löscht ihn nach der Zustellung, spätestens nach 60 Sekunden; Handy und iPad verbinden sich von selbst, sobald Randen auf beiden offen ist. Die Daten laufen weiter nur im WLAN des Betriebs | AP-19, Teil 2, [ADR-0033](adr/0033-vermittler-fuer-die-kopplung.md) |
| W16 | Rollen mit Stufen | Rollenprofile aus Rechten statt einer festen Liste: je Funktion «nichts», «sehen», «bedienen» oder «verwalten», dazu sieben heikle Rechte wie «Löhne sehen» oder «Kasse sehen». Vorlagen von Inhaber:in bis Lernende:r, die der Betrieb kopiert und anpasst («Manager:in mit Löhnen», «Manager:in ohne Löhne»). Niemand vergibt ein Recht, das er selbst nicht hat; Rechte gelten je Betrieb, wer mehrere Betriebe hat, wechselt auf dem Gerät | AP-2, [ADR-0034](adr/0034-rollenprofile-stufen-und-arbeitsplatz.md) |
| W17 | Onestrand | Die Firma und Dachmarke heisst Onestrand, mit der Website onestrand.ch. Onestrand wird eine Suite für Branchen; Randen bleibt die Ausgabe für die Gastronomie, ihr Name ist offen. Rettich bleibt getrennt | [ADR-0020](adr/0020-suite-der-firma.md) |
| W18 | Die Suite im eigenen Repo | Die Suite wird im Repo `BanioX/business-suite` geplant. Randen baut die allgemeinen Teile plattformfähig nach R-1 bis R-12 (Kopie in [`intern/auftraege/suite-bauregeln-2026-11-24.md`](intern/auftraege/suite-bauregeln-2026-11-24.md)); Datenbank `randen`, Präfix `randen:`, Sicherungsformat `randen-backup` und das Cloudflare-Projekt `randen` werden nie umbenannt | [ADR-0035](adr/0035-plattformfaehig-bauen-fuer-die-suite.md), Masterplan Abschnitt 11 |

### Baukasten

Ebenen: Betriebsart, Modul, Funktion, Option, Rollenprofil, Gerätemodus und Ansicht «Erweitert» ([ADR-0022](adr/0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md), [ADR-0034](adr/0034-rollenprofile-stufen-und-arbeitsplatz.md)). Ein Register (`FEATURE_CATALOG`) wird die einzige Quelle für Navigation, Einrichten, die Seite «Betrieb › Funktionen» und die Tests. Beim Einrichten setzt der Umfang («Schlank», «Üblich», «Alles», «Eigene Auswahl») nur Startwerte. Ausschalten blendet weiter nur aus; die Daten bleiben (ADR-0015). Ein Rollenprofil gibt jeder Funktion eine Stufe und schaltet die heiklen Rechte; daraus entsteht der Arbeitsplatz einer Person, und was sie nicht braucht, ist ausgeblendet. Der Gerätemodus («Normal», «Pass», «Stempeluhr») gilt je Gerät und geht vor.

| Modul | Funktionen | Stand |
| --- | --- | --- |
| Kern (`core`) | Heute, Lager, Artikel und Lieferanten, Rezepte, Allergene, Selbstkontrolle, Betriebskalender, Erinnerungen, Daten des Betriebs; nie schaltbar | besteht; geplant: Allergene ziehen aus der Speisekarte in den Kern (AP-1), Varianten der Rezepte (AP-14), Betriebskalender (AP-17), Erinnerungen (AP-8) |
| Küche (`kitchen`) | Produktion, Menüplan, Mahlzeiten zählen, Auslieferung, Wo ist was? | besteht; Auslieferung ist für 1.0 ausgeblendet, `/dispatch` sagt «Kommt in einer späteren Version» (ADR-0037, AP-18) |
| Einkauf (`purchasing`) | Einkauf im Markt, Bestellen bei Lieferanten | besteht |
| Speisekarte und Gäste (`guests`) | Speisekarte, Bilder und Texte für Gäste | Speisekarte besteht; Bilder geplant (AP-11) |
| Küchenmonitor (`guest_orders`) | Küchenmonitor, Lieferung an Gäste | geplant (AP-13; Kopplung im WLAN und Vermittler AP-19) |
| Kasse und Belege (`books`) | Kassenbuch und Tagesabschluss, Belege, Monatspaket | geplant (AP-16) |
| Team und Zeit (`team_time`) | Team, Stempeln, Dienstplan, Abwesenheiten und Saldi, Monatsabschluss und Lohn-Export, Handys der Mitarbeitenden | Team besteht, Rollenprofile und Arbeitsplatz geplant in AP-2; der Rest geplant (AP-3 bis AP-6, Handys in AP-19) |
| Selbstkontrolle (`self_check`) | Checklisten, Übergabe, Schulungsnachweise; die Pflicht selbst bleibt im Kern | geplant (AP-7) |
| Zahlen (`figures`) | Verkäufe, Budget und Zahlen | Budget und Zahlen besteht; Verkäufe geplant (AP-0, AP-10) |
| Standplätze und Bewilligungen (`stands`) | Standplätze, Bewilligungen | geplant (AP-17) |
| Laden und Theke (`shop_counter`) | Vorbestellungen, Verkauf nach Gewicht, Etiketten für Abgepacktes, Zerlegen, Backplan | geplant (AP-18) |

Zusammen 9 Teile im Kern, 11 Module mit dem Kern und 32 schaltbare Funktionen, davon 11 bestehende und 21 neue. Dienste mit Server (Stufe 2) bekommen ein eigenes Modul «Geräte und Netz» und gehören nie zum Kern. Dazu 23 Betriebsarten in 7 Gruppen und «Anderer Betrieb», gewählt in zwei Schritten ([ADR-0031](adr/0031-betriebsarten-saison-und-standplaetze.md)); neu sind Marronistand, Glace und Gelato, Foodtruck, Marktstand, Kiosk, Pop-up und Buvette, Dönerstand, Pizza-Lieferdienst, Bar und Metzgerei.

### Arbeitspakete

In der Reihenfolge, in der sie gebaut werden sollen. Jedes Paket führt Register, Nebenwirkungen, Schulden, Glossar und Demo-Daten nach.

| Schritt | Paket | Modul | Ziel | Stand |
| --- | --- | --- | --- | --- |
| 1 | Teil A: Grundlage | – | Plan, Entscheide und Fakten, bevor Code entsteht | in Arbeit |
| 2 | AP-0 Fundament | Kern, Zahlen | Befunde mit hohem Risiko weg (Allergene beim Import und bei Rezepten ohne Zutaten), Verkäufe als echte Seiten, «Heute» wechselt um Mitternacht, alte Sicherungen bleiben lesbar | offen |
| 3 | AP-1 Funktionen 2.0 | Kern | Register mit Modulen, Optionen, Rollen und Umfang; Rahmen des Gerätemodus; Allergene im Kern | offen |
| 4 | AP-13 Küchenmonitor auf einem Gerät | Küchenmonitor | Ein Bon kommt herein, leuchtet auf und geht mit einem Tipp hinaus, auf einem iPad am Pass, ohne Netz | offen |
| 5 | AP-2, Teil 1: Rollenprofile und Arbeitsplatz | Team und Zeit | Rollenprofile mit Stufen und heiklen Rechten, Vorlagen von Inhaber:in bis Lernende:r, Arbeitsplatz je Rolle mit Vorschau, Wechsel zwischen Betrieben auf dem Gerät ([ADR-0034](adr/0034-rollenprofile-stufen-und-arbeitsplatz.md)) | offen |
| 6 | AP-15 Dokument-Ansicht | Kern | «Drucken» zeigt zuerst das Dokument in der App, von dort Drucken, Sichern und Teilen ([ADR-0026](adr/0026-dokument-ansicht-vor-dem-drucken.md)) | offen |
| 7 | AP-14 Varianten von Gerichten | Kern (Rezepte) | Grösse, Wahl, Extra und «ohne», mit Allergenen, Tierart und Kosten je Variante | offen |
| 8 | AP-16 Kasse und Belege | Kasse und Belege | Kassenbuch mit Tagesabschluss, Belege per Foto, Monatspaket für die Treuhand; keine Buchhaltung ([ADR-0029](adr/0029-kasse-und-belege.md)) | offen |
| 9 | AP-17 Betriebsarten, Saison und Standplätze | Kern, Standplätze und Bewilligungen | 23 Betriebsarten, Selbstkontrolle je Art, Betriebskalender mit Saison, Standplätze und Bewilligungen | offen |
| 10 | AP-2, Teil 2: Daten der Mitarbeitenden | Team und Zeit | PIN als Sichtschutz, nur die nötigen Daten ([ADR-0030](adr/0030-daten-der-mitarbeitenden.md)) | offen |
| 11 | AP-3 Stempeln | Team und Zeit | Zeit-Ledger, Stempeluhr mit zwei Taps, Monatsblatt zum Unterschreiben ([ADR-0023](adr/0023-team-arbeitszeit-und-zeit-ledger.md)) | offen |
| 12 | AP-7 Checklisten, Übergabe und Schulungen | Selbstkontrolle | Öffnen, Schliessen und Mise en place als Listen, Übergabe zwischen Schichten, Schulungsnachweise | offen |
| 13 | AP-12 Pilot-Kit | Kern | Demos für Dönerstand, Pizzakurier, Imbiss, Kaffeebar und Saisonstand; Einrichten in unter 5 Minuten; Anleitung zum Installieren | offen |
| 14 | AP-19 Kopplung, Vermittler und Handys, mit AP-2, Teil 3 (Einladung) | Küchenmonitor, Team und Zeit | Theke und Ofen auf zwei Geräten im WLAN (Versuch); Neu verbinden ohne erneutes Scannen über den Vermittler ([ADR-0033](adr/0033-vermittler-fuer-die-kopplung.md)); Handys der Mitarbeitenden mit Einladung, Lesekopie, Ablauf des Profils und Sperren ([ADR-0034](adr/0034-rollenprofile-stufen-und-arbeitsplatz.md)) | offen; Lieferadressen auf Handys warten auf E-05 und E-33 |
| 15 | AP-5 Abwesenheiten und Saldi | Team und Zeit | Ferien, Krankheit und Feiertage je Kanton im Saldo, ohne Gesundheitsdaten | offen |
| 16 | AP-6 Monatsabschluss und Lohn-Export | Team und Zeit | Stunden, Zuschläge und Abwesenheiten als Datei für die Treuhand; keine Lohnabrechnung | offen |
| 17 | AP-9 Schnell erfassen | Kern, Kasse und Belege | Belege und Lieferscheine auf dem Gerät lesen, QR-Rechnung und Barcode, Mengen-Rad, Import aus CSV ([ADR-0032](adr/0032-erkennung-auf-dem-geraet.md)) | offen |
| 18 | AP-10 Kostenradar | Zahlen | Personal und Ware in einer Zahl, ein gestiegener Einkaufspreis als ruhige Zeile im Cockpit, Tagesabschluss einer Kasse als Datei, Prognose nach Wochentag | offen |
| 19 | AP-4 Dienstplan | Team und Zeit | Die Woche planen, Regeln als Hinweis mit Quelle, Lohnkosten nur mit dem Recht «Löhne sehen» | offen |
| 20 | AP-8 Erinnerungen ohne Server | Kern | Kalenderdatei und Zahl am App-Symbol; Randen schickt keine Mitteilungen ([ADR-0024](adr/0024-erinnerungen-ohne-server.md)) | offen |
| 21 | AP-11 Gäste und Sichtbarkeit | Speisekarte und Gäste | Ein Bild der Karte oder des Tagesmenüs für Gäste, ohne Grafikprogramm und ohne Anbindung | offen |
| 22 | AP-18 Laden und Theke | Laden und Theke | Vorbestellungen, Verkauf nach Gewicht, Etiketten für Abgepacktes, Zerlegen und Backplan für Metzgerei und Bäckerei | offen |

Die Reihenfolge weicht vom Auftrag ab: Küchenmonitor, die Rollenprofile aus AP-2, Dokument-Ansicht, Varianten, Kasse und Belege und Betriebsarten kommen vor den Daten der Mitarbeitenden, weil die ersten Kunden sie täglich brauchen, Alban der Küchenmonitor am wichtigsten ist und jede Rolle ihren eigenen Bildschirm sehen soll (W14). Die Rollenprofile kommen früh, damit jede weitere Operation gleich mit ihrem Recht entsteht.

**Allgemein für die Suite** sind AP-1, AP-2, AP-3 bis AP-8, AP-15, AP-16, AP-19 und der Betriebskalender aus AP-17: Sie entstehen plattformfähig, und nach jedem fertigen Paket steht der Commit, ab dem die Suite ernten kann, im Masterplan (Abschnitt 9.1). Die Suite ändert die Reihenfolge nicht.

**Stufe 2** braucht einen Server und kommt nur mit Albans JA (E-24): AP-20 Konten und Sync, AP-21 Web Push, AP-22 Zugang für Mitarbeitende über Netze (mit echter Fernlöschung), AP-23 Speisekarte im Netz, AP-24 Mehrere Standorte (mit der Übersicht über alle Betriebe einer Firma), AP-25 Assistent (dazu ein JA zur KI). **Stufe 3** (AP-30 bis AP-32) steht nur im Masterplan.

## Danach

- **Lieferschein lesen:** Foto oder PDF des Lieferscheins wird zum Wareneingang, mit der Texterkennung aus Rettich (tesseract.js und pdf.js, selbst gehostet). Der Parser für Grosshandels-Lieferscheine ist neu. Im Ausbau geplant in AP-9.
- **Etiketten** für Eigenproduktion mit Code zum Scannen.
- **Barcode** am Wareneingang und bei der Inventur. Im Ausbau geplant in AP-9.
- **Klimabilanz** der Abschreiber, wie bei Rettich.
- **Mehrere Sprachen** für gemischte Küchenteams. Vorschlag im Ausbau: nach dem ersten Pilot (E-25).

## Offene Entscheide von Alban

| Thema | Stand |
| --- | --- |
| «du» oder «Sie» | Gebaut ist «du» (ADR-0010); ein Wechsel betrifft nur die Textkataloge. Mit Team und Zeit spricht die App auch Mitarbeitende an; Empfehlung im Ausbau (E-26): «du» bleibt, auch dort |
| Server und Sync | Gebaut ist ein Gerät pro Küche ohne Server (ADR-0006). Mehrere Geräte brauchen Konten und Sync: kostet und lässt Daten das Gerät verlassen. Entscheidungsvorlage [ADR-0025](adr/0025-konten-sync-und-push.md) (E-24): (a) ohne Server bleiben, (b) Relais mit Ende-zu-Ende-Verschlüsselung in der Schweiz, (c) Relais im Gratis-Plan ohne Zusage zum Ort der Daten; Empfehlung (a) bis nach dem Pilot und dem Versuch im WLAN (AP-19), dann (b). Der Vermittler für die Kopplung (ADR-0033, Albans JA vom 24.11.2026) ist nicht dieser Server: Er reicht nur den verschlüsselten Handschlag weiter und trägt keine Betriebsdaten |
| Speisekarte im Netz mit QR-Code | Nicht gebaut (ADR-0011): braucht eine öffentliche Adresse. Im Ausbau Stufe 2 (AP-23) |
| MWST im Wareneinsatz | Betriebe ohne MWST-Pflicht oder mit Saldosteuersatz tragen die MWST als Kosten. Soll ihr Wareneinsatz mit MWST rechnen? Braucht vorher eine Quelle in `fakten.md` (ADR-0015). Empfehlung im Ausbau (E-09, vor AP-16): Die Einstellung «MWST» am Betrieb entscheidet; wer effektiv abrechnet, rechnet netto, alle anderen brutto ([ADR-0029](adr/0029-kasse-und-belege.md)) |
| «Menu» oder «Menü» | In der Schweizer Gastronomie ist «Menu» üblich, die App schreibt heute «Menü» (ADR-0015) |
| Begriffe für kleine Betriebe | «Abschreiber», «Wareneinsatz» und «Mindestbestand» erklären oder ersetzen, etwa durch «Weggeworfen», «Warenkosten» und «Nachkaufen ab» (ADR-0015). Bis dahin erklärt die App die Begriffe |
| Wareneinsatz pro Mahlzeit | Was zählt: der ganze Verbrauch des Monats oder nur die Mittag-Linien? Solange offen zeigt die Demo kein Ziel pro Mahlzeit (TD-27). Im Ausbau E-21, vor AP-10 |
| Verkäufe mit Slot | Bekommt ein Verkauf Mittag oder Abend? Ohne Slot zählen die Mahlzeiten einer Linie auch die Abendportionen desselben Gerichts (TD-26) |
| MWST 2.6 % für Mitnehmen | Die Abgrenzung der Belege nach `fakten.md` 3.2 fehlt in ADR-0015 (Zeile 66) und in der App (TD-25). Im Ausbau geplant: Die Abgabe eines Bons («hier», «mitnehmen», «Lieferung») setzt den Satz (AP-13, [ADR-0027](adr/0027-kuechenmonitor-und-bons-auf-einem-geraet.md)) |
| Domain | Die Domain onestrand.ch gibt es (Albans Website, W17); eine Unteradresse davon kostet kein neues Geld. Im Ausbau E-19, vor dem Pilot (AP-12): (a) `randen.<konto>.workers.dev` wird bewusst die endgültige Adresse, (b) eine Unteradresse von onestrand.ch vor dem Pilot; Empfehlung (b), weil ein späterer Wechsel die Daten der Küchen an der alten Adresse zurücklässt. Welche Unteradresse, entscheidet Alban mit der Suite; onestrand.ch mit Cloudflare verbinden ist sein Schritt (E-31) |
| Marke und Name der Firma | Name entschieden: **Onestrand**, Firma und Dachmarke (Alban, 24.11.2026). Die Produkte führen, Onestrand ist ruhiger Absender nur unter «Über …», auf onestrand.ch und in rechtlichen Texten (ADR-0020, Entwurf). Offen: die Marke «Onestrand» prüfen und anmelden (E-30, kostet Geld), der Eintrag im Handelsregister, der Name der Ausgabe für die Gastronomie, die heute Randen heisst (E-27; Alban will ihn anpassen). Die früheren Vorschläge bleiben in [`intern/firmenname.md`](intern/firmenname.md) |
| Adressen der Suite | Heute je Produkt eine eigene Adresse `<app>.<konto>.workers.dev`; Projekt- und Kontonamen bleiben. Vorschlag: die Website der Firma auf onestrand.ch, jede Ausgabe auf einer eigenen Unteradresse, benannt nach Zweck statt nach Marke (ADR-0020, Offene Entscheide 3). Die Adresse von Randen muss vor dem ersten Pilotbetrieb feststehen (ADR-0020) |
| Startseite der Firma sichtbar | Entwurf in `docs/intern/suite/`, ein Vorschlag für die Seite auf onestrand.ch, die zu den Apps führt; nicht ausgeliefert und nicht in `wrangler.jsonc`, bis Alban Randen zeigen will (ADR-0020) |
| Desktop und Stores | Gebaut ist die PWA, aus dem Browser installiert, mit dem Rahmen ab 1024 px. App Store und Google Play kosten Geld, der Microsoft Store laut Microsoft keine Registrierungsgebühr; Beträge mit Quellen in `docs/intern/suite.md` (ADR-0020) |
| Cloudflare-Vorschau | Projekt `randen` eingerichtet (15.11.2026). Seit 17.11.2026 gilt: eine Version überall, `main` und der Arbeits-Branch auf demselben Commit; Production branch auf Cloudflare ist `main` (umgestellt am 17.11.2026) ([`previews.md`](previews.md)) |
| Sicherung: Format und Verschlüsselung | Gebaut nach dem Entwurf ADR-0017: eine JSON-Datei des ganzen Betriebs, auf Wunsch mit Passwort verschlüsselt (PBKDF2 mit 600'000 Runden, AES-GCM mit 256 Bit). Datenformat und Verschlüsselung entscheidet Alban; bis dahin bleibt das ADR ein Entwurf. Empfehlung im Ausbau (E-10, vor AP-16): Format v1 bleibt, neue Tabellen gelten in alten Dateien als leer, ADR-0017 bestätigen |

### Neu aus dem Ausbau (23.11.2026)

Der Ausbau bringt 27 Entscheide (E-01 bis E-27), je mit (a), (b) und Empfehlung im Masterplan [`intern/ausbau.md`](intern/ausbau.md). Was schon in der Tabelle oben steht, trägt dort seine Nummer (E-09, E-10, E-19, E-21, E-24, E-26, E-27). Die übrigen, in der Reihenfolge, in der sie gebraucht werden:

| Nr. | Vor | Frage | Empfehlung | Entwurf |
| --- | --- | --- | --- | --- |
| E-01 | AP-1 | Wörter des Baukastens | «Modul», «Funktion», «Option», «Umfang» (Schlank, Üblich, Alles, Eigene Auswahl) und «einschalten», nicht «Paket» | [ADR-0022](adr/0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) |
| E-02 | AP-1 | Was immer dabei ist | Selbstkontrolle, Allergene, Rezepte, Betriebskalender, Sichern und Löschen gehören zum Kern und lassen sich nie ausschalten: Die Selbstkontrolle ist Pflicht jedes Betriebs, Sichern und Löschen sind ein Recht der Person. Checklisten, Übergabe und Schulungen lassen sich ausschalten, sind aber wie der Kern für jeden Betrieb immer verfügbar | [ADR-0022](adr/0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) |
| E-03 | AP-13 | Beträge auf dem Bon | als Option, Standard aus; an beim Pizza-Lieferdienst (Lieferung mit Fahrerkasse); nie ein Beleg für Gäste, nie eine Zahlung | [ADR-0027](adr/0027-kuechenmonitor-und-bons-auf-einem-geraet.md) |
| E-04 | AP-13 | Wörter des Küchenmonitors | «Küchenmonitor», «Bon», «Gästebestellung», «Pass», «Ausgegeben», «Zurückholen», «Abholnummer» | [ADR-0027](adr/0027-kuechenmonitor-und-bons-auf-einem-geraet.md) |
| E-05 | AP-13 | Daten von Gästen | Adresse und Telefon nur bei Lieferung, gelöscht am Ende des Geschäftstags; bei Vorbestellungen Name und Telefon bis 30 Tage nach der Abholung; keine Kundenkartei. Schafft neue Personendaten | [ADR-0027](adr/0027-kuechenmonitor-und-bons-auf-einem-geraet.md) |
| E-06 | AP-15 | Stil der Dokumente | drei Stile auf hellem Papier: «Übersicht» (A4), «Streifen» (80 mm), «Formular» (zum Unterschreiben und für Behörden); kein Strichcode | [ADR-0026](adr/0026-dokument-ansicht-vor-dem-drucken.md) |
| E-07 | AP-15 | Drucken am Computer | dasselbe PDF wie auf iPhone und iPad statt der Druckansicht des Browsers | [ADR-0026](adr/0026-dokument-ansicht-vor-dem-drucken.md) |
| E-08 | AP-16 | Bild eines Belegs | das Original mit Prüfsumme behalten; Randen sagt nie, das Papier dürfe weg | [ADR-0029](adr/0029-kasse-und-belege.md) |
| E-11 | AP-2 | Wer den Lohn sieht | neu gefasst mit W16: «Löhne sehen» ist ein heikles Recht, das der Betrieb jedem Rollenprofil geben kann; offen ist nur der Standard, Vorschlag Inhaber:in und Geschäftsführung | [ADR-0030](adr/0030-daten-der-mitarbeitenden.md), [ADR-0034](adr/0034-rollenprofile-stufen-und-arbeitsplatz.md) |
| E-12 | AP-2 | Verschlüsselung auf dem Gerät | in Stufe 1 keine; die PIN ist ein Sichtschutz, und die App sagt das; Gerätecode und App-Sperre empfohlen | [ADR-0030](adr/0030-daten-der-mitarbeitenden.md) |
| E-13 | AP-3 | Foto beim Stempeln | nicht bauen | [ADR-0030](adr/0030-daten-der-mitarbeitenden.md) |
| E-14 | AP-3 | Stempeluhr auf einem zweiten Gerät | in Stufe 1 auf dem Gerät des Betriebs, Zusammenführen per Datei; nach dem Versuch im WLAN neu fragen. Davon hängt auch das Stempeln am eigenen Handy ab (Option, ohne Standort). Lässt Daten das Gerät verlassen | [ADR-0023](adr/0023-team-arbeitszeit-und-zeit-ledger.md), [ADR-0028](adr/0028-kopplung-von-geraeten-im-wlan-des-betriebs.md) |
| E-15 | AP-6 | Was «Lohn» heisst | ein Export für die Treuhand (Stunden, Zuschläge, Abwesenheiten, Bruttolohn), keine Lohnabrechnung | [ADR-0023](adr/0023-team-arbeitszeit-und-zeit-ledger.md) |
| E-16 | AP-5 | Abwesenheiten mit Gesundheitsbezug | Arten wie im Auftrag, gespeichert nur Art, Datum und Grad; andere sehen nur «abwesend». Schafft neue Personendaten | [ADR-0030](adr/0030-daten-der-mitarbeitenden.md) |
| E-17 | AP-19, AP-9 | WebAssembly in der CSP (`'wasm-unsafe-eval'`); ändert den Wortlaut einer harten Regel | erlauben, weiter alles nur aus der eigenen Herkunft | [ADR-0032](adr/0032-erkennung-auf-dem-geraet.md) |
| E-18 | AP-9 | Datei-Import ist keine Anbindung (Tagesabschluss einer Kasse, Waagenbericht, Listen) | bestätigen: Die Person bringt die Datei, sie wird auf dem Gerät gelesen | [ADR-0029](adr/0029-kasse-und-belege.md) |
| E-20 | AP-9 | Spracheingabe | nur auf dem Gerät nach einer Messung; die Spracherkennung von Safari nicht, weil sie das Audio vom Gerät schickt | [ADR-0032](adr/0032-erkennung-auf-dem-geraet.md) |
| E-22 | nach dem Pilot | Lizenz | bleibt proprietär (`LICENSE`), bis Alban nach dem Pilot entscheidet | – |
| E-23 | jederzeit | Ort von `docs/intern/` | bleibt im Repo und ist öffentlich lesbar (Alban, 23.11.2026); Umzug nach `rettich-intern` auf Albans Wort | – |
| E-25 | nach dem Pilot | Mehrere Sprachen | nach dem ersten Pilot, in den Sprachen der Pilotbetriebe; bis dahin kurze, einfache Texte | – |

### Neu aus dem Ausbau (24.11.2026)

Zu W14 bis W18 kommen sieben Entscheide dazu (E-28 bis E-34), zwei davon schon gefallen. Was die Suite selbst festlegt (ihre Ausgaben, deren Adressen und Namen), bestätigt Alban in der Sitzung der Suite; Randen übernimmt das Ergebnis über E-19, E-27 und E-31.

| Nr. | Vor | Frage | Stand oder Empfehlung | Entwurf |
| --- | --- | --- | --- | --- |
| E-28 | AP-19, Teil 2 | Vermittler für den Handschlag der Kopplung | **JA** (Alban, 24.11.2026): eng begrenzt, im Gratis-Plan, nur der verschlüsselte Handschlag, nach der Zustellung, spätestens nach 60 Sekunden gelöscht; vor einem bezahlten Plan fragt Claude | [ADR-0033](adr/0033-vermittler-fuer-die-kopplung.md) |
| E-29 | AP-2, AP-19, Teil 3 | Daten des Betriebs auf privaten Handys der Mitarbeitenden | **entschieden von Claude** auf Albans Wort «Du entscheidest nach Sinn»: gefiltert an der Quelle nach den Rechten der Person, nur über die Kopplung im WLAN des Betriebs, Hinweis beim Einladen, Ablauf des Profils und Sperren; keine Fernlöschung in Stufe 1. Lässt Daten das Gerät verlassen | [ADR-0034](adr/0034-rollenprofile-stufen-und-arbeitsplatz.md) |
| E-30 | vor dem ersten öffentlichen Auftritt der Suite | Marke «Onestrand» prüfen und anmelden | erst nach ähnlichen Marken suchen, dann anmelden; kostet Geld, Albans Entscheid | [ADR-0020](adr/0020-suite-der-firma.md) |
| E-31 | vor dem ersten Pilot, mit E-19 | onestrand.ch mit Cloudflare verbinden | Alban stellt die Domain im Gratis-Plan zu Cloudflare, vorher E-Mail und Website übernehmen; Claude bereitet vor und begleitet | [ADR-0020](adr/0020-suite-der-firma.md) |
| E-32 | AP-19, Teil 3 | Welche Befehle ein Handy an das Hauptgerät schicken darf | in Stufe 1 nur Befehle des Küchenmonitors; nach dem Versuch der Kopplung je Funktion, was die Rolle bedient. Lässt Daten das Gerät verlassen | [ADR-0034](adr/0034-rollenprofile-stufen-und-arbeitsplatz.md) |
| E-33 | AP-19, Teil 3 | Adressen von Gästen auf dem Handy der Fahrer:innen | nur die eigene Tour, gelöscht am Ende des Geschäftstags; erst nach E-05. Schafft neue Personendaten | [ADR-0034](adr/0034-rollenprofile-stufen-und-arbeitsplatz.md) |
| E-34 | nach einem stabilen Pilot | Umzug des Codes von Randen ins Repo der Suite | nach einem stabilen Pilot, mit Probelauf unter einer Vorschau-Adresse; die Adresse von Randen ändert sich in keinem Fall | [ADR-0035](adr/0035-plattformfaehig-bauen-fuer-die-suite.md) |
