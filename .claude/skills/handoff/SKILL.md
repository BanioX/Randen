---
name: handoff
description: Compact the current session into a handoff note (Übergabe) so the next session can pick up the work.
argument-hint: "Wofür wird die nächste Sitzung gebraucht?"
disable-model-invocation: true
---

Quelle: https://github.com/mattpocock/skills, skills/productivity/handoff/SKILL.md, Commit bbadaa6, MIT, angepasst für Randen am 29.11.2026

Write a handoff note summarising the current session so a fresh session can continue the work. Sessions of Randen run in cloud containers that restart often and lose the temporary directory, so the note must survive in a place the next session finds.

**Where:** by default `docs/intern/uebergabe/YYYY-MM-DD-<thema>.md` in the repo, so it travels with the next green push (CLAUDE.md, Arbeitsweise 10). Only if the user asks for a note that must not be committed, write it to the session's scratchpad directory and say that it is lost when the container restarts. The repo is public: no secrets, no prices, no comparisons with other products, no personal data, no real names of people or companies. Redact anything sensitive as `<REDACTED>`.

**Language:** German (de-CH, «ss»), short, written for an agent that was not here.

**Content:**

1. **Ziel:** what the work is for, in one or two sentences, with the package (AP-…) or spec it belongs to.
2. **Stand:** what is done (commits, PRs), what is in progress, the last result of `pnpm check` (line `ALL=`) and `pnpm e2e`.
3. **Nächster Schritt:** the very next action, concrete enough to start without asking.
4. **Offen bei Alban:** decisions waiting for him, each with the recommendation.
5. **Fallen:** what went wrong or surprised, and what not to try again.
6. **Empfohlene Skills:** which skills the next session should call the Skill tool for (for example "tdd", "code-review", "review-animations").

Do not duplicate what other artifacts already hold (specs, `docs/intern/ausbau.md`, ADRs, `docs/plan.md`, commits, diffs): point to them by path. When the note is used up, the next session deletes it in its own commit; lasting lessons move to `docs/lernbuch.md`, shortcuts to `docs/schulden.md`.

If the user passed arguments, treat them as the focus of the next session and tailor the note to it.
