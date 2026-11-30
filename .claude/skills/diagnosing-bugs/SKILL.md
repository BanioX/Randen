---
name: diagnosing-bugs
description: Diagnosis loop for hard bugs and performance regressions in Randen. Use when the user says "diagnose"/"debug this", or reports something broken, throwing, failing or slow.
---

Quelle: https://github.com/mattpocock/skills, skills/engineering/diagnosing-bugs/SKILL.md, Commit bbadaa6, MIT, angepasst für Randen am 29.11.2026

# Diagnosing Bugs

A discipline for hard bugs. Skip phases only when explicitly justified.

First read `docs/fehler.md` (the bug may be known) and `docs/lernbuch.md`, then `docs/glossar.md` and the ADRs of the area.

## Redact

Redact every secret and every personal or business detail (names, addresses, prices of a real Betrieb) as `<REDACTED>` in what you show. Captured data from a real device stays on that device unless Alban says otherwise (ADR-0006).

## Phase 1: Build a feedback loop

**This is the skill.** With a **tight** pass/fail signal that goes **red** on _this_ bug you will find the cause. Without one, no amount of staring at code helps. Be aggressive and creative here.

Ways to build one, roughly in this order:

1. **Failing test** at the seam that reaches the bug: a core test on the test kitchen (`seedKitchen`, `createMemoryStorage`), a page test with `renderApp`, or a Playwright test in `apps/web/e2e`.
2. **Headless browser script** with Playwright that drives the UI and asserts on DOM, console or stored state (set `PW_CHROMIUM_EXECUTABLE`, port via `E2E_PORT`).
3. **Replay a captured state**: an exported Sicherung (backup) with redacted content, imported into a test.
4. **Throwaway harness** calling one use case with fixed ports.
5. **Property / fuzz loop** for "sometimes wrong output" (units, rounding, dates around midnight in Europe/Zurich).
6. **Bisection harness** with `git bisect run` when the bug appeared between two known commits.
7. **Differential loop**: same input through old and new version, diff the outputs.
8. **Human in the loop**, last resort: when only Alban's iPhone or iPad shows it, ask him for exact steps and observations with the AskUserQuestion tool (questions in German), one structured round at a time, and turn his answers into an automated loop as soon as possible.

### Tighten the loop

Make it faster (narrow the test scope), sharper (assert the exact symptom), and deterministic (pin the clock, IDs and time zone). A 2-second deterministic loop beats a 30-second flaky one.

### Non-deterministic bugs

Raise the reproduction rate until it is debuggable: loop the trigger 100×, add stress, narrow timing windows.

### When you cannot build a loop

Stop and say so. List what you tried and ask for access, a redacted artifact, or permission for temporary instrumentation. Do not hypothesise without a loop.

### Completion criterion

One command you have **already run** (show it and its redacted output) that is red-capable on the user's exact symptom, deterministic, fast and runnable unattended. No such command, no Phase 2.

## Phase 2: Reproduce and minimise

Confirm the loop shows the failure the **user** described, reproducibly, with the exact symptom captured. Then cut inputs, data and steps one at a time until every remaining element is load-bearing.

## Phase 3: Hypothesise

Write **3–5 ranked, falsifiable hypotheses** before testing any: "If <X> is the cause, then <changing Y> makes the bug disappear." Show the list to the user before testing; don't block on it if they are away.

## Phase 4: Instrument

One probe per prediction, one variable at a time. Prefer the debugger, then targeted logs at boundaries. Tag every debug log with a unique prefix such as `[DEBUG-a4f2]`. For performance regressions measure first (`performance.now()`, the Performance panel), then bisect.

## Phase 5: Fix and regression test

Write the regression test **before the fix**, at a seam that exercises the real bug pattern. If no correct seam exists, that is a finding: note it. Watch it fail, apply the fix, watch it pass, re-run the Phase 1 loop on the original scenario.

## Phase 6: Cleanup

- [ ] Original repro no longer reproduces
- [ ] Regression test passes (or the missing seam is documented)
- [ ] All `[DEBUG-...]` logs removed (grep the prefix)
- [ ] Throwaway harnesses deleted
- [ ] `pnpm check` ALL=GREEN, `pnpm e2e` green for the flow
- [ ] If the bug was in `docs/fehler.md`, strike it there with the commit; the lesson goes into `docs/lernbuch.md` (in German)
- [ ] The cause that proved right stands in the commit message and the PR («Was, Warum, Wie getestet»)
