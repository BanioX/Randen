import { describe, expect, it } from 'vitest';
import { addDays } from '../src';
import { createTestContext, seedKitchen } from '../src/testing';

async function setup() {
  const t = await createTestContext();
  const kitchen = await seedKitchen(t);
  return { t, kitchen, today: t.clock.today(), run: t.useCases, businessId: t.businessId };
}

describe('stock fixes', () => {
  it('F-02: goods found by a count show as count difference in the numbers', async () => {
    const { t, run, businessId, kitchen, today } = await setup();
    await run['stock.count']({
      commandId: t.cmd(),
      businessId,
      countedOn: today,
      lines: [{ lotId: kitchen.lots.flour.id, counted: 3500 }],
      found: [
        // 2 kg onions at 2.20 = 4.40
        { articleId: kitchen.articles.onions.id, areaId: kitchen.areas.dry.id, quantity: 2000 },
      ],
    });
    const overview = await run['numbers.overview']({ businessId, from: today, to: today });
    // 500 g flour × 1.60 = 0.80, found onions 4.40
    expect(overview.current.countGainRappen).toBe(520);
  });

  it('F-03: a count dated back sets the stock of that day and keeps later withdrawals', async () => {
    const { t, run, businessId, kitchen, today } = await setup();
    // 60 eggs received yesterday; 10 used today.
    await run['stock.withdraw']({
      commandId: t.cmd(),
      businessId,
      articleId: kitchen.articles.eggs.id,
      lotId: kitchen.lots.eggs.id,
      quantity: 10,
      purpose: 'kitchen',
    });
    const yesterday = addDays(today, -1);
    const result = await run['stock.count']({
      commandId: t.cmd(),
      businessId,
      countedOn: yesterday,
      lines: [{ lotId: kitchen.lots.eggs.id, counted: 58 }],
    });
    // Yesterday 60 were booked, 58 counted: -2. Today's 10 stay out: 48 are left.
    expect(result.valueDeltaRappen).toBe(-90);
    expect((await t.storage.lots.get(kitchen.lots.eggs.id))?.quantity).toBe(48);
    const count = await t.storage.counts.get(result.countId);
    expect(count?.lines[0]).toMatchObject({ expected: 60, counted: 58 });
  });

  it('F-05: part of a lot that a count increased can be moved', async () => {
    const { t, run, businessId, kitchen } = await setup();
    // 60 eggs were received; 100 counted.
    await run['stock.count']({
      commandId: t.cmd(),
      businessId,
      countedOn: t.clock.today(),
      lines: [{ lotId: kitchen.lots.eggs.id, counted: 100 }],
    });
    const moved = await run['stock.move']({
      commandId: t.cmd(),
      businessId,
      lotId: kitchen.lots.eggs.id,
      areaId: kitchen.areas.dry.id,
      quantity: 90,
    });
    expect((await t.storage.lots.get(moved.lotId))?.quantity).toBe(90);
    expect((await t.storage.lots.get(kitchen.lots.eggs.id))?.quantity).toBe(10);
  });
});
