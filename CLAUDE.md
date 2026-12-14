# CLAUDE.md – Randen

Kurzfassung der Regeln. Karte des Codes: [`AGENTS.md`](AGENTS.md) · Stand: [`docs/plan.md`](docs/plan.md) · Entscheide: [`docs/adr/`](docs/adr/) · Design: [`docs/design.md`](docs/design.md) · Regeln für Texte und Screens: [`docs/regeln.md`](docs/regeln.md) · Schulden: [`docs/schulden.md`](docs/schulden.md) · Nebenwirkungen: [`docs/nebenwirkungen.md`](docs/nebenwirkungen.md) · Lernbuch: [`docs/lernbuch.md`](docs/lernbuch.md) · Glossar: [`docs/glossar.md`](docs/glossar.md).

**Name:** Sichtbar **Onestrand Kitchen** (ADR-0039, Auftrag von Alban vom 14.12.2026), im Code und in der Doku weiter Randen; der Name kommt nur aus `apps/web/src/brand`. Technische Namen (Pakete `@randen/*`, Datenbank `randen`, `randen:`, `randen-backup`) bleiben klein und unverändert. Farben wie früher bei Randen (Alban, 14.12.2026): Rotwein `#6D1F2F` ist, was man antippt, Traube `#3F0F1C` trägt den Rahmen, Kork `#E8D9C0` setzt Akzente, der Grund ist warm; Zinnober und Bernstein nur als Status ([`design.md`](docs/design.md)).

**Produkt:** Local-first PWA für iPhone, iPad und Web (ADR-0013), für jede Küche vom Imbiss, der im Cash & Carry einkauft, bis zur Produktionsküche (ADR-0015): Lager mit Ablaufdaten, «Wo ist was?» mit Fotos, Rezepte mit Kalkulation und Marge, Produktion, Menüplan, der Reste verwertet, digitale Speisekarte mit Allergenen, Einkauf, Budget, Zahlen und Selbstkontrolle (HACCP). Product Owner: Alban Hyseni. Randen ist die Schwester von Rettich (Haushalte) und übernimmt dessen Architektur und Lektionen.

## Sprache
- UI-Texte und Doku: Deutsch (Schweiz), «ss» statt «ß», inklusive Schreibweise (Mitarbeitende, Köch:innen).
- Die App spricht **eine Person mit «du»** an, nie «ihr» oder «Sie» (ADR-0010; «du» oder «Sie» ist ein offener Entscheid von Alban). Ein Test prüft alle Textkataloge.
- Code, Bezeichner, Commit-Messages: Englisch.
- Namen ruhig und genau wie bei einer Schweizer Privatbank: «Wareneingang», «Abschreiber», «Inventur», «Deckungsbeitrag». Keine Schlagworte, keine Ausrufezeichen.

## Arbeitsweise
1. Erst Plan, dann Code. Kleine Entscheide selbst treffen und als ADR in `docs/adr/NNNN-titel.md` festhalten.
2. Ein PR = ein Thema, mit Tests und grüner Prüfung. PR-Beschreibung: Was, Warum, Wie getestet.
3. **Previews für Alban:** Bei jeder sichtbaren UI-Änderung `pnpm preview:shots <route …>` und das `sheet.png` mitschicken.
4. **Freigabe:** Alles, was kostenlos ist, darf Claude ohne Rückfrage nutzen. **Alban fragen vor:** allem, was Geld kostet, Preisen, allem, was Betriebsdaten das Gerät neu verlassen lässt, und grösseren Abweichungen vom Produkt.
5. **Strategie hat ihren Ort:** Dieses Repo (`BanioX/Randen`) ist seit 13.11.2026 öffentlich und bleibt es vorerst, weil die Gratis-Minuten der CI für private Repos aufgebraucht waren (Alban, 23.11.2026). Was unter `docs/intern/` steht, ist darum öffentlich lesbar; Alban nimmt das in Kauf und kann das Repo später privat stellen. Preise und Vergleiche mit anderen Produkten stehen nur in `rettich-intern/ideen/gastro.md` (`BanioX/SWELPER`); was mit Randen Geld verdienen soll, steht dort oder ruhig und ohne Preise unter `docs/intern/`. Nichts davon steht in UI-Texten, Demo-Daten oder Commits, und **nie im öffentlichen Rettich-Repo**. Der Rest der Doku beschreibt, was gebaut ist und wie.
6. **Lokal zuerst prüfen:** `pnpm check` vor jedem Push; die Zeile `ALL=` lesen und bei `RED` jede Zeile mit `exit=` ungleich 0.
7. **Aus Rettich übernehmen** (Alban, 15.11.2026): Funktionen aus Rettich laufend kopieren und an die Küche anpassen, wenn sie nützen; Claude entscheidet nach Nützlichkeit und führt [`docs/rettich.md`](docs/rettich.md). Von Randen fliesst nichts zurück ins öffentliche Rettich-Repo.
8. **Jede Küche wählt ihre Komplexität** (ADR-0014, ADR-0015): Die Betriebsart, die Herkunft der Ware und die Teamgrösse schlagen beim Einrichten die Funktionen vor; jede lässt sich unter «Einstellungen › Funktionen» schalten (Zahnrad oben rechts, ADR-0036). Jeder neue Einstieg gehört zum Kern oder zu einer Funktion (`useModule`), jede neue Auswertung zur Ansicht «Erweitert» (`useDetailed`).
9. **Wenig technische Schulden:** Abkürzungen in `docs/schulden.md`, Nebenwirkungen in `docs/nebenwirkungen.md` (Test prüft), Lektionen in `docs/lernbuch.md`, Begriffe im Glossar.
10. **Eine Version überall** (Alban, 17.11.2026: «Main muss immer mitziehen»): Jeder grüne Push geht auf den Arbeits-Branch der Sitzung und auf `main`; beide stehen immer auf demselben Commit, mit `git push origin HEAD:<Arbeits-Branch> HEAD:main` (bis 24.11.2026 `claude/pensive-fermi-n01le6`; eine neue Sitzung nimmt den Branch, den ihre Umgebung nennt). `main` ist die Production auf Cloudflare ([`docs/previews.md`](docs/previews.md)). Lieber öfter pushen, und nach jedem Push nennt Claude Alban den Link der Production (Alban, 23.11.2026).
11. **Neu bauen statt flicken** (Alban, 14.12.2026: «Wenn neu Bauen effizienter als ersetzen, dann immer neu bauen!»): Ist ein Teil (Seite, Baustein, Modul, Skript, Tokens) sauber neu gebaut schneller und besser als Stück für Stück ersetzt, wird er neu gebaut, mit Tests, ein Thema pro Änderung. Ein Neubau bricht nie die Daten: gespeicherte Zeilen, Sicherungen und die technischen Namen (`randen`, `randen:`, `randen-backup`) laufen weiter (`technical-names.test.ts`, ADR-0020 Punkt 4).

## Harte Regeln
- **Geld immer als Ganzzahl** in der kleinsten Einheit der Betriebswährung (CHF: Rappen), nie Float (ADR-0004). Stückpreise sind Rappen pro 1000 Basiseinheiten (pro kg, pro Liter, pro 1000 Stück). Mengen dürfen drei Nachkommastellen haben, Geld nie.
- **Bestand ändert nur das Lager-Ledger** (`createStockLedger`, ADR-0007): Jede Mengenänderung schreibt eine Lagerbewegung. Kennzahlen lesen die Bewegungen.
- **Allergene, Diät, Herkunft, Wareneinsatz und Marge werden berechnet, nie gespeichert** (ADR-0008). Fehlt ein Preis oder eine Zutat, sagt die App das, statt eine schöne Zahl zu zeigen.
- Ablaufdaten als Kalendertag (`YYYY-MM-DD`, Europe/Zurich), Zeitpunkte als ISO-UTC. Was sein Verbrauchsdatum hinter sich hat, wird nie verkocht.
- `packages/core` ist reines TypeScript ohne Browser-Abhängigkeit; Äusseres nur über Ports (ADR-0003).
- **Contract-first** (ADR-0005): Die UI ruft nur Commands und Queries der Schnittstelle auf (`useQuery`, `useCommand`), jede Änderung erzeugt ein Domain Event. Jedes Modul besitzt seinen Teil der Schnittstelle.
- **Nichts verlässt das Gerät** (ADR-0006): kein Konto, kein Server, keine Analytics, keine fremden Schriften oder Skripte. Fotos bleiben auf dem Gerät. Die CSP erlaubt nur `'self'`.
- Keine echten Partner-Anbindungen (Kasse, Lieferanten, Bestellsysteme): nur von Hand oder als Export. Bestellungen verschickt die Person selbst.
- Keine Secrets im Repo. Keine echten Personen- oder Firmennamen in Fixtures, Demo-Daten, Logs oder Commits.
- TypeScript `strict`, kein `any`. Neue Dependencies nur kostenlos, gut gepflegt und schlank; im ausgelieferten Code nur permissive Lizenzen (`pnpm licenses:check`).
- Lizenz: GNU AGPLv3 (`AGPL-3.0-only`, `LICENSE`, `NOTICE`, ADR-0040), wie Rettich; Urheberrecht bei Alban Hyseni. `docs/intern/` ist ausgenommen (alle Rechte bei Alban), Name und Zeichen sind nicht mitlizenziert. Keine fremden Code-Schnipsel mit unklarer Lizenz.
- Die App nie in Suchmaschinen: `X-Robots-Tag` und `meta robots` stehen auf `noindex`.
- Kamera nur nach Nutzeraktion, mit Fallback auf Datei-Upload.
- Rechtliche Angaben (Allergene, Mehrwertsteuer, Temperaturen) nur aus `docs/fakten.md` mit Quelle; Richtwerte heissen in der App «Richtwert», und der Betrieb kann sie ändern.

## Befehle
Node 24 und pnpm 10 (über `packageManager`/Corepack).

```
pnpm install
pnpm check          # alles unten, mit Exit-Code pro Schritt und der Zeile ALL=GREEN|RED
pnpm format:check   # pnpm format zum Korrigieren
pnpm lint
pnpm typecheck      # inkl. Reinheits-Check von packages/core
pnpm test           # pnpm test:coverage für Abdeckung
pnpm build
pnpm e2e            # Playwright; lokal PW_CHROMIUM_EXECUTABLE setzen, Port über E2E_PORT
pnpm bundle:check   # Budget des Pakets nach dem Build (ADR-0038), auch in pnpm check
```

## Definition of Done
- [ ] Akzeptanzkriterien erfüllt
- [ ] Format, Lint, Typecheck, Unit-Tests, Build und E2E grün
- [ ] Offline-Verhalten und Kamera-Fallback bedacht
- [ ] Keine echten Namen in Logs, Fixtures, Commits
- [ ] UI-Texte de-CH mit «du» und «ss», a11y-Basics (Labels, Kontrast, Fokus, 44 px)
- [ ] iPhone, iPad hochkant, iPad quer und Web angeschaut (ADR-0013): kein seitliches Scrollen, nichts hinter Leisten, kein Feld unter 16 px, hell und dunkel
- [ ] Neue Funktion auf den Flächen nachgezogen oder bewusst weggelassen (Cockpit, Liste, Detail, Zahlen, Druck/Export, Demo-Daten)
- [ ] Kern oder Funktion entschieden (ADR-0015), Einstiege mit `useModule`, Auswertungen mit `useDetailed`
- [ ] Bedienmuster (ADR-0036): genau fünf Ziele in jedem Rahmen, Einstellungen oben rechts, die zehn Prüfpunkte aus `docs/regeln.md`, Abschnitt J, durchgegangen
- [ ] Doku/ADR aktualisiert, Schulden und Nebenwirkungen eingetragen
