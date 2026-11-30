---
name: tdd
description: Test-driven development for Randen. Use when the user wants to build features or fix bugs test-first, mentions "red-green-refactor", or wants integration tests.
---

Quelle: https://github.com/mattpocock/skills, skills/engineering/tdd/SKILL.md, Commit bbadaa6, MIT, angepasst für Randen am 29.11.2026

# Test-Driven Development

TDD is the red → green loop. This skill is the reference that makes that loop produce tests worth keeping: what a good test is, where tests go, the anti-patterns, and the rules of the loop. Every section applies on every cycle.

When exploring the codebase, read `docs/glossar.md` so test names and interface vocabulary match the domain language, and respect the ADRs in the area. Test names may be English; any UI text a test asserts comes from the feature's `messages.ts`, never retyped.

## What a good test is

Tests verify behavior through public interfaces, not implementation details. Code can change entirely; tests shouldn't. A good test reads like a specification ("Wareneingang creates a Charge with its Verbrauchsdatum") and survives refactors.

See [tests.md](tests.md) for examples and [mocking.md](mocking.md) for mocking guidelines.

## Seams: where tests go

A **seam** is the public boundary you test at. In Randen the seams are, from highest to lowest:

1. **Contract seam:** a module's commands and queries, run against the test kitchen (`seedKitchen` from `packages/core/src/testing`) on `createMemoryStorage`. Most logic is tested here.
2. **Domain seam:** pure functions in `packages/core/src/domain` (costing, allergens, expiry, FEFO, units and prices).
3. **Page seam:** a page rendered with `renderApp` on fake-indexeddb, asserting what the person sees and can do.
4. **Flow seam:** Playwright in `apps/web/e2e`, with axe.

**Test only at pre-agreed seams.** Before writing any test, write down the seams under test and confirm them with the user, each with a one-line note on what it catches and what it misses.

## Randen's hard rules, as tests

Where the change touches them, a test pins them: money is an integer in Rappen (ADR-0004); stock changes only through the Lager-Ledger and each change writes a Lagerbewegung (ADR-0007); allergens, diet, origin, Wareneinsatz and Marge are computed, never stored, and a missing price or ingredient is reported, not hidden (ADR-0008); calendar days as `YYYY-MM-DD` in Europe/Zurich; nothing past its Verbrauchsdatum is ever used. `packages/core` stays free of browser APIs (the typecheck enforces it).

## Anti-patterns

- **Implementation-coupled**: mocks internal collaborators, tests private functions, or verifies through a side channel (reading Dexie tables instead of calling the query). The tell: the test breaks on a refactor although behavior hasn't changed.
- **Tautological**: the assertion recomputes the expected value the way the code does, so it can never disagree. Expected values come from an independent source: a known literal, a worked example, `docs/fakten.md`.
- **Horizontal slicing**: writing all tests first, then all implementation. Work in **vertical slices**: one test → one implementation → repeat, each test a **tracer bullet** that responds to what the last cycle taught you.

## Rules of the loop

- **Red before green.** Write the failing test, watch it fail for the right reason, then write only enough code to pass it.
- **One slice at a time.** One seam, one test, one minimal implementation per cycle.
- **Run often:** the single test file during the loop, `pnpm typecheck` regularly, and `pnpm check` (read the line `ALL=`) plus `pnpm e2e` at the end.
- **Refactoring is not part of the loop.** It belongs to the review stage (call the Skill tool with "code-review").
