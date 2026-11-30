# Good and Bad Tests

Quelle: https://github.com/mattpocock/skills, skills/engineering/tdd/tests.md, Commit bbadaa6, MIT, angepasst für Randen am 29.11.2026

## Good tests

**Integration-style**: test through the real interface, here the module's commands and queries on the test kitchen.

```typescript
// GOOD: observable behavior through the contract
test("receiving goods makes the batch available for FEFO", async () => {
  const kitchen = await seedKitchen();
  await kitchen.run("stock.receive", { articleId, quantity: "2.000", useBy: "2026-12-03" });
  const stock = await kitchen.ask("stock.byArticle", { articleId });
  expect(stock.lots[0].useBy).toBe("2026-12-03");
});
```

(Names of helpers are illustrative; use what `packages/core/src/testing` actually exports.)

Characteristics: tests behavior callers care about, uses the public interface only, survives refactors, describes WHAT not HOW, one logical assertion per test.

## Bad tests

```typescript
// BAD: implementation detail
test("receive calls ledger.append", async () => {
  const append = vi.spyOn(ledger, "append");
  await receive(input);
  expect(append).toHaveBeenCalledOnce();
});

// BAD: bypasses the interface
test("receive writes a row", async () => {
  await receive(input);
  expect(await db.stockLots.count()).toBe(1);
});
```

Red flags: mocking internal collaborators, testing private functions, asserting call counts or order, a test that breaks on a refactor without a behavior change, a name that describes HOW.

**Tautological tests**: the expected value restates the implementation.

```typescript
// BAD
const expected = lines.reduce((sum, l) => sum + l.priceRappen, 0);
expect(totalRappen(lines)).toBe(expected);

// GOOD: independent literal, money as integer Rappen
expect(totalRappen([{ priceRappen: 1050 }, { priceRappen: 495 }])).toBe(1545);
```
