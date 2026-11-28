# ADR-0035: Plattformfähig bauen für die Suite Onestrand

- **Status:** Entwurf, zur Bestätigung durch Alban (24.11.2026)
- **Datum:** 2026-11-24
- **Entscheid von:** Alban für die Richtung (24.11.2026, W17: «Onestrand ist die Dachmarke / Firmenname. Quasi als Business Suite»; W18: Er hat die Nachricht der Suite aus `docs/randen.md`, Abschnitt 4, an die Randen-Sitzung weitergegeben). Claude schreibt, wie Randen die Bauregeln anwendet. Die Wünsche stehen wörtlich in [`../intern/auftraege/wuensche-2026-11.md`](../intern/auftraege/wuensche-2026-11.md), die Bauregeln als Kopie in [`../intern/auftraege/suite-bauregeln-2026-11-24.md`](../intern/auftraege/suite-bauregeln-2026-11-24.md) (Quelle: `BanioX/business-suite`, `docs/randen.md`, Commit `0b0aa28`), die Kürzel W, E, AP, K und R im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md), Abschnitt 11.
- **Ersetzt:** die Idee aus W17, die Plattform innerhalb des Randen-Repos in Pakete aufzuteilen (K-58)
- **Ergänzt:** [ADR-0020](0020-suite-der-firma.md) (Punkt 9, gemeinsamer Code), [ADR-0003](0003-three-layers-local-first.md) (ein Ordner `platform/` in jeder Schicht), [ADR-0005](0005-contract-first-modules.md) (Plattform-Bausteine besitzen ihren Teil der Schnittstelle wie Module)
- **Betrifft:** [ADR-0007](0007-stock-ledger.md) (Wareneingang über einen Port), [ADR-0012](0012-facts-with-sources.md) (Regelwerke als Daten), [ADR-0017](0017-sicherung-format-und-verschluesselung.md) (Format `randen-backup` bleibt), [ADR-0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md), [ADR-0023](0023-team-arbeitszeit-und-zeit-ledger.md), [ADR-0024](0024-erinnerungen-ohne-server.md), [ADR-0026](0026-dokument-ansicht-vor-dem-drucken.md), [ADR-0028](0028-kopplung-von-geraeten-im-wlan-des-betriebs.md), [ADR-0029](0029-kasse-und-belege.md), [ADR-0030](0030-daten-der-mitarbeitenden.md), [ADR-0031](0031-betriebsarten-saison-und-standplaetze.md), [ADR-0033](0033-vermittler-fuer-die-kopplung.md), [ADR-0034](0034-rollenprofile-stufen-und-arbeitsplatz.md)
- **Ändert beim Bau:** `eslint.config.js` (Importgrenze, drei Schichten auch für `apps/web/src/platform/`), `apps/web/src/app/messages.test.ts` (liest auch die Texte der Plattform), neue Tests für Importgrenze und Plattform-Texte, CLAUDE.md (Zeile in der Definition of Done, Punkt 10), `AGENTS.md` (Karte des Codes), [`../glossar.md`](../glossar.md); mit R1 zusätzlich `pnpm-workspace.yaml` und [`../rettich.md`](../rettich.md)
- **Löst:** W18; K-58, K-59, K-61
- **Gebaut in:** noch nicht. Den Ordner `platform/`, die Importgrenze und die zwei Tests legt AP-1 an; jedes allgemeine Paket danach baut seinen Baustein darin.

## Kontext

Am 24.11.2026 hat Alban zwei Dinge gesagt. Die Firma und Dachmarke heisst **Onestrand**, mit der Website onestrand.ch, und Onestrand wird eine Suite für Branchen; Randen bleibt die Ausgabe für die Gastronomie, ihr Name kann noch ändern (W17). Danach hat er die Nachricht der Sitzung weitergegeben, die die Suite im eigenen Repo `BanioX/business-suite` plant (W18): Randen soll die allgemeinen Teile seines Masterplans **plattformfähig** bauen, nach den Bauregeln R-1 bis R-12, und dafür nicht aufgehalten werden.

Die Suite hat sich dazu eine Karte des Randen-Codes gemacht (Stand Randen-Commit `a8d8e63`). Am 24.11.2026 auf dem Stand von Commit `5d016f1` nachgeprüft:

- **Die Pfade, die die Regeln nennen, gibt es:** `packages/core/src/{ids,money,currency,dates,format}.ts` (die fünf aus Rettich kopierten Kerndateien), `packages/core/src/model/primitives.ts`, `packages/core/src/contract/` mit `operation.ts`, `events.ts` und `index.ts` (dort die feste Summe `CONTRACT_V1`), `packages/core/src/application/command.ts`, `packages/core/src/ports/` mit `storage.ts` und `memory-storage.ts` und `packages/core/src/application/stock-ledger.ts`.
- **Einen Ordner `platform/` gibt es noch nicht,** weder in `packages/core/src/` noch in `apps/web/src/` noch in `packages/core/test/`, und auch keinen Ordner `vendor/`. Die Datei `domain/feature-catalog.ts` aus ADR-0022 fehlt ebenfalls; die Funktionen stehen heute in `domain/business-profiles.ts` (`MODULE_IDS`, `STARTER_MODULES`, `MODULE_REQUIRES`).
- **Herkunftsnamen:** Datenbank `randen` (`apps/web/src/data/db.ts`), drei Speicherschlüssel mit Präfix `randen:` (`extras`, `last-backup`, `reloaded-for-update`), Sicherungsformat `randen-backup` (`packages/core/src/modules/settings/contract.ts`), Cloudflare-Projekt `randen` (`wrangler.jsonc`).
- **Grenzen heute:** ESLint hält `packages/core` frei von Globals des Browsers und von Node und verbietet `dexie` in `features/` und `ui/`. Eine Grenze zwischen Code-Modulen gibt es nicht. Der Sprachtest (`apps/web/src/app/messages.test.ts`) liest nur `features/*/messages.ts` und `ui/messages*.ts`. Die Testhilfen in `packages/core/src/testing/` importieren Artikel, Rezepte und Lager.

W17 hatte noch die Idee, die Plattform im Randen-Repo in Pakete aufzuteilen. Mit W18 liegt die Plattform im Repo der Suite; Randen teilt sein Repo nicht auf (K-58).

## Entscheid

### 1. Randen übernimmt die Bauregeln R-1 bis R-12

Für jeden allgemeinen Teil, den Randen baut, gelten die Bauregeln der Suite, wie sie in der Kopie vom 24.11.2026 stehen. Massgebend bleibt `docs/randen.md` im Repo der Suite. Ändert die Suite eine Regel, kommt das als Bitte über Alban; die Randen-Sitzung legt dann eine neue Kopie mit Datum ab und führt dieses ADR nach. Die harten Regeln aus CLAUDE.md gelten in `platform/` unverändert: Geld als Ganzzahl, Bestand nur über das Lager-Ledger, Berechnetes nie gespeichert, `packages/core` rein, Contract-first, nichts verlässt das Gerät ausser auf den Wegen aus ADR-0028, ADR-0033 und ADR-0034, Texte in de-CH mit «du» und «ss».

### 2. Vier Grundsätze

1. **Randen geht vor.** Keine Regel hält AP-0, AP-13 oder den ersten Pilot auf. Hält eine Regel ein solches Paket auf, baut es wie geplant, und die Abweichung steht als Schuld in [`../schulden.md`](../schulden.md) und im Bericht an Alban.
2. **Die Suite schreibt nie in Randen,** und die Randen-Sitzung schreibt nie in die Suite. Bitten gehen in beide Richtungen über Alban.
3. **Eine Quelle je Stück.** Bis zur Ernte ist Randen die Quelle eines allgemeinen Teils, danach die Suite. Nie zwei Fassungen, die beide geändert werden.
4. **Herkunft ist heilig.** Datenbank `randen`, Präfix `randen:`, Sicherungsformat `randen-backup`, Cloudflare-Projekt `randen` und die Adresse werden nie umbenannt, auch nicht, wenn die Ausgabe einen anderen Namen bekommt (E-27, K-61).

### 3. Die allgemeinen Teile und ihre Pakete

| Paket | Baustein | Allgemein, in `platform/` | Bleibt in Randen | Regeln |
| --- | --- | --- | --- | --- |
| AP-1 | `features` | Mechanik des Registers: Funktion, Abhängigkeiten, Umfang, Optionen, `stage`, `availability`, Gerätemodus | Einträge in `domain/feature-catalog.ts`, Betriebsarten, Texte | R-1, R-2, R-3, R-5, R-7, R-12 |
| AP-2 | `access`, `team` | Stufen, heikle Rechte, Rollenprofile, Weitergabe, Regel des Arbeitsplatzes, Filter beim Senden, Schlüssel des Betriebs, Einladung, Personen (ADR-0034, Punkt 13) | Vorlagen der Gastronomie, Einträge der Leiste, Seiten | R-1, R-2, R-4, R-5, R-7, R-12 |
| AP-3 | `time` | Zeit-Ledger, Stempeluhr, Plausibilität, Monatsblatt, neutraler Verweis je Buchung | L-GAV, GAV Bäckerei und Fleisch | R-1, R-2, R-5, R-7, R-8, R-9, R-12 |
| AP-4 | `team` oder `time` | Plan, Schichtvorlagen, Prüfung gegen das Arbeitsgesetz | Posten der Küche, geteilter Dienst | R-1, R-2, R-5, R-9, R-12 |
| AP-5 | `absences` | Abwesenheiten, Saldi, Feiertage je Kanton | Saldi nach L-GAV | R-1, R-2, R-5, R-7, R-8, R-9, R-12 |
| AP-6 | `payroll` | Monatsabschluss, Lohn-Export | Zuschläge nach L-GAV, Trinkgeld-Topf | R-1, R-2, R-5, R-8, R-9, R-12 |
| AP-7 | `checks` | Checklisten, Übergabe, Schulungsnachweise | Vorlagen der Küche, Messarten und Grenzwerte der Selbstkontrolle | R-1, R-2, R-5, R-12 |
| AP-8 | `reminders`, `calendar` | Kalenderdatei, Zahl am App-Symbol | Termine der Küche | R-1, R-2, R-5, R-12 |
| AP-15 | `documents` | Dokument-Ansicht, drei Stile, PDF-Kit mit Thema als Parameter | Thema Rotwein, Traube, Kork; Inhalte der Berichte | R-1, R-2, R-5, R-11, R-12 |
| AP-16 | `books` | Kassenbuch, Tagesabschluss, Tagesumsatz, Belege als Blob, Monatspaket, MWST-Sätze, Ports Umsatzquelle und Wareneingang | Fahrerkasse, Plattform als Zahlart, Pauschale für Imbisse, Umsetzung des Ports mit dem Lager-Ledger | R-1, R-2, R-5, R-6, R-7, R-8, R-9, R-12 |
| AP-17 | `calendar` | Betriebskalender, Saison, Ende des Geschäftstags | Betriebsarten, Standplätze, Bewilligungen | R-1, R-2, R-5, R-9, R-12 |
| AP-19 | `pairing` | Protokoll, Schlüssel und Kennung der Kopplung, Profil mit Ablauf, Sperren, Port für den Transport; der Vermittler als eigenes Code-Projekt | Bon-Befehle, Liste der erlaubten Befehle | R-1, R-2, R-4, R-5, R-7, R-10, R-12 |
| AP-26 | – | Wechsel zwischen Betrieben auf einem Gerät | – | R-5, R-7, R-12 |

Den **Ledger-Helfer** (R-8) legt das erste Paket an, das ihn braucht, in `platform/ledger/`. Nur Gastronomie und ohne Ernte sind AP-0, AP-9 bis AP-14 und AP-18; sie nutzen die Plattform, wo es sie nicht aufhält. Das Lager-Ledger (`application/stock-ledger.ts`) bleibt in Randen.

### 4. Ordner und Importgrenze (R-1, R-2)

- **Kern:** `packages/core/src/platform/<baustein>/` mit `model.ts`, `contract.ts`, `use-cases.ts`, `rules.ts`; Tests in `packages/core/test/platform/<baustein>/`. Der Ordner liegt in `packages/core` und ist damit rein (ADR-0003, Reinheits-Check in `pnpm typecheck`).
- **App:** `apps/web/src/platform/<baustein>/` mit Seiten und `messages.ts`. Die Regel der drei Schichten aus `eslint.config.js` gilt dort wie in `features/`: kein `dexie`, Daten nur über `useQuery` und `useCommand`.
- **Erlaubt** sind in `packages/core/src/platform/` nur Importe aus `ids`, `money`, `currency`, `dates`, `format`, `model/primitives`, `contract/operation`, `contract/events`, `application/command`, `ports` und anderen `platform/`-Ordnern. **Verboten** ist alles andere, namentlich `domain/*`, `modules/*`, `model/*` ausser `primitives`, `application/stock-ledger` und `testing`. In der App importiert `platform/` nur `ui/`, die Hooks aus `app/`, andere `platform/`-Ordner und die Plattform des Kerns, nie `features/*` und nie `data/`. Aus `model/primitives` nimmt die Plattform nur Neutrales; Einheiten der Küche und Temperatur bleiben dort für Randen.
- **Die Gegenrichtung ist frei:** `domain/`, `modules/` und `features/` importieren aus `platform/`. Die Bausteine gehen in die Summe der Schnittstelle ein wie jedes Modul und besitzen ihren Teil (ADR-0005).
- **Durchgesetzt** zweimal: mit `no-restricted-imports` in `eslint.config.js` und mit einem Test, der jede Datei in den Plattform-Ordnern liest und jeden Import gegen die Liste prüft. So hebt kein Kommentar, der ESLint abschaltet, die Grenze auf.

### 5. Neutrale Namen, Texte, Speicher und Farben (R-5, R-7, R-11)

- **Wörter:** Betrieb, Person, Team, Rolle, Arbeitsplatz, Gerät. Nie Küche, Koch, Gast, Gericht, Pass, HACCP, Bon, Speisekarte, Rezept, auch nicht in Kennungen, Tabellen und Ereignissen. Die Kennung `pass` des Gerätemodus bleibt ein Wert der Gastronomie, den Randen ins Register einträgt (K-59).
- **App-Name als Platzhalter:** Plattform-Texte nennen die App nie beim Namen, sondern über einen Platzhalter, den Randen füllt («So sieht {app} für diese Rolle aus»). Die Firma nennen sie ebenfalls nicht (ADR-0020, Punkt 2).
- **Speicher:** neue Tabellen mit neutralem Namen an einer Stelle mit Schema, Indizes und Kennzeichen; neue Speicherschlüssel nur über eine Hilfsfunktion, die in Randen das Präfix `randen:` setzt; bestehende Schlüssel und Tabellen bleiben; Dateien als Blob in eigener Tabelle, nie als Data-URL in einer Zeile (K-65).
- **Farben** nur über semantische Tokens; Dokumente nehmen das Thema als Parameter, Rotwein, Traube und Kork sind das Thema von Randen.

### 6. Querbuchungen und Regelwerke (R-6, R-8, R-9)

- **Über Ports:** Der Tagesabschluss schreibt den Umsatz je MWST-Satz in eine eigene Tabelle; die Zahlen lesen ihn über eine Umsatzquelle. Ein Beleg bucht Wareneingang über einen Port, den Randen mit dem Lager-Ledger umsetzt. So bleibt ADR-0007 wahr: Bestand ändert nur das Lager-Ledger (K-60).
- **Ein Ledger-Helfer** «nur anfügen» mit Prüfkette über einen Port für Zeit, Kassenbuch und Bons; Minuten und Rappen als Ganzzahl; eine Zeitbuchung hat einen optionalen neutralen Verweis.
- **Regelwerke als Daten mit Quelle** aus [`../fakten.md`](../fakten.md) (ADR-0012): Arbeitsgesetz, Feiertage je Kanton und MWST-Sätze mit Gültigkeit neutral in der Plattform; L-GAV, GAV Bäckerei und Fleisch und die Grenzwerte der Selbstkontrolle in Randen; das Ende des Geschäftstags als Option, für die Gastronomie 04:00.

### 7. Ernte und gestempelte Kopie

1. **Fertig:** Liegt ein allgemeines Paket auf `main` von Randen, nennt die bauende Sitzung den Commit im Bericht an Alban und trägt ihn im Stand des Masterplans ein (Abschnitt 9.1). Das gilt besonders für AP-1 und AP-2: Der Auftrag W0-02 der Suite prüft dort zuerst, ob er ihre Mechanik ernten kann (W18, Nachtrag).
2. **Ernte (R3):** Die Suite übernimmt den Teil einmal, mit dem Stempel dieses Commits, und holt spätere Änderungen per `git diff` ab dem Stempel. Danach ist sie die Quelle.
3. **Zurück als gestempelte Kopie:** Randen bekommt den Teil so zurück, wie die Suite es plant: unter `vendor/onestrand/<paket>/` als Paket des Workspace mit dem Namen aus der Suite, mit einer Datei `STEMPEL.json` (Quelle, Commit, Prüfsumme je Datei) und einem Vermerk im Kopf jeder Datei.
4. **Umstellen in einem PR:** Die Importe zeigen auf das Paket, der Ordner `platform/<baustein>/` fällt im selben PR weg. Tabellen, Schlüssel, Ereignisse und Kennungen bleiben; eingefrorene Sicherungen kommen zurück, E2E läuft in den vier Ansichten aus ADR-0013, und bei sichtbarer Änderung gibt es Vorschaubilder vorher und nachher.
5. **Danach nur über die Suite:** Randen ändert die Kopie nie von Hand; ein Test bricht, wenn eine Prüfsumme nicht stimmt. Braucht Randen eine Änderung, bittet die Sitzung über Alban darum.

### 8. Die Schritte R0 bis R5 für Randen

| Schritt | Wann | Was es für Randen heisst |
| --- | --- | --- |
| R0 | jetzt | Die Suite liest nur. Randen baut nach diesem ADR weiter |
| R1 | nach Welle 0 der Suite | `vendor/onestrand/core` mit Stempel; die fünf Kerndateien bleiben an ihrem Ort und zeigen darauf, damit sich kein Import ändert. Keine Datenänderung. [`../rettich.md`](../rettich.md) vermerkt die neue Herkunft; Rettich behält seine Kopie |
| R2 | an Stelle von AP-1 oder direkt danach | Siehe unten |
| R3 | je Paket nach seiner Fertigstellung | Ernte nach Punkt 7 |
| R4 | nach dem ersten Pilot der Gastronomie | UI-Kit und Rahmen aus der Plattform, Rotwein, Traube und Kork als Thema; Vorschaubilder vorher und nachher |
| R5 | auf Albans Wort, nach einem stabilen Pilot | Der Code zieht mit Geschichte ins Repo der Suite, das Cloudflare-Projekt `randen` baut danach von dort. Vorher ein Probelauf unter einer Vorschau-Adresse: alte Datenbank öffnen, Sicherungen jeder Version zurückholen; die Datenbank-Version der Suite liegt über der höchsten ausgelieferten von Randen. Die Adresse ändert sich nicht (E-34) |

**R2, entschieden:** AP-1 baut die Mechanik des Registers selbst, unter `platform/features/` nach R-3, und die Suite erntet sie. Nur wenn beim Start von AP-1 die Mechanik der Suite schon als gestempelte Kopie bereitliegt, übernimmt AP-1 sie und baut nur die Einträge der Gastronomie und den Umzug der Funktionen. Kommt die Mechanik der Suite erst, während AP-1 läuft, baut AP-1 fertig, und die Suite erntet; zwei Fassungen entstehen nicht. Die Abstimmung läuft über Alban: Die Sitzung nennt im Bericht, wann AP-1 beginnt und mit welchem Commit es auf `main` liegt; der Auftrag W0-02 der Suite prüft im Masterplan (Abschnitt 9.1), ob er ernten kann.

### 9. Tests (R-12)

- **Schlanker Seed:** Die Tests der Plattform laufen auf dem Speicher im Arbeitsspeicher (`ports/memory-storage.ts`) mit einem Betrieb und zwei Personen, Vorschlag `packages/core/test/platform/seed.ts` mit fester Uhr und fortlaufenden Kennungen. Nicht `@randen/core/testing`, weil es Artikel, Rezepte und Lager importiert, und nie die Testküche.
- **Importgrenze:** ein Test nach Punkt 4, dazu die ESLint-Regel.
- **Plattform-Texte:** ein Test liest alle `messages.ts` unter `apps/web/src/platform/` und die Texte in `packages/core/src/platform/`: kein «Randen» und keine Wörter der Gastronomie aus einer Liste im Test (Vorschlag: Küche, Koch, Köchin, Köch:in, Gast, Gäste, Gericht, Pass, HACCP, Bon, Speisekarte, Menü, Rezept). Derselbe Test prüft Tabellen- und Ereignisnamen der Plattform gegen die englischen Wörter (`kitchen`, `cook`, `guest`, `dish`, `pass`, `haccp`, `menu`, `recipe`).
- **Sprachtest:** `apps/web/src/app/messages.test.ts` liest auch `../platform/*/messages.ts`, damit «du», «ss» und der ruhige Ton dort ebenso gelten.
- **Gestempelte Kopie** (ab R1): Prüfsummen aus `STEMPEL.json` gegen die Dateien; ein Test bricht bei jeder Änderung von Hand.
- Eigenschaftstests für den Ledger-Helfer (Prüfkette) und die Regeln der Rechte (ADR-0034).

### 10. Definition of Done (Vorschlag für CLAUDE.md)

Mit AP-1, wenn es den Ordner gibt, kommt diese Zeile in die Definition of Done von CLAUDE.md. Dieses ADR ändert CLAUDE.md nicht.

> - [ ] Allgemeine Teile plattformfähig nach ADR-0035 (R-1 bis R-12): in `platform/`, Importgrenze und Plattform-Texte grün, neutrale Namen, Herkunftsnamen unverändert; gestempelte Kopien unter `vendor/onestrand/` nie von Hand geändert

## Folgen

- Dieser Schritt ändert keinen Code. AP-0 und AP-13 laufen wie geplant.
- AP-1 wird etwas grösser: Ordner, ESLint-Regel, zwei Tests und die Erweiterung des Sprachtests. Jedes spätere allgemeine Paket nutzt sie.
- Randen hat zwei Arten von Code: allgemein in `platform/`, Gastronomie in `domain/`, `modules/` und `features/`. Plattform-Texte sind neutraler; das Konkrete der Küche liefern Einträge, Vorlagen und Texte von Randen.
- Nach der Ernte verliert Randen die Freiheit, einen Teil allein zu ändern. Eine dringende Korrektur dauert länger (Offen).
- Keine Daten verlassen das Gerät neu, nichts kostet Geld, und kein NEIN aus Abschnitt 0.1 des Masterplans ist berührt. Strategie und Preise stehen weiter nur in `docs/intern/` und in Albans privater Ablage.
- Rettich bekommt nichts aus der Suite und nichts aus Randen (CLAUDE.md, Arbeitsweise 7). Die fünf Kerndateien von Rettich bleiben dort eine Kopie.
- Das Glossar bekommt «plattformfähig», «Ernte», «gestempelte Kopie» und «Baustein». Der Code von Randen ist öffentlich lesbar wie bisher; die Lizenz bleibt proprietär.

## Alternativen

- **Plattform im Randen-Repo in Pakete aufteilen** (W17): verworfen. Es gäbe neben `business-suite` eine zweite Plattform, und der Umbau hielte Randen auf (K-58).
- **Randen zieht sofort ins Repo der Suite:** verworfen. Das hält den Küchenmonitor auf und ändert den Weg zur Production vor dem Pilot. Der Umzug bleibt R5.
- **Die Suite baut die allgemeinen Teile zuerst, Randen wartet:** verworfen. Randen hat die ersten Kunden und die Tests; warten hiesse AP-1 bis AP-19 aufschieben.
- **Randen baut für die Küche, die Suite später neu:** verworfen. Zwei Fassungen von Rechten, Zeit-Ledger und Regelwerken mit doppelten Quellen.
- **Abhängigkeit über Git oder ein Paket-Register:** verworfen. Das Register würde den Code veröffentlichen oder ein Token verlangen; Git machte den Build abhängig vom Netz.
- **Kopie ohne Stempel:** verworfen. Die fünf Kerndateien zeigen, dass Kopien ohne Prüfung auseinanderlaufen ([`../rettich.md`](../rettich.md)).

## Annahmen

- Der Ledger-Helfer liegt in `platform/ledger/`, obwohl R-1 diesen Baustein nicht nennt; R-2 erlaubt andere `platform/`-Ordner.
- AP-7 (`checks`) und der Betriebskalender aus AP-17 (`calendar`) zählen als allgemein, weil R-1 die Bausteine nennt (Masterplan, Abschnitt 0.3).
- Ort und Form der gestempelten Kopie (`vendor/onestrand/<paket>/`, `STEMPEL.json`, ein Befehl zum Holen) sind der Plan der Suite in ihrem ADR-0003, selbst ein Entwurf. Randen übernimmt sie mit R1.
- Der Vermittler ist ein eigenes Code-Projekt ohne «randen» in Pfaden und Nachrichten und wird im Worker `randen` unter derselben Herkunft ausgeliefert (K-57, ADR-0033).
- Die Wortliste des Tests für Plattform-Texte ist Claudes Vorschlag; AP-1 legt sie fest.
- Die Pfade sind am 24.11.2026 auf Commit `5d016f1` geprüft.

## Offen

- **Namen der Pakete:** `@onestrand/*` ist der Arbeitsname der Suite; technische Namen folgen nie der Marke. Die Suite legt sie fest, Randen übernimmt sie mit R1 und R3.
- **Zeitpunkte:** wann Welle 0 der Suite fertig ist (R1), ob die Mechanik des Registers vor AP-1 kommt (R2) und wann die Suite jedes Paket erntet. Abgestimmt über Alban.
- **R5, der Umzug des Codes:** auf Albans Wort nach einem stabilen Pilot (E-34). (a) nach einem stabilen Pilot, mit Probelauf; (b) Randen bleibt in seinem Repo und bekommt nur gestempelte Kopien; (c) sofort. Empfehlung: (a).
- **Dringende Korrektur nach der Ernte:** Der Masterplan schlägt vor, dass Randen korrigiert, den Commit nennt und die Suite nachernt (Abschnitt 11.6); das bricht den Test der Prüfsummen. Bis die Suite und Randen sich über Alban einig sind, gilt: Randen umgeht den Fehler in eigenem Code ausserhalb von `vendor/` und trägt eine Schuld ein.
- Ob Randen seine Summe `CONTRACT_V1` mit R1 oder R2 aus dem Werkzeug der Suite zusammensetzt.
- Adresse unter onestrand.ch (E-19, E-31) und Name der Ausgabe (E-27) regelt ADR-0020, nicht dieses ADR.
