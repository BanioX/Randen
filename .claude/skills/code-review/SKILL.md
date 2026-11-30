---
name: code-review
description: "Review the changes since a fixed point (commit, branch, tag or merge-base) on two axes: Standards (does the code follow Randen's documented rules?) and Spec (does it do what the spec or work package asked for?). Runs both in parallel sub-agents. Use when the user wants to review a branch, a PR or work in progress, or asks to \"review since X\"."
---

Quelle: https://github.com/mattpocock/skills, skills/engineering/code-review/SKILL.md, Commit bbadaa6, MIT, angepasst für Randen am 29.11.2026

Two-axis review of the diff between `HEAD` and a fixed point:

- **Standards**: does the code follow Randen's documented rules?
- **Spec**: does it faithfully implement the spec or work package?

Both axes run as **parallel sub-agents**, each started with a fresh context window, so neither pollutes the other. This skill only reads; it changes no files and runs no git command that writes.

## Process

### 1. Pin the fixed point

Use what the user named (SHA, branch, `main`, `HEAD~5`); if nothing, ask. Capture `git diff <fixed-point>...HEAD` and `git log <fixed-point>..HEAD --oneline`. Confirm with `git rev-parse <fixed-point>` that it resolves and the diff is non-empty before spawning anything.

### 2. Identify the spec source

In order: a path the user passed; a spec under `docs/intern/spezifikationen/` or the PRD under `docs/intern/` matching the change; the work package (AP-…) and its tasks in `docs/intern/ausbau.md` named in commits or the branch; an ADR the commits name. If none is found, ask; if there is none, the Spec axis reports «keine Spezifikation».

### 3. Identify the standards sources

Always: `CLAUDE.md` (hard rules, Definition of Done), `AGENTS.md` (layers, module shape, kit rules), `docs/regeln.md` (including section J, the ten checkpoints for every screen, ADR-0036), `docs/design.md` and `docs/ui-kit.md` for UI, `docs/lernbuch.md`, and the ADRs the diff touches. Checks the review must make explicitly where the diff applies:

- money integer in Rappen; stock only via the Lager-Ledger; computed values never stored; dates as `YYYY-MM-DD` in Europe/Zurich
- `packages/core` free of browser APIs; UI only through `useQuery`/`useCommand`; features never import `data/` or Dexie; links only via `paths`
- texts only in `messages.ts`, de-CH with «du» and «ss», no exclamation marks; no real names of people or companies in fixtures, demo data or commits
- five targets in every frame and settings top right (ADR-0036); new entries behind `useModule`, analyses behind `useDetailed`; consider the planned Ansicht «Einfach» (W19)
- `busy` not `disabled` for running actions; `today` vs `danger` tones not swapped; 44 px targets, no field under 16 px, light and dark
- motion respects «Bewegung reduzieren» (`prefers-reduced-motion`)
- new side effects in `docs/nebenwirkungen.md`, shortcuts in `docs/schulden.md`, new terms in `docs/glossar.md`; nothing leaves the device (ADR-0006); new dependencies free, maintained, permissive licence

On top, the Standards axis carries this **smell baseline** (Fowler, _Refactoring_, ch. 3). The repo's rules always win, and every smell is a judgement call, never a hard violation; skip what lint or typecheck already enforce:

- **Mysterious Name** → rename; if no honest name comes, the design is murky.
- **Duplicated Code** → extract the shared shape (in Randen: often into `domain/`).
- **Feature Envy** → move the function onto the data it envies.
- **Data Clumps** → bundle the travelling fields into one type.
- **Primitive Obsession** → give the domain concept its own small type (Rappen, Kalendertag, Menge).
- **Repeated Switches** → one shared map or polymorphism.
- **Shotgun Surgery** → gather what changes together into one module.
- **Divergent Change** → split so each module changes for one reason.
- **Speculative Generality** → delete what the spec does not need.
- **Message Chains** → hide the walk behind one function.
- **Middle Man** → call the real target directly.
- **Refused Bequest** → composition instead of inheritance.

### 4. Spawn both sub-agents in parallel

**Standards prompt:** the diff command and commit list, the list of source files from step 3, the smell baseline pasted in full, and the brief: "Report per file/hunk (a) every violation of a documented rule, citing file and rule, and (b) any baseline smell, naming it and quoting the hunk. Separate hard violations from judgement calls. Skip what tooling enforces. Under 400 words."

**Spec prompt:** the diff command and commit list, the spec path or contents, and the brief: "Report (a) requirements missing or partial, (b) behaviour not asked for (scope creep), (c) requirements that look implemented but wrong. Quote the spec line for each. Under 400 words."

### 5. Aggregate

Present the two reports under `## Standards` and `## Spec`, verbatim or lightly cleaned. Do **not** merge or rerank across axes. End with one line: number of findings per axis and the worst issue within each. If the user wants the review as a document, write it in German.

## Why two axes

Code can follow every rule and build the wrong thing, or build exactly the right thing and break the rules. Reporting them separately stops one from masking the other.
