---
name: domain-modeling
description: Build and sharpen Randen's domain model. Use when discussing kitchen or code terminology, editing docs/glossar.md, or recording or editing an ADR in docs/adr.
---

Quelle: https://github.com/mattpocock/skills, skills/engineering/domain-modeling/SKILL.md (mit ADR-FORMAT.md und GLOSSARY-FORMAT.md), Commit bbadaa6, MIT, angepasst für Randen am 29.11.2026

# Domain Modeling

Actively build and sharpen the domain model while designing: challenge terms, invent edge-case scenarios, and write glossary entries and decisions down the moment they crystallise. (Merely reading the glossary for vocabulary is not this skill.)

Randen's places: the glossary is `docs/glossar.md`, decisions are ADRs in `docs/adr/` (index in `docs/adr/README.md`). Everything written there is **German (de-CH, «ss»)**. Names follow CLAUDE.md: calm and precise like a Swiss private bank («Wareneingang», «Abschreiber», «Inventur», «Deckungsbeitrag»), no buzzwords.

## During the session

### Challenge against the glossary

When the user uses a term that conflicts with `docs/glossar.md`, call it out at once: "Das Glossar nennt X «Charge», du meinst aber Y. Welches gilt?"

### Sharpen fuzzy language

When a term is vague or overloaded, propose one precise canonical term: "Meinst du mit «Lager» den Lagerbereich oder den Bestand? Das sind zwei Dinge."

### Discuss concrete scenarios

Stress-test relationships with concrete kitchen scenarios that probe the edges: a Charge split over two Lagerbereiche, a Rezept whose Zutat has no price, a second Standort, a Verbrauchsdatum that falls today, a Betrieb in «Schlank».

### Cross-reference with code

When the user states how something works, check whether the code agrees (`packages/core/src/model`, `domain/`, `modules/`). Surface contradictions: "Der Code bucht ganze Lieferungen, du sagst aber, Teillieferungen gehen. Was stimmt?"

### Update the glossary inline

When a term is resolved, add or change its row in `docs/glossar.md` right away, in the existing table format:

| In der App | Im Code | Bedeutung |
| --- | --- | --- |

- **In der App:** the German word the person sees. **Im Code:** the English identifier (type, field or operation). **Bedeutung:** one or two sentences on what it IS, mentioning related terms by their glossary name.
- Be opinionated: when several words exist, pick one; name the rejected ones in the meaning («nicht: Lieferung»).
- Only terms specific to Randen's domain; no general programming concepts.
- The glossary holds no implementation decisions; it is a glossary and nothing else.
- A new term goes into the glossary before it appears in the app (AGENTS.md).

### Offer ADRs sparingly

Offer an ADR only when all three hold:

1. **Hard to reverse**: changing your mind later costs something real.
2. **Surprising without context**: a future reader would ask "why this way?"
3. **The result of a real trade-off**: there were genuine alternatives.

Small decisions Claude may take itself and record (CLAUDE.md, Arbeitsweise 1); anything that costs money, lets data leave the device, or deviates from the product is Alban's decision and goes to him as a question, not an ADR.

## ADR format in Randen

Number: the highest number in `docs/adr/` plus one, file `NNNN-titel-in-kleinbuchstaben.md`, and a line in `docs/adr/README.md`. Follow the header of the newest ADRs:

```md
# ADR-NNNN: <Kurzer Titel>

- **Status:** vorgeschlagen | angenommen (<wer, Datum>) | ersetzt durch ADR-NNNN
- **Datum:** YYYY-MM-DD
- **Entscheid von:** <Alban oder Claude, mit Datum>
- **Ergänzt / Betrifft:** <verwandte ADRs>

## Kontext

## Entscheid

## Folgen
```

An ADR may be short; the value is recording *that* and *why*. Add «Erwogene Möglichkeiten» only when the rejected alternatives are worth remembering. What qualifies: architectural shape, integration between modules, technology with lock-in, scope and boundary decisions (the explicit no's too), deliberate deviations from the obvious path, constraints not visible in the code, non-obvious rejections.
