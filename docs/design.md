# Randen – Design-System

> **Leitbild (Alban, 12. und 14.11.2026):** «mehr Dunkelrot, premium wie Rotwein», die ruhige, genaue Geschäfts-Schwester von Rettich. Rotwein, Traube, Kork; Schrift in Onyx. Wirkt wie eine Weinkarte: ruhig, edel, für Profis.
> Umsetzung: Tokens in `apps/web/src/index.css` (`@theme`), Bausteine in `apps/web/src/ui/` ([`ui-kit.md`](ui-kit.md)), alles zusammen unter `/styleguide`.
> Kontrast: `pnpm contrast` prüft jedes Paar unten, hell und dunkel.

## Haltung

- **Premium statt laut:** Rotwein als Marke, Traube für die dunklen Flächen, Kork als warmer Begleiter, Onyx für Schrift. Viel Weissraum, keine Verläufe, keine Neon-Töne.
- **Ein Werkzeug, kein Prospekt:** Zahlen stehen in Tabellenziffern, Geld rechtsbündig, das Wichtigste zuoberst. Eine Hauptaktion pro Seite.
- **Vom Imbiss bis zur Grossküche:** Wer allein im Laden steht, kommt ohne Schulung zurecht; wer eine Brigade führt, findet die Tiefe.
- **Farbe trägt Bedeutung** und steht nie allein: immer mit Text oder Symbol.
- **Daumen und Schreibtisch:** am Handy wichtige Aktionen unten und Ziele mindestens 44 px; am Tablet und am Schreibtisch nutzt der Inhalt die Breite mit Spalten und Tabellen, nie ein gestrecktes Handy-Layout.
- **Immer sauber ausgerichtet:** In einer Fläche steht alles auf derselben Achse. Text wird nie angeschnitten.

## Farben

### Drei Töne (Albans Brief vom 14.11.2026)

| Ton | Wert | Token | Wofür |
| --- | --- | --- | --- |
| **Rotwein** | `#6D1F2F` | `wine-700` | Was du tippst und was gewählt ist: Knöpfe, gewähltes Segment, aktiver Eintrag, der ＋-Knopf. Weiss darauf 11.1:1 |
| **Traube** | `#3F0F1C` | `grape` (= `wine-900`) | Die dunklen Flächen: Seitenleiste und die eine dunkle Karte pro Seite, wie der Umschlag einer Weinkarte. Weiss darauf 16.2:1 |
| **Kork** | `#E8D9C0` | `cork` | Der warme Begleiter. Als Farbe nur auf Traube (Beschriftung, Auszeichnung «Beste Marge»); seine hellen Abstufungen sind Grund und ruhige Flächen der App |
| **Onyx** | `#14161A` | `ink` | Schrift, wie bei Rettich |

### Rotwein (OKLCH, Farbton 12°, gleichmässige Helligkeitsschritte)

| Stufe | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Wert | `#FEF3F3` | `#FDE4E6` | `#F3C4C8` | `#E79EA6` | `#D67784` | `#BD5566` | `#953447` | `#6D1F2F` | `#571825` | `#3F0F1C` | `#20070B` |

- **700** ist Rotwein selbst, **900** ist Traube. **600** ist der Fokusring, **800** weinroter Text auf hellen Flächen, **50** die Hinweis-Karte, **100** die Pille hinter dem aktiven Tab.

### Kork-Neutrale und Onyx

| Token | Hell | Dunkel | Wofür |
| --- | --- | --- | --- |
| `ground` | `#F9F5F0` | `#110A0B` | App-Hintergrund: ein Hauch Kork |
| `surface` | `#FFFFFF` | `#261D1F` | Karten, Listen, Tab-Leiste |
| `surface-muted` | `#F0EADF` | `#352A2A` | Segment-Spur, Symbol-Kacheln, ruhige Flächen |
| `line` | `#E3DACC` | `#3F3334` | Haarlinien |
| `line-strong` | `#877F72` | `#837671` | Ränder, die man sehen muss: Eingabefelder, leere Kontrollkästchen (3:1) |
| `cork` | `#E8D9C0` | `#E8D9C0` | Beschriftung und Auszeichnung auf Traube |
| `mist` | `#CFC3AE` | `#C1B6A2` | Ruhige Schrift auf Traube |
| `ink` | `#14161A` | `#F3F0EA` | Haupttext |
| `ink-muted` | `#605A50` | `#B7B0A5` | Nebentext |
| `grape` | `#3F0F1C` | `#42151D` | Seitenleiste und die eine dunkle Karte pro Seite |

Kork gibt der App die Wärme einer Weinkarte, ohne nach Papier auszusehen: Karten bleiben weiss, nur der Grund und die ruhigen Flächen tragen den Ton.

### Eine Bedeutung pro Farbe

| Farbe | Bedeutet | Token |
| --- | --- | --- |
| **Rotwein** | Was du tippst und was gewählt ist | `wine-700` |
| **Zinnober** | Was falsch ist: abgelaufen, ausserhalb der Temperatur, über dem Ziel | `danger` `#C33701` auf `danger-bg` `#FFEEE8`, mit feinem Rand und Warnsymbol |
| **Rotwein, ruhig** | Heute zu tun: läuft heute ab, heute fällig. Nicht falsch, nur jetzt dran | `today` `#571825` auf `today-bg` `#FEF3F3` |
| **Bernstein** | Bald: läuft in 1 bis 3 Tagen ab, knapp über dem Ziel | `soon` auf `soon-bg` |
| **Grün** | In Ordnung: Temperatur stimmt, Marge im Ziel | `ok` auf `ok-bg` |
| **Traube** | Ergebnis und Leitzahl: die eine dunkle Karte | `grape` |
| **Kork** | Alles andere | `surface-muted`, `ink-muted` |

**Die Marke ist rot, darum gilt:** Rotwein ist, was du tippst; Zinnober ist, was falsch ist. Zinnober ist klar heller und oranger als Rotwein (Farbton 36° statt 12°) und steht immer mit Wort oder Symbol («abgelaufen», Warndreieck). Ein Löschen-Knopf ist auf einer gewöhnlichen Seite ein Umriss mit Zinnober-Schrift (`danger`); gefüllt in Zinnober ist er nur im Bestätigungsdialog (`danger-solid`). «Heute» und «abgelaufen» unterscheiden sich in Farbe, Wort und Symbol (Design-Stufe 2, 16.11.2026).

### Lagerbereiche

Je ein Ton, nur im Symbol und im Chip, nie als Kartenfläche: Kühlzelle `cold` (Petrol), Tiefkühlzelle `frozen` (Blau), Trockenlager `dry` (Weizen), Bar und Weinkeller `bar` (Pflaume). Posten und Anderes sind neutral.

### Diagramme

Sechs Reihen in fester Folge (`chart-1` bis `chart-6`): Rotwein, Petrol, Senf, Indigo, Salbei, Flieder. Sie unterscheiden sich auch in der Helligkeit, nicht nur im Farbton. Eine einzelne Reihe ist immer Rotwein. Status-Diagramme (im Ziel, bald, darüber) nutzen die Status-Farben. Im Dunkelmodus sind alle Reihen heller.

### Dunkelmodus

Folgt dem Gerät (`prefers-color-scheme`). Dieselben Tokens bekommen nachts andere Werte. Rotwein als Fläche wird etwas heller, damit Knöpfe auf dem dunklen Grund stehen: `wine-700` `#892E3F` (Weiss darauf 8.3:1), `wine-800` `#6D1F2F`, `wine-900` `#571825`, `wine-600` (Fokusring) `#D67884`, `wine-100` `#421F24`, `wine-50` `#2C171A`; Traube `#42151D`. Flächen mit weisser Schrift bleiben Flächen. Text in Rotwein und «heute» wird `#E79EA6`, Grün `#81D39F`, Zinnober `#FD9376`. Schatten werden zu einer feinen hellen Kante aus 10 % Weiss, damit Karten sich vom Grund lösen. Nachts ist `today` `#B04A58` als Punkt und Fläche; als Schrift steht es in `#E79EA6` auf `today-bg` `#421F24`. `danger` ist `#CF3D07` als Fläche; als Schrift steht es in `#FD9376` auf `danger-bg` `#3F1A12`.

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
| iPad hochkant | 768 bis 1023 px | dieselben fünf Ziele als schmale Leiste in Traube, 96 px: Symbol mit kleinem Wort | höchstens `max-w-3xl`, Kennzahlen nebeneinander, so viele, wie es sind (bis vier, `KpiGrid`), Tabellen |
| iPad quer, Web | ab 1024 px | dieselben fünf Ziele als Seitenleiste in Traube, 256 px | bis `max-w-6xl`, Karten nebeneinander, Tabellen mit allen Spalten |

«＋ Erfassen» ist in jedem Rahmen das mittlere Ziel, gefüllt (am iPhone in Rotwein, in den Leisten in Kork). **«Mehr»** listet alle übrigen Bereiche in Gruppen: Küche (Rezepte, Produktion, Menüplan, Auslieferung, Speisekarte) · Lager (Lager, Einkauf, Wo ist was?, Artikel; die Lieferanten erreicht man über Artikel) · Kontrolle (Zahlen, Selbstkontrolle), ohne die fünf Ziele. Ein Eintrag, der zu einer Funktion gehört, steht nur da, wenn der Betrieb sie nutzt; leere Gruppen fallen weg (`moreGroups`, ADR-0015). **Zahnrad oben rechts:** «Einstellungen» steht über dem grossen Titel, 44 px, in Rotwein, auf der eigenen Seite mit einer Pille in `wine-100`; am iPhone auf «Heute» und «Mehr», ab 768 px auf jeder Seite (ADR-0036).

Für Seiten heisst das: Klassen ohne Präfix sind das iPhone, `md:` ist das iPad hochkant, `lg:` das iPad quer und das Web. Ziele sind überall mindestens 44 px, Felder nie kleiner als 16 px, sichere Ränder sind eingerechnet.

## App-Symbol

Das Zeichen von ONESTRAND, das Möbiusband in Silber und Blau, immer auf Schwarz (`apps/web/public/icon.svg`, ADR-0039). Niemand zeichnet es von Hand: `pnpm --filter @randen/web icons` (`scripts/brand-icons.ts`) rechnet es aus der Geometrie von `strand-core.js` (`BanioX/onestrand`, Kopie in `scripts/brand/`) und erzeugt SVG und PNG. Das Maskable-Symbol trägt das Band in der sicheren Zone von 80 %.

## Druck

Im Browser drucken Berichte, Bestellungen, Rezeptkarten und Speisekarten über den Druckdialog (`@media print`, `print:`-Klassen): ohne Navigation, schwarz auf weiss, mit Betrieb und Datum, Tabellen mit Haarlinien. In der installierten App auf iPhone und iPad öffnet sich kein Druckdialog (ADR-0019). Dort baut die Seite ihr PDF auf dem Gerät und gibt es ins Teilen-Menü («Drucken», «In Dateien sichern»). Jeder Druckknopf ist `PrintButton`.

Das PDF entsteht mit dem Kit `apps/web/src/ui/pdf/` in den hellen Werten dieses Dokuments (`PDF_COLOR`, `PDF_SERIES`): A4 hoch, Ränder 18 mm, Helvetica, kleine Überschrift in Rotwein und Versalien, Titel in Traube, eine Linie in Rotwein darunter, Fusszeile mit Seitenzahl und Druckdatum. Es bleibt hell, auch im Dunkelmodus, weil es für Papier ist. Jede Druckseite hat ein PDF. Das Etikett ist 80 mm breit und so hoch wie sein Text, mit schwarzem Rahmen; die Allergenmatrix stellt die vierzehn Allergene gedreht in den Kopf, damit sie auf A4 hoch passt. «Enthält» ist ein voller Punkt, «Spuren» ein Ring, auch schwarz-weiss lesbar.

## Gemeinsam mit Rettich

Randen und Rettich sind getrennte Apps derselben Firma (ADR-0020, Entwurf): Jede hat ihre Leitfarbe, beide folgen denselben Regeln für Gestaltung und Sprache. Geprüft am 16.11.2026 gegen dieses Dokument, [`regeln.md`](regeln.md), `apps/web/src/index.css` und `apps/web/public/icon.svg` beider Apps sowie das Markenbuch und die Design-Doku von Rettich (`docs/marke.md`, `docs/design.md`, Stand von `main` am 15.11.2026). Wo die Apps abweichen, steht, was jede tut.

| Wert | Rettich | Randen |
| --- | --- | --- |
| Leitfarbe (was du tippst und was gewählt ist) | Smaragd `#135E42` | Rotwein `#6D1F2F` |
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
| Breiten | 768 px: breiterer Inhalt; 1024 px: Seitenleiste. Darunter die Tab-Leiste (Rettich-ADR-0092) | 768 px: schmale Leiste in Traube, 96 px; 1024 px: Seitenleiste (ADR-0013) |
| Seitenleiste | 256 px, hell | 256 px, Traube |
| Inhaltsbreite | 576 px, ab 768 px 672 px, ab 1024 px 768 px | 576 px (`max-w-xl`) am iPhone, ab 768 px 768 px (`max-w-3xl`), ab 1024 px 1152 px (`max-w-6xl`); jeweils mit Innenabstand (`AppShell.tsx`) |
| App-Symbol | Rettich: das Gemüse auf der Leitfarbe; Randen: das Band von ONESTRAND auf Schwarz (ADR-0039) | – |

Ändert Rettich einen dieser Werte, zieht Randen nach, wenn es der Küche nützt ([`rettich.md`](rettich.md)). Von Randen fliesst nichts zurück.
