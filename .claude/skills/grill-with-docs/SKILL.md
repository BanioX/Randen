---
name: grill-with-docs
description: A relentless interview with Alban to sharpen a plan or a big feature before building it, which also updates the glossary and ADRs as we go.
disable-model-invocation: true
---

Quelle: https://github.com/mattpocock/skills, skills/engineering/grill-with-docs/SKILL.md und skills/productivity/grilling/SKILL.md, Commit bbadaa6, MIT, angepasst für Randen am 29.11.2026

Call the Skill tool with "domain-modeling" first, then run the interview below. All questions to Alban are **in German (de-CH, «ss», «du», no exclamation marks)**, short and in kitchen language, never in code terms.

## The interview

Interview the user relentlessly until you reach a shared understanding. Map it as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the frontier of one round together, each question with your recommended answer, then wait for the answers before the next round.

**How to ask:** use the AskUserQuestion tool. Put up to four frontier questions into one call; each question names its topic in a short header, offers two to four concrete options, and lists your recommendation first with «(Empfehlung)» in its label and the reason in its description. Alban can always answer in his own words. If the round has more than four questions, ask the most important four and keep the rest for the next round. Where the tool is not available, write the round as a numbered list:

```
**F1: <Titel>**: <Frage, mit Möglichkeiten>
➡️ Empfehlung: <Antwort>
```

Word each question so «ja» accepts your recommendation.

Each round reshapes the tree: settled decisions push the frontier outward. A question whose answer depends on another question still open in this round belongs to a later round.

**Facts are your job, never Alban's.** When a question needs a fact from the code or the docs (`docs/plan.md`, `docs/intern/ausbau.md`, the ADRs, `docs/fakten.md`, `docs/rettich.md`), find it yourself or dispatch a sub-agent with a fresh context window; only the questions downstream of it wait. **Decisions are Alban's**: put each to him and wait. Always put to him what CLAUDE.md reserves for him: anything that costs money, prices, anything that lets Betriebsdaten leave the device, and bigger deviations from the product. Strategy, prices and comparisons with other products never go into the repo (CLAUDE.md, Arbeitsweise 5).

Questions Randen always needs settled for a new feature (ask them when they are on the frontier): core or Funktion (ADR-0015); what the Ansichten «Einfach» (W19), «Normal» and «Erweitert» show; under which of the five targets it lives and what goes into Einstellungen (ADR-0036); which Betriebsarten it serves; offline behaviour; what happens on iPhone versus iPad.

## Writing it down

As decisions land: glossary terms and ADRs inline via domain-modeling; answers to open decisions in `docs/intern/ausbau.md` (section 8, column «Antwort» with date and, where short, Alban's words) and new wishes in the list of wishes (`docs/intern/auftraege/wuensche-2026-11.md` or its successor), following `ausbau.md` section 9.2.

The session is done when the frontier is empty: every branch visited, nothing silently assumed. Do not act on it until Alban confirms the shared understanding. Then suggest `/to-spec` and `/to-tickets`.
