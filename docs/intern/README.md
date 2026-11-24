# Intern

Was nicht Produkt-Doku ist, aber im Repo liegen darf (CLAUDE.md, Arbeitsweise 5). Das Repo ist seit 13.11.2026 öffentlich und bleibt es vorerst (Alban, 23.11.2026); alles hier ist darum öffentlich lesbar, und Alban kann das Repo später privat stellen.

- [`auftraege/ausbau-auftrag.md`](auftraege/ausbau-auftrag.md): Albans Auftrag vom 23.11.2026, Randen vom Küchenwerkzeug zum Betriebssystem des Gastrobetriebs auszubauen (Teil A, Arbeitspakete AP-0 bis AP-32, Folge-Prompt), im Wortlaut. Der Masterplan dazu steht in [`ausbau.md`](ausbau.md).
- [`auftraege/wuensche-2026-11.md`](auftraege/wuensche-2026-11.md): Albans Wünsche und Entscheide zum Ausbau vom 23. und 24.11.2026 im Wortlaut (W1 bis W17), jeweils mit der Deutung, nach der Claude plant. Der Masterplan `ausbau.md` fasst sie zusammen.
- [`auftraege/modules.workflow.js.txt`](auftraege/modules.workflow.js.txt): die Aufträge, nach denen die Module gebaut werden (ein Auftrag pro Modul: Ziel, eigene Dateien, Operationen, Seiten, Abnahme). Es ist das Skript des Workflows, mit dem Claude die Module in eigenen Worktrees bauen lässt; als Text abgelegt, damit Lint und Format es in Ruhe lassen.
- [`ausbau.md`](ausbau.md): der Masterplan zum Ausbau (Teil A vom 23.11.2026): Albans Entscheide zum Auftrag und seine Wünsche W1 bis W13, der Baukasten mit Kern, Modulen, Funktionen, Optionen, Rollen und Gerätemodus, 23 Betriebsarten, die Arbeitspakete AP-0 bis AP-32 mit Stand und Reihenfolge, die Widersprüche K-01 bis K-48, Gedanken zum Geschäftsmodell und die Entscheide E-01 bis E-27. Jede Session des Ausbaus liest ihn zuerst; er schreibt ruhig und ohne Preise.
- [`firmenname.md`](firmenname.md): Vorschläge für den Namen der Firma über Rettich und Randen, mit einer ersten Prüfung in Handelsregister und Adressen (keine rechtliche Freigabe).

- [`suite.md`](suite.md): die Suite der Firma in der langen Fassung für Alban, zu [ADR-0020](../adr/0020-suite-der-firma.md): Marke und Namensmuster, Wege zwischen den Produkten, Adressplan als Muster, Umzugsregel, Desktop und Stores, Risiken und Entscheide. Daneben in [`suite/`](suite/) der Entwurf der Startseite der Firma (statisches HTML und CSS, nicht ausgeliefert).

Preise und Vergleiche mit anderen Produkten stehen in `rettich-intern/ideen/gastro.md` (`BanioX/SWELPER`, Branch `claude/rettich-intern`); die Gedanken zum Geschäftsmodell des Ausbaus, ohne Preise, in [`ausbau.md`](ausbau.md), Abschnitt 7.
