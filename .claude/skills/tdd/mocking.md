# When to Mock

Quelle: https://github.com/mattpocock/skills, skills/engineering/tdd/mocking.md, Commit bbadaa6, MIT, angepasst für Randen am 29.11.2026

Mock at **system boundaries** only. In Randen the boundaries are the ports (ADR-0003):

- Storage: use `createMemoryStorage` for core tests and fake-indexeddb for page tests, not hand-written mocks.
- Time and IDs: inject the clock and ID ports with fixed values (pin the date in Europe/Zurich).
- Browser APIs at the edge: camera (with its file-upload fallback), sharing (`ui/share-file.ts`), printing (`ui/print.ts`).

Don't mock your own modules, use cases, domain functions or the Lager-Ledger.

## Designing for mockability

1. **Accept dependencies, don't create them.** Pass ports in through the context, as `create<Name>UseCases(ctx)` already does.
2. **Prefer specific operations over one generic one.** One command or query per operation in `contract.ts` keeps each fake returning one shape, with no conditional logic in test setup.
