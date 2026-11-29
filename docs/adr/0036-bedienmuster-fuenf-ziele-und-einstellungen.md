# ADR-0036: Bedienmuster: fünf Ziele und Einstellungen oben rechts

- **Status:** angenommen (Alban, 28.11.2026, nach S-26 der Suite)
- **Datum:** 2026-11-29
- **Entscheid von:** Alban für die Regel S-26 der Suite (28.11.2026). Claude schreibt, wie Randen sie anwendet (D1 bis D10).
- **Ergänzt:** [ADR-0013](0013-iphone-ipad-web.md) (Navigation der drei Rahmen), [ADR-0015](0015-betriebsarten-und-funktionen.md) (Funktionen schalten Einstiege)
- **Betrifft:** [ADR-0034](0034-rollenprofile-stufen-und-arbeitsplatz.md) (Leiste je Rolle, Punkt 6), [ADR-0024](0024-erinnerungen-ohne-server.md) (Zahl am App-Symbol)
- **Gebaut in:** `apps/web/src/app/nav.ts`, `AppShell.tsx`, `SettingsLink.tsx`, `MorePage.tsx`, `features/settings/SettingsPage.tsx`, `features/settings/routes.tsx`

## Kontext

Bis 28.11.2026 zeigte das iPhone fünf Tabs, das iPad und das Web dagegen eine Seitenleiste mit allen Bereichen in Gruppen und zuunterst «Betrieb». Dieselbe App hatte so zwei Bedienmuster, und «Mehr» war am iPhone Navigation und Einstellungen zugleich.

Alban, 25.11.2026, in der Suite (S-26, gekürzt um Namen): «[…] UI/UX. 5 Punkte unten. Einstellungen oben Rechts. Sie müssen für Nutzer die täglich […] nutzen einfach bedienbar sein weil sie dem bekannten muster folgen.» Für Randen am 28.11.2026: «Dr Jakob Nielsen Designsprache oben Rechts einstellungen unten 5 Felder siehe Business Suite». Sinngemäss:

1. Genau fünf Ziele in der Leiste. Alles andere steht unter «Mehr».
2. Die Einstellungen stehen oben rechts, hinter einem Zahnrad.
3. Dieselben Ziele in derselben Reihenfolge auf jedem Gerät, damit man sie wiedererkennt statt sie sich zu merken.
4. Keine Zähler und keine Köder in der Leiste.
5. Jeder Screen geht durch zehn Prüfpunkte für gute Bedienung ([`../regeln.md`](../regeln.md), Abschnitt J).

## Entscheid

| # | Entscheid | Warum |
| --- | --- | --- |
| D1 | Die Startseite heisst **«Heute»** statt «Cockpit». Nur der Text ändert; `paths.cockpit()`, `features/cockpit` und `cockpit.today` behalten ihre technischen Namen | Die Seite beginnt mit dem, was heute zu tun ist ([`../regeln.md`](../regeln.md), C4). «Heute» ist ein Wort der Küche und gilt in der ganzen Suite |
| D2 | Fünf Ziele in **jedem** Rahmen, in derselben Reihenfolge: **Heute · Lager · ＋ Erfassen · Rezepte · Mehr**. Eine Küche, die im Markt einkauft und nichts bestellt, hat «Einkauf» statt «Rezepte» (wie bisher, ADR-0015) | S-26, Punkte 1 und 3 |
| D3 | Die schmale Leiste (iPad hochkant) und die Seitenleiste (iPad quer, Web) zeigen nur diese fünf, ohne Gruppen. «＋ Erfassen» ist das dritte Ziel, in Kork gefüllt, auch in der schmalen Leiste mit Wort. Der Kopf mit Symbol, «Randen» und dem Namen des Betriebs bleibt, ist aber **kein Link** mehr | Genau fünf Links je Navigation; der Name des Betriebs zeigt, wo man ist |
| D4 | «Mehr» (`/more`) ist auf allen Rahmen reine Navigation: die Gruppen Küche · Lager · Kontrolle aus `visibleNavGroups(modules)`, ohne die fünf Ziele. Leere Gruppen fallen weg, ausgeschaltete Funktionen bleiben verborgen, «Erweitert» bleibt, wie es ist. Jeder Bereich ist zwei Tipps entfernt: «Mehr», dann seine Zeile. Die Lieferanten erreicht man weiter über «Artikel» | S-26, Punkt 1; die Regel der zwei Tipps |
| D5 | Das Zahnrad steht **im Rahmen, nicht im `PageHeader`**: in einer eigenen Kopfzeile (`header`, damit kein Inhalt ausserhalb einer Landmarke steht; keine dritte Navigation) oben rechts in der Spalte des Inhalts, über dem grossen Titel (wie die Navigationsleiste über dem grossen Titel unter iOS). Am iPhone nur auf «Heute» und «Mehr», ab 768 px auf jeder Seite | Der `PageHeader` stellt seine Aktionen am iPhone unter den Titel, oben rechts wären sie nie. Der Rahmen ist eine Stelle im Code, die keine Seite vergessen kann; die Aktionen der Seiten bleiben, wo sie sind |
| D6 | Neue Adresse **`/settings`** «Einstellungen». Ihre Seiten ziehen von `/more/*` nach `/settings/*` (`business`, `team`, `features`, `data`, `demo`, `about`); `/setup` bleibt. **Alte Adressen leiten weiter:** `more/*` geht mit `replace` nach `/settings/<Rest>`, mit Query und Hash (`/more/demo?load=1` geht weiter) und ohne eigene Bewegung | «Mehr» ist Navigation, «Einstellungen» sind der Betrieb und dieses Gerät. Gespeicherte Links gehen weiter |
| D7 | Markiert ist genau eine Stelle: Die fünf Ziele markieren wie bisher über `activeItem` («Mehr» deckt jeden Bereich ausserhalb der Ziele und `/suppliers`). Auf `/settings*` und `/setup` ist **kein Ziel** markiert; das Zahnrad trägt `aria-current="page"` und eine Pille in `wine-100` | Eine markierte Stelle, auf jedem Gerät gleich |
| D8 | «Erweitert» zieht von «Funktionen» auf die Seite «Einstellungen» (Gruppe «Auf diesem Gerät») und steht nur noch dort. «Funktionen» behält Betriebsart und Funktionen | Einstellungen des Betriebs und die Ansicht dieses Geräts bleiben getrennt |
| D9 | Der Abschnitt «Heute» auf der Startseite heisst **«Zu tun»**; die Liste heisst weiter «Was heute zu tun ist» | Sonst stünden zwei Überschriften «Heute» auf einer Seite |
| D10 | Hell und dunkel: kein Schalter, sondern eine Zeile zum Lesen: «Hell und dunkel», «Folgt der Einstellung des Geräts» | [`../regeln.md`](../regeln.md), C11: Randen folgt dem Gerät. Ein Schalter wäre ein späterer Entscheid (TD-64) |

### Plätze für die Ziele

Die Ziele 1, 3 und 5 stehen fest: Heute, ＋ Erfassen, Mehr. Die Ziele 2 und 4 sind **wählbare Ziele**. `primaryTargets(modules, order)` füllt sie aus einer Reihenfolge von Kennungen (`SlotOrder`), nur mit Bereichen, die sichtbar sind; `today`, `add` und `more` zählen dort nicht. Fehlt ein Bereich, rückt der nächste der Reihenfolge nach, dann der nächste sichtbare Bereich in der Reihenfolge von `navGroups` (Regel aus ADR-0034). Die Reihenfolge einer Küche gibt `defaultSlotOrder(modules)`: Lager, Rezepte; im Markt ohne Bestellen Lager, Einkauf. Eine Vorlage einer Rolle gibt später nur ihre eigene Reihenfolge mit (AP-2). Der Typ `PrimaryTargets` ist ein Tupel aus fünf Einträgen: Ein sechstes Ziel kompiliert nicht.

### Zähler

Die Leiste zeigt keine Zähler (S-26, Punkt 4). Eine **Zahl am App-Symbol** ([ADR-0024](0024-erinnerungen-ohne-server.md)) ist damit vereinbar, solange sie nur zeigt, was fällig ist (die fälligen Zeilen von «Zu tun»), nie als Köder: keine Zahl für Neues, für Tipps oder um die App öfter zu öffnen, und bei null keine Zahl.

## Folgen

- Am iPad und im Web brauchen «Zahlen» und «Selbstkontrolle» zwei Tipps statt einem. Das ist gewollt; wählbare Ziele je Rolle (AP-2) holen häufige Bereiche wieder nach vorn.
- Das Zahnrad kostet ab 768 px auf jeder Seite eine Zeile von rund 36 px, am iPhone auf «Heute» und «Mehr».
- Prüfpunkt 7 der zehn Prüfpunkte (Wer es kennt, kommt schneller hin): Der nächste Schritt sind Tastaturkürzel (TD-10). Ein Kürzel ersetzt nie den sichtbaren Weg.
- Ein neuer Bereich kommt in `navGroups` mit `modules` und landet unter «Mehr». Er wird nie ein sechstes Ziel ([`../../AGENTS.md`](../../AGENTS.md), «Navigation»).
- E2E und axe gehen über die fünf Ziele, alle Bereiche von «Mehr» und alle Seiten von «Einstellungen» (`navDestinations`); die Prüfung dauert länger.
- Schulden: TD-63 (Bereiche aus «Mehr» blenden über wie Tabs, statt hereinzuschieben), TD-64 (kein eigener Schalter für hell und dunkel), TD-65 (die Reihenfolge der wählbaren Ziele gehört der Küche, nicht der Rolle, bis AP-2).

## Offen

- **ADR-0034 (Entwurf), Punkt 6:** Die Leisten der Vorlagen Fahrer:in und Aushilfe haben vier Einträge und kein «＋ Erfassen». Nach S-26 braucht jede Vorlage genau fünf Ziele mit «＋ Erfassen» in der Mitte; was dort für Rollen ohne «bedienen» steht, klärt AP-2.
- **Definition of Done:** Seit 29.11.2026 steht in `CLAUDE.md` die Zeile «Bedienmuster (ADR-0036): genau fünf Ziele in jedem Rahmen, Einstellungen oben rechts, die zehn Prüfpunkte aus `docs/regeln.md`, Abschnitt J, durchgegangen».
