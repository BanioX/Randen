# ADR-0038: Randen heisst sichtbar «Onestrand Kitchen»; Name, Zeichen und Farben aus einem Modul `brand`

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Alban, Auftrag vom 14.12.2026 («Randen → Onestrand Kitchen»: neuer Name, Farben von ONESTRAND, zweisprachig, Version 1.0); Umsetzung durch Claude
- **Betrifft:** [ADR-0009](0009-wine-red-design.md) (Design-System), [ADR-0020](0020-suite-der-firma.md) (Suite der Firma, Punkt 4: technische Namen), [ADR-0035](0035-plattformfaehig-bauen-fuer-die-suite.md) (Suite Onestrand), [ADR-0037](0037-umfang-von-1-0.md) (Umfang von 1.0)
- **Plan:** [`release-1.0.md`](../release-1.0.md), Abschnitt 3 und Schritte 6 bis 8

## Kontext

Randen ist die Küche der Suite Onestrand (ADR-0035). Für 1.0 trägt die App den Namen der Suite: **Onestrand Kitchen**. Der Name «Randen» steht heute an rund 55 Stellen im Code, in Titel, Manifest, Texten, PDFs, Dateinamen und im App-Symbol, jede für sich geschrieben. Die Farben (Rotwein, Traube, Kork) stehen in `index.css`, im PDF-Kit und im HTML-Export der Speisekarte je als eigene Werte.

## Entscheid

1. **Sichtbarer Name:** «Onestrand Kitchen». In Fliesstext so geschrieben, als Schriftzug in breiten Grossbuchstaben («ONESTRAND KITCHEN»), wie die Marke ONESTRAND. Auf dem Home-Bildschirm, wo nur rund zwölf Zeichen Platz haben, heisst die App «Kitchen». Texte, die die App als Subjekt nennen («Randen rechnet …»), nennen sie «die App» oder den neuen Namen, je nachdem, was ruhiger liest.
2. **Ein Modul `brand`** (`apps/web/src/brand/`) hält Name, Kurzname, Schriftzug, Farben der Marke und den Namen der Dateien (`brandFile('sicherung', tag)` und Ähnliches). Jede sichtbare Stelle liest von dort: `index.html` und das Manifest über `vite.config.ts`, die Kataloge, das PDF-Kit (`creator`), der HTML-Export und die Vorschaubilder. Ein Test sucht das Wort «Randen» in den ausgelieferten Texten und erlaubt es nur dort, wo es Gemüse oder ein technischer Name ist.
3. **Technische Namen bleiben** (ADR-0020, Punkt 4): Datenbank `randen`, Schlüssel `randen:*`, Format `randen-backup` mit `app: 'Randen'`, `randen-encrypted`, Pakete, Cloudflare-Projekt und Adresse. `technical-names.test.ts` wacht darüber. Alte Sicherungen und Dateien mit dem Namen `randen-sicherung-…` bleiben lesbar; nur neue Dateien tragen den neuen Namen.
4. **Zeichen:** Das App-Symbol ist das Zeichen von ONESTRAND, das Möbiusband aus `strand-core.js` (`BanioX/onestrand`), erzeugt von einem Skript, nie von Hand gezeichnet, und nur auf Schwarz. Das Skript übernimmt die Geometrie als Kopie mit Herkunft (Commit) im Kopf der Datei; ändert sich die Geometrie dort, wird die Kopie nachgezogen.
5. **Farben:** Schwarz und Silber tragen die Flächen, Blau `#0a6cff` ist, was man antippt, `#5aa2ff` ist blauer Text auf Dunkel, `#0647b8` blauer Text auf Hell. Rot (Zinnober) und Bernstein erscheinen nur als Status. Die Tokens werden als neuer Satz gebaut, nicht als umgefärbte Rotwein-Skala (CLAUDE.md, Arbeitsweise 11); `pnpm contrast` prüft jedes Paar, hell und dunkel.

## Begründung

- Ein Name an einer Stelle macht den Wechsel zu einer Änderung statt zu fünfzig, und ein späterer Wechsel (etwa der Adresse, E-19) bleibt klein.
- Das Zeichen aus derselben Geometrie wie die Website von ONESTRAND kann nicht auseinanderlaufen.
- Die technischen Namen zu ändern, würde gespeicherte Daten und Sicherungen brechen; niemand sieht sie.

## Folgen

- Schritte 6 bis 8 in [`release-1.0.md`](../release-1.0.md); danach Halt und Vorschaubilder an Alban.
- Offen für Alban beim Halt: der Kurzname «Kitchen» auf dem Home-Bildschirm; Anmeldung der Marke (E-30, kostet Geld); Umbenennen des Repos nach 1.0.
- Die Gemüse der Demo heissen weiter «Randen».
