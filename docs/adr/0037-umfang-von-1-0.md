# ADR-0037: Umfang von 1.0: was gebaut ist, dazu ein schlanker Verkauf; Auslieferung ausgeblendet

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Claude, im Auftrag von Alban vom 14.12.2026 («1.0 = was gebaut ist, stabil, fehlerfrei, zweisprachig, dokumentiert»; für die Seiten, die ins Leere führen, «kleinste ehrliche Lösung» mit ADR)
- **Betrifft:** [ADR-0015](0015-betriebsarten-und-funktionen.md) (Funktionen), [ADR-0008](0008-computed-not-stored.md) (berechnet, nie gespeichert), [ADR-0036](0036-bedienmuster-fuenf-ziele-und-einstellungen.md) (fünf Ziele), Masterplan [`intern/ausbau.md`](../intern/ausbau.md) (AP-0, AP-10, AP-18)
- **Plan:** [`release-1.0.md`](../release-1.0.md)

## Kontext

Randen steht auf 0.1.0. Gebaut ist das Werkzeug der Küche ([`plan.md`](../plan.md), «Gebaut»). Zwei Funktionen des Betriebs haben keine Seiten:

- **Verkäufe** (`sales`): Das Modell `Sale` gibt es, die Demo bucht Verkäufe, Cockpit, Zahlen und Break-even lesen sie, und `domain/` rechnet Menu-Engineering. Aber `features/sales/routes.tsx` ist leer und der Vertrag des Moduls auch. Die Verweise «Verkäufe erfassen», «Margen» und «Menu-Engineering» führen auf «Nicht gefunden» (F-30, TD-44). Ein echter Betrieb kann keinen Verkauf erfassen; ohne Verkäufe bleiben Umsatz, Break-even und Wareneinsatz pro Mahlzeit leer.
- **Auslieferung** (`dispatch`): nur eine Platzhalter-Seite (TD-29). Lieferschein, Etikett und Touren sind nicht entworfen; im Ausbau steht sie in AP-18.

Der Ausbau (AP-0 bis AP-19: Küchenmonitor, Rollen, Kasse, Team und Zeit, Kopplung …) ist geplant, aber nicht gebaut. Hängt 1.0 daran, wird es nie 1.0.

## Entscheid

1. **1.0 ist, was heute gebaut ist,** fehlerfrei, fertig gestaltet in den Farben von ONESTRAND, auf Deutsch und Englisch, dokumentiert. Der Ausbau gehört zu 1.x und 2.0. Aus AP-0 kommen nur die Teile in 1.0, die Fehler sind: die Befunde mit hohem Risiko, «Heute» um Mitternacht (F-27), alte Sicherungen bleiben lesbar (F-33).
2. **Verkäufe bekommen für 1.0 einen schlanken Kern:** Verkäufe von Hand erfassen, je Tag und Gericht mit Menge und Preis, ändern und entfernen; dazu die Seiten «Margen» (Deckungsbeitrag je Gericht aus Kalkulation und Verkäufen) und «Menu-Engineering» (nur in «Erweitert», Regel aus `domain/`). Keine Kasse, keine Anbindung, kein Slot (TD-26 bleibt offen), keine Bons. Neue Befehle und Abfragen im Modul `sales`, jede Änderung als Domain Event, Bestand ändert sich nicht (ein Verkauf ist kein Verbrauch; Verbrauch bleibt Sache von Produktion und Entnahme, ADR-0007).
3. **Auslieferung wird für 1.0 ausgeblendet:** Die Funktion `dispatch` erscheint weder beim Einrichten noch unter «Einstellungen › Funktionen» noch in der Navigation, auch wenn ein Betrieb oder die Demo sie eingeschaltet hat. Die Kennung bleibt im Schema, damit Sicherungen mit ihr lesbar bleiben, und die Adresse `/dispatch` führt auf eine ruhige Seite «Kommt in einer späteren Version», nie auf «Nicht gefunden». Die Platzhalter-Seite fällt weg.
4. **Ehrliche Zahlen:** Wo eine Zahl Verkäufe braucht und keine da sind, sagt die App das und führt zu «Verkäufe erfassen» (ADR-0008).

## Begründung

- Verkäufe sind der fehlende Eingang für Zahlen, die schon gebaut sind: Umsatz, Marge, Break-even. Ohne sie sind drei fertige Seiten für einen echten Betrieb leer. Der schlanke Kern braucht kein neues Modell, nur Befehle, Abfragen und Seiten.
- Auslieferung ohne Lieferschein, Etikett und Tour wäre eine leere Hülle. Ausblenden ist ehrlicher als ein halbes Modul, und die Daten des Schemas bleiben unberührt.

## Folgen

- F-30, TD-29 und TD-44 werden mit diesem Umfang erledigt. TD-26 (Slot) und TD-27 (Wareneinsatz pro Mahlzeit, E-21) bleiben offen und stehen in [`release-1.0.md`](../release-1.0.md) als bekannte Grenzen von 1.0.
- Der Ausbau im Masterplan bleibt unverändert; AP-0 verliert die Teile, die 1.0 schon erledigt.
- Die Demo zeigt die Auslieferung nicht mehr; ihre Verkäufe erscheinen auf den neuen Seiten.

## Nachtrag 14.12.2026: Umsetzung

- Verkauf: `sales.record`, `sales.update`, `sales.remove`, `sales.day`, `sales.list`, `sales.margins`, `sales.menuEngineering`; Seiten `/numbers/sales`, `/numbers/margins`, `/numbers/menu-engineering`. Margen, Gerichte der Zahlen und Break-even rechnen mit derselben Regel (`domain/dish-margins.ts`, L-19). Die Seiten des Verkaufs prüfen `useModule('sales')` nicht, weil «＋ Erfassen › Umsatz» auch ohne die Funktion dorthin führt; die Verweise in Zahlen und Cockpit erscheinen nur mit ihr.
- Auslieferung: `HIDDEN_MODULES` in `domain/business-profiles.ts`; gespeicherte Kennungen bleiben beim Sichern erhalten (`withHiddenModules`).
