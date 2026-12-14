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

  it('F-04: the delivery total is the amount of the delivery note', async () => {
    const { t, run, businessId, kitchen, today } = await setup();
    const area = kitchen.areas.dry.id;
    const result = await run['stock.receive']({
      commandId: t.cmd(),
      businessId,
      receivedOn: today,
      checkOk: true,
      lines: [
        {
          articleId: kitchen.articles.onions.id,
          quantity: 333_000,
          lineTotalRappen: 1001,
          areaId: area,
        },
        {
          articleId: kitchen.articles.flour.id,
          quantity: 777_000,
          lineTotalRappen: 2003,
          areaId: area,
        },
        {
          articleId: kitchen.articles.potatoes.id,
          quantity: 999_000,
          lineTotalRappen: 3007,
          areaId: area,
        },
      ],
    });
    expect(result.totalRappen).toBe(1001 + 2003 + 3007);
    const delivery = await t.storage.deliveries.get(result.deliveryId);
    expect(delivery?.totalRappen).toBe(6011);
    expect(delivery?.lines.map((line) => line.valueRappen)).toEqual([1001, 2003, 3007]);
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

  it('F-04: delivery total, receipt movements and the purchases of Zahlen all say the delivery note amount, and a lot used up sums to nothing', async () => {
    const { t, run, businessId, kitchen, today } = await setup();
    const area = kitchen.areas.dry.id;
    const result = await run['stock.receive']({
      commandId: t.cmd(),
      businessId,
      receivedOn: today,
      checkOk: true,
      lines: [
        {
          articleId: kitchen.articles.onions.id,
          quantity: 333_000,
          lineTotalRappen: 1001,
          areaId: area,
        },
        {
          articleId: kitchen.articles.flour.id,
          quantity: 777_000,
          lineTotalRappen: 2003,
          areaId: area,
        },
        {
          articleId: kitchen.articles.potatoes.id,
          quantity: 999_000,
          lineTotalRappen: 3007,
          areaId: area,
        },
      ],
    });
    const movements = () => t.storage.movements.ofBusiness(businessId);
    const receipts = (await movements()).filter((movement) =>
      result.lotIds.includes(movement.lotId),
    );
    expect(receipts.map((movement) => movement.valueRappen)).toEqual([1001, 2003, 3007]);
    expect(result.totalRappen).toBe(6011);
    const overview = await run['numbers.overview']({ businessId, from: today, to: today });
    // The seed lots were received yesterday: only this delivery lies in the period.
    expect(overview.current.purchasesRappen).toBe(6011);
    // Use every lot up, in two steps: the rounding lands in the last consumption.
    for (const [index, lotId] of result.lotIds.entries()) {
      const lot = await t.storage.lots.get(lotId);
      const articleId = lot?.articleId;
      if (lot === undefined || articleId === undefined) {
        throw new Error('lot missing');
      }
      await run['stock.withdraw']({
        commandId: t.cmd(),
        businessId,
        articleId,
        lotId,
        quantity: 1000,
        purpose: 'kitchen',
      });
      await run['stock.withdraw']({
        commandId: t.cmd(),
        businessId,
        articleId,
        lotId,
        quantity: lot.quantity - 1000,
        purpose: 'kitchen',
      });
      const own = (await movements()).filter((movement) => movement.lotId === lotId);
      expect(
        own.reduce((sum, movement) => sum + movement.valueRappen, 0),
        String(index),
      ).toBe(0);
    }
  });

  it('F-03: a count dated back that later withdrawals exceed leaves the lot at 0 and says so', async () => {
    const { t, run, businessId, kitchen, today } = await setup();
    // 60 eggs; 55 taken today, 5 left. Counted yesterday: 40, so 20 less, but only 5 are there.
    await run['stock.withdraw']({
      commandId: t.cmd(),
      businessId,
      articleId: kitchen.articles.eggs.id,
      lotId: kitchen.lots.eggs.id,
      quantity: 55,
      purpose: 'kitchen',
    });
    const result = await run['stock.count']({
      commandId: t.cmd(),
      businessId,
      countedOn: addDays(today, -1),
      lines: [{ lotId: kitchen.lots.eggs.id, counted: 40 }],
    });
    expect(result.limitedLotIds).toEqual([kitchen.lots.eggs.id]);
    expect(await t.storage.lots.get(kitchen.lots.eggs.id)).toMatchObject({ quantity: 0 });
    const count = await t.storage.counts.get(result.countId);
    expect(count?.lines[0]).toMatchObject({ expected: 60, counted: 40 });
  });
});
