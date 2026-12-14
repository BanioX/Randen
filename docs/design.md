# Onestrand Kitchen – Design-System

> **Leitbild (Alban, 14.12.2026):** die Farben von ONESTRAND: Schwarz und Silber tragen, Blau ist, was du tippst. Ruhig, genau, für Profis. (Bis 14.12.2026 Rotwein, Traube und Kork; ADR-0009.)
> Umsetzung: Tokens in `apps/web/src/index.css` (`@theme`), Bausteine in `apps/web/src/ui/` ([`ui-kit.md`](ui-kit.md)), alles zusammen unter `/styleguide`.
> Kontrast: `pnpm contrast` prüft jedes Paar unten, hell und dunkel.

## Haltung

- **Premium statt laut:** Schwarz und Silber tragen die Flächen, Blau für das, was du tippst. Viel Weissraum, keine Verläufe, keine Neon-Töne.
- **Ein Werkzeug, kein Prospekt:** Zahlen stehen in Tabellenziffern, Geld rechtsbündig, das Wichtigste zuoberst. Eine Hauptaktion pro Seite.
- **Vom Imbiss bis zur Grossküche:** Wer allein im Laden steht, kommt ohne Schulung zurecht; wer eine Brigade führt, findet die Tiefe.
- **Farbe trägt Bedeutung** und steht nie allein: immer mit Text oder Symbol.
- **Daumen und Schreibtisch:** am Handy wichtige Aktionen unten und Ziele mindestens 44 px; am Tablet und am Schreibtisch nutzt der Inhalt die Breite mit Spalten und Tabellen, nie ein gestrecktes Handy-Layout.
- **Immer sauber ausgerichtet:** In einer Fläche steht alles auf derselben Achse. Text wird nie angeschnitten.

## Farben

Die Tokens sind ein neuer Satz (ADR-0039, Punkt 5; CLAUDE.md, Arbeitsweise 11), keine umgefärbte Skala. Schwarz und Silber tragen die Flächen, Blau ist, was du tippst. Rot und Bernstein erscheinen nur als Status.

### Drei Töne der Marke ONESTRAND

| Ton | Wert | Token | Wofür |
| --- | --- | --- | --- |
| **Blau** | `#0A6CFF` | `accent-500` | Was du tippst und was gewählt ist: Knöpfe, gewähltes Segment, aktiver Eintrag, der ＋-Knopf. Weiss darauf 4.56:1 (auch für kleine Schrift) |
| **Blau auf Hell** | `#0647B8` | `accent-700` | Blauer Text auf hellen Flächen. Nachts wird er `#5AA2FF` |
| **Blau auf Dunkel** | `#5AA2FF` | `accent-400`, `ring` (dunkel) | Blauer Text auf Schwarz und auf dunklen Flächen, der Fokusring im Dunkelmodus |
| **Schwarz** | `#000000` | `night` | Die dunklen Flächen: Seitenleiste und die eine dunkle Karte pro Seite. Weiss darauf 21:1 |
| **Silber** | `#C4C9D1` | `silver` | Der Begleiter auf Schwarz: Beschriftung, Auszeichnung «Beste Marge», der Erfassen-Knopf in den Leisten. Seine hellen Abstufungen sind Grund und ruhige Flächen |
| **Schrift** | `#0B0D10` | `ink` | Haupttext |

Die Marken-Werte stehen auch in `BRAND_COLORS` (`apps/web/src/brand/index.ts`); ein Test hält Theme-Farbe und Grund-Tokens darauf.

### Blau-Skala `accent`

| Stufe | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Wert | `#EEF5FF` | `#DBE9FF` | `#B8D4FF` | `#8ABAFF` | `#5AA2FF` | `#0A6CFF` | `#0857D1` | `#0647B8` | `#053A96` | `#042A6B` | `#021634` |

- **500** ist das Blau der Marke (Füllung mit weisser Schrift). **600** ist der Hover, **800** gedrückt, **700** Text auf hellen Flächen, **400** Text auf Dunkel. **50** ist die Hinweis-Karte, **100** die Pille hinter dem aktiven Tab, **950** der Hover der schwarzen Karte.
- Der **Fokusring** ist `ring`: `#0A6CFF` hell, `#5AA2FF` dunkel (3:1 gegen jede Fläche).
- Weiss auf `#0A6CFF` erreicht 4.56:1 und genügt damit für kleine Schrift; ein dunkleres Blau für kleine Knöpfe war darum nicht nötig.

### Silber-Neutrale und Schrift

| Token | Hell | Dunkel | Wofür |
| --- | --- | --- | --- |
| `ground` | `#F5F6F8` | `#08090B` | App-Hintergrund (auch Theme-Farbe und Hintergrund des Manifests) |
| `surface` | `#FFFFFF` | `#16191E` | Karten, Listen, Tab-Leiste |
| `surface-muted` | `#ECEEF2` | `#21252B` | Segment-Spur, Symbol-Kacheln, ruhige Flächen |
| `line` | `#DFE2E8` | `#2C3138` | Haarlinien |
| `line-strong` | `#7A818C` | `#868D98` | Ränder, die man sehen muss: Eingabefelder, leere Kontrollkästchen (3:1) |
| `night` | `#000000` | `#000000` | Seitenleiste und die eine dunkle Karte pro Seite |
| `silver` | `#C4C9D1` | `#C4C9D1` | Beschriftung und Auszeichnung auf Schwarz |
| `mist` | `#A9B0BA` | `#A9B0BA` | Ruhige Schrift auf Schwarz |
| `ink` | `#0B0D10` | `#EEF0F3` | Haupttext |
| `ink-muted` | `#4A4F57` | `#AEB4BE` | Nebentext |
| `accent-50` / `accent-100` | `#EEF5FF` / `#DBE9FF` | `#0C1A30` / `#102A4D` | Hinweis-Karte, aktiver Tab |

Karten bleiben weiss (nachts Graphit), nur Grund und ruhige Flächen tragen das Silber.

### Eine Bedeutung pro Farbe

| Farbe | Bedeutet | Token |
| --- | --- | --- |
| **Blau** | Was du tippst und was gewählt ist | `accent-500` |
| **Zinnober** | Was falsch ist: abgelaufen, ausserhalb der Temperatur, über dem Ziel | `danger` `#C33701` auf `danger-bg` `#FFEEE8`, mit feinem Rand und Warnsymbol |
| **Schiefer** | Heute zu tun: läuft heute ab, heute fällig. Nicht falsch, nur jetzt dran. Weder Blau (das tippst du) noch Rot | `today` `#2C3440` auf `today-bg` `#E6E9EF` |
| **Bernstein** | Bald: läuft in 1 bis 3 Tagen ab, knapp über dem Ziel | `soon` auf `soon-bg` |
| **Grün** | In Ordnung: Temperatur stimmt, Marge im Ziel | `ok` auf `ok-bg` |
| **Schwarz** | Ergebnis und Leitzahl: die eine dunkle Karte | `night` |
| **Silber** | Alles andere | `surface-muted`, `ink-muted` |

**Blau ist, was du tippst; Zinnober ist, was falsch ist.** Die beiden liegen im Farbton weit auseinander (`pnpm contrast` prüft den Abstand), und Zinnober steht immer mit Wort oder Symbol («abgelaufen», Warndreieck). Ein Löschen-Knopf ist auf einer gewöhnlichen Seite ein Umriss mit Zinnober-Schrift (`danger`); gefüllt in Zinnober ist er nur im Bestätigungsdialog (`danger-solid`). «Heute» und «abgelaufen» unterscheiden sich in Farbe, Wort und Symbol (Design-Stufe 2, 16.11.2026).

### Lagerbereiche

Je ein Ton, nur im Symbol und im Chip, nie als Kartenfläche: Kühlzelle `cold` (Petrol), Tiefkühlzelle `frozen` (Blau), Trockenlager `dry` (Weizen), Bar und Weinkeller `bar` (Pflaume). Posten und Anderes sind neutral.

### Diagramme

Sechs Reihen in fester Folge (`chart-1` bis `chart-6`): Blau `#0A6CFF`, Türkis `#0F8B8D`, Senf `#946D03`, Purpur `#7A3B9C`, Salbei `#5AA173`, Flieder `#B07FDA`. Sie unterscheiden sich auch in der Helligkeit, nicht nur im Farbton. Eine einzelne Reihe ist immer Blau. Status-Diagramme (im Ziel, bald, darüber) nutzen die Status-Farben. Im Dunkelmodus sind alle Reihen heller (`chart-1` `#5AA2FF`).

### Dunkelmodus

Folgt dem Gerät (`prefers-color-scheme`). Dieselben Tokens bekommen nachts andere Werte: Grund `#08090B`, Flächen in Graphit (`#16191E`, `#21252B`), Schrift in Silber (`#EEF0F3`, Nebentext `#AEB4BE`). Blau als Fläche bleibt `#0A6CFF` mit weisser Schrift; blauer Text wird `#5AA2FF` (die Klassen `text-accent-600` bis `-900`), der Fokusring ebenfalls. «Heute» als Schrift wird Silber `#C4C9D1` auf `today-bg` `#252A32`, als Punkt und Fläche `#5F6877`. Grün als Schrift `#81D39F`, Zinnober `#FD9376` auf `danger-bg` `#3F1A12`. Schwarze Flächen bleiben schwarz; Schatten werden zu einer feinen hellen Kante aus 10 % Weiss, damit Karten sich vom Grund lösen. Schatten sind sonst neutral (Schwarz mit wenig Deckkraft), nie getönt.

## Schrift

Systemschrift (SF Pro, Roboto, Segoe UI): Es wird nichts geladen, die Grössen in `rem` folgen der Textgrösse des Systems.

| Rolle | Grösse, Gewicht |
| --- | --- |
| Grosser Titel (`large-title`) | 34 px, 700 |
| Abschnittstitel | 20 px, 600 |
| Text und Bedienung | 17 px, 400/600 |
| Klein (Meta, Chips, Tabellenkopf) | 13 bis 14 px, 600 |
| Zahlen | `tabular-nums`, Geld rechtsbündig |

## Form, Tiefe, Bewegung

- Radien: 12 px (Eingaben, Knöpfe), 16 px (Karten, Listen), 24 px (Sheets), Pille für Chips.
- Karten weiss, ohne Rahmen, mit weichem Schatten (`shadow-card`); Schwebendes (`shadow-float`) etwas mehr.
- Bewegung 150 bis 200 ms, ease-out; `prefers-reduced-motion` schaltet sie ab.
- Ein Knopf, dessen Aktion läuft, behält Farbe und Wort, zeigt ein drehendes Symbol und bleibt fokussierbar (`busy`). Ausgegraut ist nur, was gerade nicht geht (`disabled`).
- Symbole: Lucide, Linienstärke 1.75, 20 bis 22 px. Keine Emojis.

## iPhone, iPad, Web (ADR-0013)

| Gerät | Breite | Rahmen | Inhalt |
| --- | --- | --- | --- |
| iPhone | unter 768 px | Tab-Leiste unten mit den fünf Zielen: Heute, Lager, ＋ Erfassen, Rezepte, Mehr. Eine Küche, die nur im Markt einkauft und nichts bestellt, hat Einkauf statt Rezepte (ADR-0015, ADR-0036) | eine Spalte, höchstens `max-w-xl` |
| iPad hochkant | 768 bis 1023 px | dieselben fünf Ziele als schmale Leiste in Schwarz, 96 px: Symbol mit kleinem Wort | höchstens `max-w-3xl`, Kennzahlen nebeneinander, so viele, wie es sind (bis vier, `KpiGrid`), Tabellen |
| iPad quer, Web | ab 1024 px | dieselben fünf Ziele als Seitenleiste in Schwarz, 256 px | bis `max-w-6xl`, Karten nebeneinander, Tabellen mit allen Spalten |

«＋ Erfassen» ist in jedem Rahmen das mittlere Ziel, gefüllt (am iPhone in Blau, in den Leisten in Silber). **«Mehr»** listet alle übrigen Bereiche in Gruppen: Küche (Rezepte, Produktion, Menüplan, Auslieferung, Speisekarte) · Lager (Lager, Einkauf, Wo ist was?, Artikel; die Lieferanten erreicht man über Artikel) · Kontrolle (Zahlen, Selbstkontrolle), ohne die fünf Ziele. Ein Eintrag, der zu einer Funktion gehört, steht nur da, wenn der Betrieb sie nutzt; leere Gruppen fallen weg (`moreGroups`, ADR-0015). **Zahnrad oben rechts:** «Einstellungen» steht über dem grossen Titel, 44 px, in Blau, auf der eigenen Seite mit einer Pille in `accent-100`; am iPhone auf «Heute» und «Mehr», ab 768 px auf jeder Seite (ADR-0036).

Für Seiten heisst das: Klassen ohne Präfix sind das iPhone, `md:` ist das iPad hochkant, `lg:` das iPad quer und das Web. Ziele sind überall mindestens 44 px, Felder nie kleiner als 16 px, sichere Ränder sind eingerechnet.

## App-Symbol

Das Zeichen von ONESTRAND, das Möbiusband in Silber und Blau, immer auf Schwarz (`apps/web/public/icon.svg`, ADR-0039). Niemand zeichnet es von Hand: `pnpm --filter @randen/web icons` (`scripts/brand-icons.ts`) rechnet es aus der Geometrie von `strand-core.js` (`BanioX/onestrand`, Kopie in `scripts/brand/`) und erzeugt SVG und PNG. Das Maskable-Symbol trägt das Band in der sicheren Zone von 80 %.

## Druck

Im Browser drucken Berichte, Bestellungen, Rezeptkarten und Speisekarten über den Druckdialog (`@media print`, `print:`-Klassen): ohne Navigation, schwarz auf weiss, mit Betrieb und Datum, Tabellen mit Haarlinien. In der installierten App auf iPhone und iPad öffnet sich kein Druckdialog (ADR-0019). Dort baut die Seite ihr PDF auf dem Gerät und gibt es ins Teilen-Menü («Drucken», «In Dateien sichern»). Jeder Druckknopf ist `PrintButton`.

Das PDF entsteht mit dem Kit `apps/web/src/ui/pdf/` in den hellen Werten dieses Dokuments (`PDF_COLOR`, `PDF_SERIES`): A4 hoch, Ränder 18 mm, Helvetica, kleine Überschrift in Blau und Versalien, Titel in Schwarz, eine Linie in Blau darunter, Fusszeile mit Seitenzahl und Druckdatum. Es bleibt hell, auch im Dunkelmodus, weil es für Papier ist. Jede Druckseite hat ein PDF. Das Etikett ist 80 mm breit und so hoch wie sein Text, mit schwarzem Rahmen; die Allergenmatrix stellt die vierzehn Allergene gedreht in den Kopf, damit sie auf A4 hoch passt. «Enthält» ist ein voller Punkt, «Spuren» ein Ring, auch schwarz-weiss lesbar.

## Gemeinsam mit Rettich

Randen und Rettich sind getrennte Apps derselben Firma (ADR-0020, Entwurf): Jede hat ihre Leitfarbe, beide folgen denselben Regeln für Gestaltung und Sprache. Geprüft am 16.11.2026 gegen dieses Dokument, [`regeln.md`](regeln.md), `apps/web/src/index.css` und `apps/web/public/icon.svg` beider Apps sowie das Markenbuch und die Design-Doku von Rettich (`docs/marke.md`, `docs/design.md`, Stand von `main` am 15.11.2026). Wo die Apps abweichen, steht, was jede tut.

| Wert | Rettich | Randen |
| --- | --- | --- |
| Leitfarbe (was du tippst und was gewählt ist) | Smaragd `#135E42` | Blau `#0A6CFF` |
| Schrift | `#14161A`, dort «Tinte»; «Onyx» heisst das dunklere `#0D1012` | `#14161A` als `ink`; `onyx` ist auch hier das dunklere `#0D1012` (`index.css`), «Schrift Onyx» meint in diesem Dokument `ink` |
| Schriftart | Systemschrift, Grössen in `rem`, nichts wird geladen | gleich |
| Ziele | mindestens 44 px | gleich |
| Felder | erben die 17 px des Texts; eine eigene Regel gibt es nicht | mindestens 16 px, Regel `max(16px, 1em)` in `index.css` |
| Radien | 12 px (Knopf, Eingabe), 16 px (Karte), 24 px (Sheet), Pille; dazu 10 px für Segmente | 12, 16, 24 px und Pille |
| Raster | 4-px-Schritte (Markenbuch) | Abstände von Tailwind in Schritten von 0.25 rem, also 4 px; hier bisher nicht ausgeschrieben |
| Symbole | Lucide, Strich 1.75, 22 bis 24 px | Lucide, Strich 1.75, 20 bis 22 px |
| Bewegung | 150 bis 200 ms, ease-out; `prefers-reduced-motion` schaltet sie ab | gleich |
| Emojis | keine | keine |
| Farbe | eine Bedeutung pro Farbe (Rettich-ADR-0075) | eine Bedeutung pro Farbe (ADR-0009) |
| Dunkelmodus | nach Gerät (Rettich-ADR-0081) | nach Gerät |
| Breiten | 768 px: breiterer Inhalt; 1024 px: Seitenleiste. Darunter die Tab-Leiste (Rettich-ADR-0092) | 768 px: schmale Leiste in Schwarz, 96 px; 1024 px: Seitenleiste (ADR-0013) |
| Seitenleiste | 256 px, hell | 256 px, Schwarz |
| Inhaltsbreite | 576 px, ab 768 px 672 px, ab 1024 px 768 px | 576 px (`max-w-xl`) am iPhone, ab 768 px 768 px (`max-w-3xl`), ab 1024 px 1152 px (`max-w-6xl`); jeweils mit Innenabstand (`AppShell.tsx`) |
| App-Symbol | Rettich: das Gemüse auf der Leitfarbe; Randen: das Band von ONESTRAND auf Schwarz (ADR-0039) | – |

Ändert Rettich einen dieser Werte, zieht Randen nach, wenn es der Küche nützt ([`rettich.md`](rettich.md)). Von Randen fliesst nichts zurück.
