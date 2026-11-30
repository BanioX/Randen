---
name: to-spec
description: "Turn the current conversation into a spec (Spezifikation) for one feature of Randen and write it into docs/intern/: no interview, just synthesis of what you've already discussed."
disable-model-invocation: true
---

Quelle: https://github.com/mattpocock/skills, skills/engineering/to-spec/SKILL.md, Commit bbadaa6, MIT, angepasst für Randen am 29.11.2026

This skill takes the current conversation context and codebase understanding and produces a spec. Do NOT interview the user; just synthesize what you already know. If a question is still open, list it under «Offene Fragen» instead of guessing (or run `/grill-with-docs` first).

Randen has no issue tracker. Specs live in the repo; work packages live in `docs/intern/ausbau.md`.

## Process

1. Explore the repo to understand the current state, if you haven't already: `CLAUDE.md`, `AGENTS.md`, `docs/regeln.md`, the ADRs in the area, the matching package (AP-…) in `docs/intern/ausbau.md`, and the PRD if one exists under `docs/intern/`. Use the vocabulary of `docs/glossar.md` throughout, and respect every ADR you touch. If the spec contradicts an ADR, say so explicitly: «Widerspricht ADR-00NN, weil …».

2. Sketch the seams at which the feature will be tested. Prefer existing seams; use the highest one possible. In Randen the usual seams are: the module's commands and queries (`packages/core/src/modules/<name>/contract.ts`, tested on the test kitchen `seedKitchen` with `createMemoryStorage`), a page test with `renderApp` on fake-indexeddb, and a Playwright flow in `apps/web/e2e`. The fewer seams, the better; the ideal number is one. Check with the user that these seams match their expectations.

3. Decide the Randen frame for the feature and write it into the spec: core or Funktion (`useModule`, ADR-0015), which parts are an Auswertung (`useDetailed`, Ansicht «Erweitert»), what the planned Ansicht «Einfach» (W19) shows or hides, which of the five targets it hangs under and whether anything belongs in Einstellungen (ADR-0036), and which surfaces it touches (Cockpit, Liste, Detail, Zahlen, Druck/Export, Demo-Daten).

4. Write the spec with the template below **in German (de-CH, «ss», «du» for any UI text, no exclamation marks)** to `docs/intern/spezifikationen/<slug>.md` (create the folder if missing; if the PRD lives elsewhere under `docs/intern/`, put the spec next to it and link both ways). Add one line with a link to the spec at the matching package in `docs/intern/ausbau.md`. The repo is public: no prices, no comparisons with other products, no real names of people or companies (CLAUDE.md, Arbeitsweise 5).

<spec-template>

# <Titel>

Stand: <Datum> · Paket: <AP-…> · ADRs: <Liste>

## Problem

Das Problem aus Sicht der Küche, nicht des Codes.

## Lösung

Die Lösung aus Sicht der Küche.

## User Stories

Eine LANGE, nummerierte Liste:

1. Als <Rolle in der Küche>, möchte ich <Funktion>, damit <Nutzen>.

<user-story-example>
1. Als Küchenchef:in möchte ich beim Wareneingang das Verbrauchsdatum jeder Charge sehen, damit nichts Abgelaufenes ins Lager kommt.
</user-story-example>

Decke alle Aspekte ab, auch leere Zustände, Fehler, Offline, iPhone und iPad, Ansichten «Einfach», «Normal», «Erweitert».

## Entscheide zur Umsetzung

- Module, die gebaut oder geändert werden, und ihre Commands, Queries und Domain Events
- Kern oder Funktion, `useModule`, `useDetailed`, Platz unter den fünf Zielen
- Datenmodell und Migrationen; was berechnet und nie gespeichert wird (ADR-0008)
- Geld als Ganzzahl in Rappen (ADR-0004), Bestand nur über das Lager-Ledger (ADR-0007)
- Neue Nebenwirkungen (`docs/nebenwirkungen.md`), rechtliche Werte nur aus `docs/fakten.md`

Keine Dateipfade und keine Code-Schnipsel, sie veralten schnell. Ausnahme: ein Prototyp hat einen Entscheid genauer festgehalten, als Prosa es kann (Zustandsautomat, Schema, Typ); dann nur den entscheidenden Teil, mit Hinweis auf den Prototyp.

## Entscheide zu Tests

- Was ein guter Test ist (nur äusseres Verhalten an der vereinbarten Naht)
- Welche Nähte getestet werden, mit vorhandenen Tests als Vorbild
- E2E-Flows und Prüfungen mit axe

## Nicht Teil davon

## Offene Fragen

Jede Frage, die Alban entscheiden muss, mit Empfehlung. Fragen, die Geld, Preise, neue Datenflüsse vom Gerät weg oder grössere Abweichungen vom Produkt betreffen, gehören immer hierher (CLAUDE.md, Arbeitsweise 4).

## Weitere Notizen

</spec-template>
