# Randen 1.0 «Onestrand Kitchen»: Umfang, Bestand und Plan

Stand 14.12.2026. Auftrag von Alban vom 14.12.2026: Randen wird zu **Onestrand Kitchen** und erreicht Version 1.0, auf Deutsch und Englisch, dokumentiert mit Anleitung, Wiki und Trailer, danach Open Source unter AGPL-3.0-only. Umfang entschieden in [ADR-0037](adr/0037-umfang-von-1-0.md). Dieses Dokument führt den Stand jeder Phase bis zum Release.

## 1. Was 1.0 ist

**1.0 = was heute gebaut ist,** fehlerfrei, fertig gestaltet in den Farben von ONESTRAND, auf Deutsch und Englisch, mit Anleitung, Wiki und Trailer. Dazu ein schlanker Verkauf, damit die gebauten Zahlen für einen echten Betrieb nicht leer bleiben.

| In 1.0 | Inhalt |
| --- | --- |
| Kern | Heute (Cockpit), Lager mit Chargen, Ablauf und FEFO, Artikel und Lieferanten, Rezepte mit Kalkulation, Allergenen und Preisänderung, Selbstkontrolle (Temperaturen, Reinigungsplan, Bericht) |
| Funktionen | Speisekarte mit Gästeansicht und HTML-Export, Bestellen bei Lieferanten, Einkauf im Markt, Produktion mit Etikett, Menüplan, Mahlzeiten, Zahlen mit Budget, Break-even und Monatsbericht, Wo ist was?, Team |
| Neu für 1.0 | **Verkäufe von Hand** je Tag und Gericht, Seiten «Margen» und «Menu-Engineering» (ADR-0037) |
| Betrieb | Einrichten mit Betriebsart, Ware und Team; Funktionen und Ansicht; Sicherung mit Passwort, Wiederherstellen, Alles löschen; Demo-Betrieb |
| Drucken und Teilen | Elf Druckseiten mit PDF, Teilen-Blatt auf iPhone und iPad (ADR-0019) |
| Geräte | iPhone, iPad hoch und quer, Web und Desktop als PWA, hell und dunkel, offline |

| Nicht in 1.0 | Wohin |
| --- | --- |
| Auslieferung (`dispatch`) | ausgeblendet (ADR-0037), Ausbau AP-18 → 1.x |
| Ausbau AP-1 bis AP-19: Register 2.0, Rollenprofile, Küchenmonitor, Dokument-Ansicht, Varianten, Kasse und Belege, Betriebsarten 2.0, Stempeln, Dienstplan, Abwesenheiten, Checklisten, Schnell erfassen, Kostenradar, Erinnerungen, Gäste und Sichtbarkeit, Laden und Theke, Kopplung, Vermittler, Handys | 1.x und 2.0, Reihenfolge im Masterplan ([`intern/ausbau.md`](intern/ausbau.md)) |
| Stufe 2 (Server, Konten, Sync, Push) | nur mit Albans JA (E-24) |
| Slot für Verkäufe (TD-26), Wareneinsatz pro Mahlzeit (TD-27, E-21) | bekannte Grenzen von 1.0; die App zeigt dazu kein Ziel, statt eine falsche Zahl |

Aus AP-0 gehören nur die Fehler in 1.0: Befunde mit hohem Risiko, «Heute» um Mitternacht (F-27), alte und neuere Sicherungen (F-33).

## 2. Bestand am 14.12.2026

**Prüfung:** `pnpm check` auf `a3faf41`: Lizenzen, Format, Lint, Typecheck und Kontrast (118 Paare) grün; Tests, Build und E2E siehe Bericht der Phase 0 unten.

### 2.1 Offene Fehler ([`fehler.md`](fehler.md))

| Risiko | Befunde | Reihenfolge |
| --- | --- | --- |
| hoch, bestätigt | F-06 Import legt Artikel allergenfrei an · F-07 Markt nur über die Demo · F-16 Wochenbedarf mit abgelaufener Ware · F-25 Demo löscht eigene Aufzeichnungen · F-33 ältere App verliert Felder einer neueren Sicherung | zuerst, je mit Test, der vorher rot war |
| hoch, Gegenprüfung offen | U-01 Formular «Betrieb» setzt das Einrichten zurück | gegenprüfen, dann beheben |
| mittel | F-01 bis F-05 (Lager), F-08 bis F-13 (Stammdaten, Rezepte), F-17 bis F-24 (Produktion, Einkauf), F-26, F-27, F-30 | nach Bereich gebündelt |
| tief | F-14, F-15, F-28, F-29, F-31, F-32 | mit dem Bereich |
| Gegenprüfung offen | U-02 bis U-09 | gegenprüfen; was sich bestätigt, beheben |
| auf dem Gerät | G-01 bis G-03 behoben, auf einem echten iPhone zu bestätigen | Alban, mit TD-40 |

### 2.2 Schulden mit Risiko ([`schulden.md`](schulden.md))

| Kennung | Schuld | Für 1.0 |
| --- | --- | --- |
| TD-51 (hoch) | Rezept ohne Zutaten meldet «vegan» und keine Allergene | beheben (Allergene) |
| TD-27 (hoch) | Wareneinsatz pro Mahlzeit nicht festgelegt | Grenze von 1.0, wartet auf E-21 |
| TD-04 (mittel) | Ein Katalog pro Bereich, nur de-CH; Bezeichnungen der Domäne deutsch im Kern | abbauen in Phase 3 |
| TD-23, TD-44, TD-29 (mittel) | Wege des Einkaufs, Verkauf und Auslieferung | mit ADR-0037 und Phase 1 |
| TD-11, TD-40, TD-60 (mittel) | Kein Safari, kein echtes Gerät im Container | Abnahme auf iPhone und iPad durch Alban; was offen bleibt, bleibt Schuld |
| TD-30 (mittel) | Schlüsselableitung der Sicherung blockiert den Tab | in einen Web Worker (Sicherheit, Phase 1) |
| TD-45, TD-46, TD-55 (mittel) | Grenzwerte fest, Diagramm ohne negative Werte, Kürzel aus heutigen Namen | TD-46 und TD-55 in Phase 1 (Selbstkontrolle muss stimmen); TD-45 bleibt |
| TD-01, TD-02, TD-06 (mittel) | ganze Tabellen lesen, Live-Abfragen, kein Sync | bleiben, kein Risiko für 1.0 |

### 2.3 Lücken

| Bereich | Lücke | Phase |
| --- | --- | --- |
| Barrierefreiheit | axe läuft im E2E; Design-Stufe 2 auf den Seiten fehlt (Ziele 44 px, Felder 16 px, Fokus) | 1 |
| Offline | PDF offline aus dem Vorab-Cache nur in Chromium geprüft (TD-40) | 1, Gerät durch Alban |
| Leistung | Kein Budget für das Paket im Build | 1 (Budget wie Rettich) |
| Sicherheit | Sicherung: neuere Version (F-33, U-05), PBKDF2 im Tab (TD-30); CSP, Service Worker und Import gegenlesen | 1 |
| App und Desktop | Fenstertitel je Seite, Hinweis auf neue Version, Anleitung zum Installieren, Erinnerung an die erste Sicherung, Rückweg in der Gästeansicht, breiterer Inhalt, Tastenkürzel | 1 |
| Sprache | nur Deutsch | 3 |
| Doku | kein README auf Englisch, keine Anleitung, kein Wiki, kein Trailer | 4 |

## 3. Wo der Name steht

**Sichtbar, wird «Onestrand Kitchen»** (Phase 2, aus einem Modul `brand`):

| Fläche | Ort |
| --- | --- |
| Name der App, Titel, Manifest, Home-Bildschirm | `app/messages.ts` (`appName`), `index.html` (`<title>`, `apple-mobile-web-app-title`), `vite.config.ts` (`name`, `short_name`) |
| Texte, die «Randen» als Subjekt nennen | rund 50 Stellen in den Katalogen: `settings` (Über, Einrichten, Sicherung, Löschen), `cockpit`, `recipes`, `articles`, `menu` («Zurück zu Randen»), `production`, `numbers`, `purchasing`, `areas`, `demo`, `app`, `ui/messages.files.ts` |
| App-Symbol | `public/icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` aus `scripts/brand-icons.ts` |
| PDFs | Eigenschaft `creator` in `ui/pdf/create.ts`, Farben in `ui/pdf/kit.ts` |
| Speisekarte für Gäste | Gästeansicht (`features/menu/GuestPage.tsx`), Export als HTML (`core/modules/menu/html.ts`, Farben) |
| Dateinamen | Sicherung `randen-sicherung-<Tag>.json` (Name der Datei, nicht ihr Format), Exporte und PDFs nach `ui/share-file.ts` |
| Vorschaubilder, Styleguide | `scripts/preview.ts`, `features/styleguide` |
| Doku | `README.md`, `CLAUDE.md`, `AGENTS.md`, `docs/plan.md`, `docs/design.md`, `docs/prd.md`, Glossar |

**Technisch, bleibt `randen`** (ADR-0020, Punkt 4; ADR-0035, Punkt 2), gesichert durch `apps/web/src/technical-names.test.ts`:

| Name | Ort |
| --- | --- |
| Datenbank `randen` | `data/db.ts` (`RandenDb`) |
| Speicher-Schlüssel `randen:last-backup`, `randen:extras`, `randen:reloaded-for-update` | `settings/last-backup.ts`, `app/view.ts`, `app/new-version.ts` |
| Sicherungsformat `randen-backup` mit `app: 'Randen'`, Verschlüsselung `randen-encrypted` | `core/modules/settings/contract.ts`, `settings/backup-crypto.ts` |
| Cloudflare-Projekt `randen`, Pakete `randen`, `@randen/core`, `@randen/web` | `wrangler.jsonc`, `package.json` |
| Adresse `randen.onestrand.ch` (Production) | `wrangler.jsonc`; nur Alban ändert sie (E-19), siehe Abschnitt 6 |
| Das Gemüse in der Demo («Randen, roh», «Randen-Carpaccio») | `core/modules/demo/catalogue.ts`; Lebensmittel, kein Name der App |

## 4. Reihenfolge der Phasen

Der Auftrag will die Design-Stufe 2 der Seiten direkt in den neuen Farben. Darum laufen Phase 1 und 2 verschränkt: erst die Fehler, dann Marke und Tokens, Halt für Albans Freigabe, dann die Seiten.

| Schritt | Phase | Inhalt | Einheiten | Halt |
| --- | --- | --- | --- | --- |
| 1 | 0 | dieses Dokument, ADR-0037, Wächter-Test der technischen Namen | 1 | **Bericht an Alban** |
| 2 | 1a | Befunde mit hohem Risiko, je mit rotem Test: F-06, F-07, F-16 mit F-17, F-25, F-33 mit U-05 und Migrationstest, U-01, TD-51 | 7 | – |
| 3 | 1a | Gegenprüfung U-02 bis U-09; mittlere und tiefe Befunde nach Bereich (Lager, Stammdaten, Rezepte, Produktion, Einkauf, Cockpit und Demo, Rahmen mit F-27) | 7 | – |
| 4 | 1a | Verkäufe schlank: Kern, Seite «Verkäufe», «Margen» und «Menu-Engineering»; Auslieferung ausblenden (ADR-0037) | 4 | – |
| 5 | 1a | Sicherheit (TD-30, CSP, Service Worker, Import) und Budget für das Paket | 2 | – |
| 6 | 2 | ADR «Onestrand Kitchen», Modul `brand`, Name an einer Stelle | 1 | – |
| 7 | 2 | Tokens nach ONESTRAND (Schwarz, Silber, Blau `#0a6cff`, `#5aa2ff`, `#0647b8`; Zinnober und Bernstein nur als Status), `pnpm contrast` neu, `design.md` | 2 | – |
| 8 | 2 | App-Zeichen per Skript aus `strand-core.js` von `BanioX/onestrand`, nur auf Schwarz, alle Grössen; PDF-Kit und HTML-Export in den neuen Farben | 2 | **Previews an Alban** |
| 9 | 1b | Design-Stufe 2 auf den Seiten in fünf Paketen; App und Desktop aus der Prüfung vom 16.11.2026 | 9 | – |
| 10 | 3 | Sprache nach Gerät und Schalter; Katalog EN je Bereich (16 Kataloge, rund 3900 Zeilen); Bezeichnungen der Domäne aus dem Kern (TD-04); Gästeansicht und Speisekarte je Betrieb in DE oder EN; PDFs, Etiketten, Export, Demo; Glossar DE/EN; E2E in beiden Sprachen | 22 | – |
| 11 | 4 | README DE/EN, Anleitung und Manual mit `pnpm manual:shots`, Wiki mit `pnpm wiki` und Prüfung in der CI, Trailer mit `pnpm trailer` | 7 | – |
| 12 | 5 | Release 1.0.0 | 1 | Link an Alban |
| 13 | 6 | AGPL-3.0-only, NOTICE, ADR, Vorlagen für Mitmachen; vorher `docs/intern/` mit Alban klären | 3 | Meldung an Alban vor dem Wechsel |

Zusammen rund **68 Einheiten** (je ein Thema, unter 400 Zeilen, `pnpm check` grün, Push auf Arbeits-Branch und `main`). Das ist Arbeit für mehrere Sitzungen; jede Sitzung führt den Stand unten nach.

**Neu bauen statt flicken** (Alban, 14.12.2026; CLAUDE.md, Arbeitsweise 11): Wo ein Neubau effizienter ist als das Ersetzen, wird neu gebaut. Für 1.0 heisst das vor allem: Tokens und Farben als neuer Satz statt Umfärben der Rotwein-Skala, das App-Zeichen aus einem neuen Skript, die Seiten der Design-Stufe 2 neu auf dem Kit statt Klasse für Klasse umgestellt, die Sprache als neues Gerüst mit Katalogen je Sprache. Die Daten bleiben in jedem Fall lesbar.

## 5. Stand der Phasen

| Phase | Stand |
| --- | --- |
| 0 Umfang | erledigt (14.12.2026) |
| 1 Stabil auf 1.0-RC | 1a und 1b erledigt (14.12.2026): alle Befunde mit hohem Risiko behoben (F-06, F-07, F-16, F-17, F-25, F-33, U-01 bis U-05, TD-51); Lager, Einkauf, Rezepte, Produktion, Cockpit und Rahmen behoben; Auslieferung ausgeblendet, Verkauf gebaut (F-30), Margen auf dem iPhone als Liste; Sicherheit und Budget des Pakets erledigt (ADR-0038: HSTS, Grenze für Sicherungsdateien, `pnpm bundle:check`, TD-30 widerlegt); F-09 und U-06 bis U-09 behoben, keine bestätigten Fehler offen; TD-46 erledigt (Temperaturdiagramm neu); TD-55 erledigt (Kürzel je Eintrag, Revision 4); Design-Stufe 2 auf allen Seiten erledigt (14.12.2026, fünf Pakete: Rahmen und Einstellungen, Lager und Einkauf, Rezepte und Produktion, Zahlen und Speisekarte, Selbstkontrolle und Team; eine Aktion an einem Ort, Tabellen als Liste auf dem iPhone, Spalten nach der Breite des Inhalts, Löschen in Rot; neue Schulden TD-75 bis TD-78); App und Desktop erledigt (14.12.2026): Fenstertitel je Seite, breiterer Inhalt ab 1536 px, Tastenkürzel mit Liste unter «Einstellungen», Hinweis auf eine neue Version (ADR-0041), Anleitung zum Installieren unter «Über», Erinnerung an die erste Sicherung auf «Heute», Rückweg oben in der Gästeansicht, Druck in A4 hochkant und quer für Menüplan und Allergenliste; neue Schulden TD-79 bis TD-81 |
| 2 Onestrand Kitchen | in Arbeit (ab 14.12.2026): ADR-0039; Name «Onestrand Kitchen» aus dem Modul `brand` (Wächter-Test gegen «Randen» in ausgelieferten Texten), App-Zeichen aus `strand-core.js`, PDFs und HTML-Export in den Farben von ONESTRAND; Tokens der App neu (Blau `accent` zum Antippen, Schwarz `night`, Silber; «heute zu tun» Schiefer; `pnpm contrast` 122 Paare). Vorschaubilder an Alban; **Freigabe von Alban am 14.12.2026** («Weiter»). Danach auf Wunsch von Alban (14.12.2026) zurück zur Rotwein-Palette von Randen, Logo in Kork und Rotwein auf Traube (ADR-0039, Nachtrag). Offen bei Alban, bis dahin gilt der Vorschlag: Kurzname «Kitchen», «Erfassen» als eigene Aktion im Rahmen, Datum ohne Jahr nach der Regel von U-08 |
| 3 Deutsch und Englisch | nicht begonnen |
| 4 Doku | nicht begonnen |
| 5 Release 1.0.0 | nicht begonnen |
| 6 Open Source | Lizenz vorgezogen (14.12.2026, Auftrag von Alban «auf GPL 3, selbe wie Rettich»): `AGPL-3.0-only`, `NOTICE`, ADR-0040, `docs/intern/` von der Lizenz ausgenommen. Offen: Vorlagen für Mitmachen, Ort von `docs/intern/` (E-23) |

## 6. Entscheide von Alban

| # | Frage | Wann | Vorschlag |
| --- | --- | --- | --- |
| 1 | Adresse (E-19): Production läuft auf `randen.onestrand.ch` | später | **Alban, 14.12.2026:** «Webadresse wird später aktualisiert (aktuell out of scope)». Nicht Teil von 1.0; die Adresse bleibt, bis Alban sie ändert |
| 2 | Wareneinsatz pro Mahlzeit (E-21, TD-27) | jederzeit | bleibt in 1.0 ohne Ziel |
| 3 | `docs/intern/` vor dem Wechsel der Lizenz aus dem Baum nehmen und nach `rettich-intern` verschieben (die Geschichte bleibt) | vor Phase 6 | ja |
| 4 | Marke ONESTRAND prüfen und anmelden (E-30) | vor dem öffentlichen Auftritt | kostet Geld |
| 5 | Repo umbenennen, etwa `onestrand-kitchen` (GitHub leitet um) | nach 1.0 | – |
