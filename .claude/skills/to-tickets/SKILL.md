---
name: to-tickets
description: Break a spec, plan or the current conversation into tracer-bullet tasks (Aufgaben) of a work package in docs/intern/ausbau.md, each declaring which tasks block it.
disable-model-invocation: true
---

Quelle: https://github.com/mattpocock/skills, skills/engineering/to-tickets/SKILL.md, Commit bbadaa6, MIT, angepasst für Randen am 29.11.2026

# To Tickets

Break a plan, spec, or conversation into a set of **tasks**: tracer-bullet vertical slices, each declaring the tasks that **block** it. Randen has no issue tracker: tasks live in the work package (AP-…) of `docs/intern/ausbau.md`. Each task becomes one PR (CLAUDE.md, Arbeitsweise 2).

## Process

### 1. Gather context

Work from what is in the conversation. If the user passes a spec path (`docs/intern/spezifikationen/…`) or a package (AP-…), read it in full, together with its «Braucht» line and the decisions in section 8 of `ausbau.md`.

### 2. Explore the codebase (optional)

If you have not explored the code yet, do so. Task titles use the vocabulary of `docs/glossar.md` and respect the ADRs in the area. Look for prefactoring that makes the change easy: "Make the change easy, then make the easy change."

### 3. Draft vertical slices

<vertical-slice-rules>

- Each slice cuts a narrow but COMPLETE path through every layer: model and contract in `packages/core`, use case, Dexie storage, page with texts in `messages.ts`, tests. Vertical, NOT a horizontal slice of one layer.
- A finished slice is demoable or verifiable on its own and ends with `pnpm check` on ALL=GREEN; a visible slice also brings `pnpm preview:shots` for Alban.
- Each slice fits in a single fresh context window.
- Prefactoring comes first.

</vertical-slice-rules>

Give each task its **blocking edges**: the other tasks (or packages) that must be done first. A task with no blockers can start immediately.

**Wide refactors are the exception to vertical slicing.** A **wide refactor** is one mechanical change (rename a field, retype a shared symbol) whose blast radius fans across the codebase, so no vertical slice can land green. Sequence it as **expand–contract**: first add the new form beside the old, then migrate call sites in batches (per module, per package), each batch its own task blocked by the expand and green on its own, then delete the old form in a task blocked by every batch. Dexie schema changes always go through a migration with a test.

### 4. Quiz the user

Present the breakdown as a numbered list. For each task show:

- **Titel**: short, in German
- **Blockiert durch**: which tasks gate it
- **Liefert**: the end-to-end behaviour it makes work

Ask: Does the granularity feel right? Are the blocking edges correct? Should any tasks be merged or split? Iterate until the user approves.

### 5. Write the tasks into the package

Write the approved tasks **in German** into the package's section of `docs/intern/ausbau.md`, under a heading «Aufgaben», numbered in dependency order (blockers first), one block per task with the template below. Follow the update rules in section 9.2 of `ausbau.md` (status table 9.1, decisions, contradictions K-…). A whole new package takes the next free number named there.

Work the **frontier**: any task whose blockers are all done. Do NOT change the scope of other packages; name conflicts as a contradiction in section 6.

<task-template>

#### AP-<n>.<NN>: <Titel>

**Liefert:** das Verhalten von Anfang bis Ende, aus Sicht der Küche.

**Blockiert durch:** <Nummern oder Pakete>, oder «nichts».

**Stand:** offen

- [ ] Akzeptanzkriterium 1
- [ ] Akzeptanzkriterium 2
- [ ] `pnpm check` ALL=GREEN, E2E für den Flow

</task-template>

Avoid file paths and code snippets in tasks: they go stale. Exception: a snippet from a prototype that encodes a decision more precisely than prose (state machine, schema, type shape), trimmed to the decision.
