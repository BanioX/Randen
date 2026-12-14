# ADR-0040: Lizenz GNU AGPLv3 (`AGPL-3.0-only`) wie Rettich

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Alban, Auftrag vom 14.12.2026 («Stelle Onestrand Kitchen auch auf GPL 3, selbe wie Rettich»); Umsetzung durch Claude

## Kontext

Randen war proprietär (`LICENSE`, `"license": "UNLICENSED"`, E-22), das Repo ist seit 13.11.2026 öffentlich lesbar. Rettich steht seit 30.11.2026 unter `AGPL-3.0-only` (Rettich ADR-0102). Der Plan für 1.0 sah die offene Lizenz in Phase 6 vor ([`release-1.0.md`](../release-1.0.md), Schritt 13); Alban zieht sie vor. «Selbe wie Rettich» heisst die Affero-Fassung der GPL 3: Sie gilt auch, wenn jemand die App über ein Netzwerk anbietet.

## Entscheid

1. **Lizenz `AGPL-3.0-only`:** Der Text der Lizenz steht in `LICENSE` (gleich wie bei Rettich), `"license": "AGPL-3.0-only"` in allen drei `package.json`. Die Pakete bleiben `private`, es wird nichts auf npm veröffentlicht.
2. **Urheberhinweis (`NOTICE`):** `Copyright (C) 2026 Alban Hyseni`, mit demselben Zusatz wie bei Rettich (AGPL-3.0, Abschnitte 4, 5, 7b und 13). Er steht auch im README und unter «Über» in der App.
3. **`docs/intern/` ist ausgenommen:** Die Dokumente dort sind öffentlich lesbar (E-23), die Rechte daran bleiben bei Alban; `NOTICE` und README sagen es. Das ist die vorsichtige Wahl, bis Alban über den Ort von `docs/intern/` entscheidet; er kann die Ausnahme jederzeit streichen.
4. **Name und Zeichen sind nicht mitlizenziert:** Die Lizenz gilt für den Code, nicht für die Namen «Onestrand» und «Onestrand Kitchen» oder das Zeichen von ONESTRAND.
5. **Dritt-Pakete bleiben permissiv:** `pnpm licenses:check` prüft weiter, dass im ausgelieferten Code kein fremdes Copyleft steht. So behält Alban als alleiniger Urheber die Freiheit, später zusätzlich anders zu lizenzieren. Beiträge von aussen brauchen eine klare Übertragung der Rechte (Vorlagen in Phase 6).
6. **Keine neue Geschichte:** Ältere Stände bleiben, wie sie veröffentlicht wurden; die Lizenz gilt ab diesem Commit.

## Folgen

- Wer Onestrand Kitchen verändert oder über ein Netzwerk betreibt, muss den vollständigen Quelltext unter `AGPL-3.0-only` zugänglich machen und den Urheberhinweis behalten.
- Ein Verweis auf den Quelltext unter «Über» folgt, sobald Alban das Repo umbenannt hat; heute würde er den technischen Namen zeigen, den der Wächter-Test aus den sichtbaren Texten hält.
- Code aus Rettich darf übernommen werden; beide stehen unter derselben Lizenz und demselben Urheber ([`rettich.md`](../rettich.md)).
- Offen in Phase 6: Vorlagen für Mitmachen (Beiträge, Rechteübertragung), Ort von `docs/intern/`.
