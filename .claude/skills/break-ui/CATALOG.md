# Worst-Case Catalog for a Kitchen

Quelle: https://github.com/emilkowalski/skills, skills/break-ui/CATALOG.md, Commit 64eb3de, MIT, angepasst für Randen am 29.11.2026

Realistic values that break UI. Invent every name; never use real people or companies (CLAUDE.md). E-mails and URLs only on `example.com`, `example.org` or `.test`. Money is integer Rappen; quantities have at most three decimals.

## Articles, recipes, dishes

| Value | Breaks |
| --- | --- |
| `Rindshohrücken vom Weiderind, dry aged 21 Tage, am Stück vakuumiert` | Long name; wraps in list rows, pushes amounts off |
| `Ei`, `Öl`, `Salz` | Very short; empty-looking column, small tap target |
| `Tiefkühl-Blätterteig-Rondellen (Butter, vorgeschnitten)` | Brackets, hyphen and comma; line breaks at odd points |
| `Suprême de volaille, sauce aux morilles et vin jaune` | French with accents and lowercase particles; sorting, search |
| `Vitello tonnato «della casa»` | Guillemets inside a name; escaping, quotes in messages |
| Two articles both called `Rahm 35 %` (different suppliers) | Lists where the name is the only distinguishing field |
| A recipe with all fourteen allergens | Allergen chips wrap into a wall; the dish card and the Speisekarte overflow |
| A recipe with one Zutat without a price | Wareneinsatz and Marge must say what is missing (ADR-0008) |
| A recipe nested three levels deep (Fond → Jus → Sauce) | Breadcrumbs and computed values through components |
| `Temperaturkontrollblatt Tiefkühlzelle` | Long German compound, no spaces; overflows buttons and titles |

## Suppliers and people

| Value | Breaks |
| --- | --- |
| An invented supplier name of about 50 characters with «AG» and a hyphenated place | Wraps in pickers and order headers |
| `bestellungen.fruehlieferung@grosshandel-beispiel.example` | Unbreakable e-mail; pushes siblings off the row |
| `a@b.test` | Shortest realistic; layout that assumed long values looks empty |
| `+41 79 000 00 00` and a number with extension | Phone formatting, tap-to-call width |
| An invented double surname with diacritics and hyphen (about 35 characters) | Team lists, «gebucht von» lines |
| A one-letter first name | Initials, very short link |
| A name with an apostrophe, one with CJK characters and no space, one in Arabic script | Escaping, initials, line breaking, `dir="auto"` |
| A name starting with an emoji | `.charAt(0)` returns half a surrogate pair |
| No name at all, only a role | The fallback itself |

## Quantities, money, temperatures

| Value | Breaks |
| --- | --- |
| `0.001` kg | Smallest quantity; rounding to 0 in display |
| `12345.678` kg | Thousands separator (`12'345.678`), column width |
| Price 0 Rappen | Free goods; division by zero in unit prices and margins |
| Price missing | Must be named, never shown as 0 |
| 1 Rappen per 1000 Stück | Tiny unit price; formatting of fractions of a Rappen |
| A total of `123456789` Rappen | `CHF 1'234'567.89` overflows totals |
| Negative Bestand after a Korrektur | Sign, `danger` tone, wording |
| Marge `142 %` and `-3 %` | Meters and bars past their bounds |
| `-18.5 °C`, `4 °C`, `72 °C`, missing reading | Temperature chips, Richtwert outside its range, the empty state |
| A value that changes live (`99` → `100`) | Width jump without `tabular-nums` |

## Dates and time (Europe/Zurich)

| Value | Breaks |
| --- | --- |
| Verbrauchsdatum today | `today` tone, FEFO order, the Cockpit |
| Verbrauchsdatum yesterday | Must never be offered for use |
| Mindesthaltbarkeit long past but still usable | Wording differs from Verbrauchsdatum |
| A delivery booked at 23:30 UTC | Different calendar day in Zurich |
| The days of the switch to and from summer time | Daily lists, «heute», reminders |
| `1970-01-01` | A zero date shown as real |
| Relative times: just now, 12 days ago, 11 months ago | Thresholds; absolute date after a week |

## Collections

| Value | Breaks |
| --- | --- |
| 0 Artikel, 0 Lieferanten, no results for a search | Empty states with one action (regeln J10) |
| Exactly 1 of everything | Grids with one card, «1 von 1», plurals |
| Page size and page size + 1 | Off-by-one in «40 von 41» |
| 1'000 Chargen of one article | Render time, scroll, the journal |
| 40 Lagerbereiche, 200 Plätze | Pickers, the Rundgang, «Wo ist was?» |
| One item ten times taller than the rest (a recipe with 60 steps) | Cards and print layout |

## Photos and camera

| Value | Breaks |
| --- | --- |
| No photo | The fallback, size parity with real photos |
| 4000 × 200 panorama of a shelf | Distortion without `object-fit: cover` |
| A very tall photo | Card height |
| Camera permission denied | The file-upload fallback (CLAUDE.md) |
| A slow-loading photo | Layout shift without `aspect-ratio` |

## States

| Value | Breaks |
| --- | --- |
| Loading, offline, storage almost full | Placeholders, the offline hint, persistence warnings |
| An error from a use case | A raw message instead of «was passiert ist und was jetzt geht» (regeln J9) |
| Partial data | Some optional fields filled, others not, in one list |
| Every status at once | Chip widths vary |
| A Funktion switched off | Its entries hidden, its addresses still working (ADR-0015) |
| A role without the right to act | Disabled actions, the layout stays the same |
| Ansicht «Einfach» (W19), «Normal», «Erweitert» | What is shown or hidden in each |

## Environment

| Condition | Breaks |
| --- | --- |
| 320 px wide | Every overflow at once |
| iPad portrait and landscape | Split layouts, the bar of the five targets |
| 2560 px wide web | Lines too long, content stranded |
| Text size 200 % | Fixed heights clip text |
| Dark mode | Hardcoded colours, invisible borders and photos |
| Touch only | Hover-only actions unreachable |
| Printing and PDF (`PrintButton`, `ui/pdf/`) | Long names and many allergens on paper |
