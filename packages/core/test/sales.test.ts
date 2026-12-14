import { describe, expect, it } from 'vitest';
import { ArticleSchema, CommandError, localDate, RecipeSchema, type Id } from '../src';
import { createTestContext, seedKitchen } from '../src/testing';

async function setup(today = '2026-11-14') {
  const t = await createTestContext({ today });
  const kitchen = await seedKitchen(t);
  return { t, kitchen, run: t.useCases, businessId: t.businessId };
}

type Setup = Awaited<ReturnType<typeof setup>>;

/** A dish whose only ingredient has no price: its cost is incomplete. */
async function unpricedDish({ t, businessId }: Setup, name = 'Rösti'): Promise<Id> {
  const now = t.clock.now();
  const article = ArticleSchema.parse({
    id: t.ids.next(),
    businessId,
    createdAt: now,
    updatedAt: now,
    name: 'Rösti-Mischung',
    categoryId: 'dry',
    unit: 'g',
    kind: 'purchased',
    pricePer1000: 0,
    yieldBps: 10_000,
    allergens: [],
    traces: [],
    diet: 'vegan',
    dateKind: 'best_before',
    active: true,
  });
  await t.storage.articles.add(article);
  const recipe = RecipeSchema.parse({
    id: t.ids.next(),
    businessId,
    createdAt: now,
    updatedAt: now,
    name,
    kind: 'dish',
    course: 'main',
    portions: 1,
    ingredients: [{ articleId: article.id, quantity: 200 }],
    steps: [],
    priceRappen: 1800,
    vatBps: 810,
    extraAllergens: [],
    extraTraces: [],
    labels: [],
    active: true,
  });
  await t.storage.recipes.add(recipe);
  return recipe.id;
}

describe('sales.record', () => {
  it('records a sale of a dish with the VAT rate of the dish and writes an event', async () => {
    const s = await setup();
    const { t, kitchen, run, businessId } = s;
    const { sale } = await run['sales.record']({
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      recipeId: kitchen.recipes.salmonDish.id,
      portions: 3,
      unitPriceRappen: 3400,
    });
    expect(sale).toMatchObject({
      recipeId: kitchen.recipes.salmonDish.id,
      name: 'Lachs mit Rahmsauce',
      portions: 3,
      grossRappen: 10_200,
      unitPriceRappen: 3400,
      vatBps: 810,
      netRappen: 9436,
    });
    const rows = await t.storage.sales.ofBusiness(businessId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ bookedStock: false, grossRappen: 10_200 });
    const events = await t.storage.events.ofBusiness(businessId);
    expect(events.map((event) => event.type)).toContain('sale.recorded');
  });

  it('records revenue without a dish under a label, with the default VAT of the business', async () => {
    const { t, run, businessId } = await setup();
    const { sale } = await run['sales.record']({
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      label: 'Getränke',
      portions: 1,
      unitPriceRappen: 25_000,
    });
    expect(sale).toMatchObject({ name: 'Getränke', label: 'Getränke', grossRappen: 25_000 });
    expect(sale.recipeId).toBeUndefined();
    expect(sale.vatBps).toBeGreaterThan(0);
  });

  it('is harmless to repeat with the same commandId', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const input = {
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      recipeId: kitchen.recipes.salmonDish.id,
      portions: 1,
      unitPriceRappen: 3400,
    };
    await run['sales.record'](input);
    await run['sales.record'](input);
    expect(await t.storage.sales.ofBusiness(businessId)).toHaveLength(1);
  });

  it('does not touch the stock: a sale is no consumption', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const before = (await t.storage.movements.ofBusiness(businessId)).length;
    await run['sales.record']({
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      recipeId: kitchen.recipes.entrecoteDish.id,
      portions: 5,
      unitPriceRappen: 4200,
    });
    expect(await t.storage.movements.ofBusiness(businessId)).toHaveLength(before);
  });

  it('refuses a component, an unknown dish, and neither or both of dish and label', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const base = {
      businessId,
      soldOn: localDate('2026-11-14'),
      portions: 1,
      unitPriceRappen: 100,
    };
    const code = async (input: Parameters<(typeof run)['sales.record']>[0]) =>
      run['sales.record'](input).then(
        () => 'ok',
        (error: unknown) => (error instanceof CommandError ? error.code : 'other'),
      );
    expect(await code({ ...base, commandId: t.cmd(), recipeId: kitchen.recipes.jus.id })).toBe(
      'invalid',
    );
    expect(await code({ ...base, commandId: t.cmd(), recipeId: t.ids.next() })).toBe('not_found');
    expect(await code({ ...base, commandId: t.cmd() })).toBe('invalid');
    expect(
      await code({
        ...base,
        commandId: t.cmd(),
        recipeId: kitchen.recipes.salmonDish.id,
        label: 'Getränke',
      }),
    ).toBe('invalid');
  });
});

describe('sales.update and sales.remove', () => {
  it('replaces the fields of a sale, switches from dish to label and writes an event', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const { sale } = await run['sales.record']({
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      recipeId: kitchen.recipes.salmonDish.id,
      portions: 2,
      unitPriceRappen: 3400,
    });
    const changed = await run['sales.update']({
      commandId: t.cmd(),
      businessId,
      saleId: sale.id,
      soldOn: localDate('2026-11-13'),
      recipeId: kitchen.recipes.salmonDish.id,
      portions: 4,
      unitPriceRappen: 3000,
    });
    expect(changed.sale).toMatchObject({ soldOn: '2026-11-13', portions: 4, grossRappen: 12_000 });
    const switched = await run['sales.update']({
      commandId: t.cmd(),
      businessId,
      saleId: sale.id,
      soldOn: localDate('2026-11-13'),
      label: 'Bankett',
      portions: 1,
      unitPriceRappen: 50_000,
    });
    expect(switched.sale.recipeId).toBeUndefined();
    expect(switched.sale.name).toBe('Bankett');
    const types = (await t.storage.events.ofBusiness(businessId)).map((event) => event.type);
    expect(types).toContain('sale.updated');
  });

  it('refuses to change a sale that does not exist or was removed', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const { sale } = await run['sales.record']({
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      recipeId: kitchen.recipes.salmonDish.id,
      portions: 1,
      unitPriceRappen: 3400,
    });
    await run['sales.remove']({ commandId: t.cmd(), businessId, saleId: sale.id });
    await expect(
      run['sales.update']({
        commandId: t.cmd(),
        businessId,
        saleId: sale.id,
        soldOn: localDate('2026-11-14'),
        recipeId: kitchen.recipes.salmonDish.id,
        portions: 1,
        unitPriceRappen: 3400,
      }),
    ).rejects.toMatchObject({ code: 'not_found' });
    await expect(
      run['sales.remove']({ commandId: t.cmd(), businessId, saleId: sale.id }),
    ).rejects.toMatchObject({ code: 'not_found' });
  });

  it('removes a sale softly: the row stays, the day no longer lists it, an event is written', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const { sale } = await run['sales.record']({
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      recipeId: kitchen.recipes.salmonDish.id,
      portions: 1,
      unitPriceRappen: 3400,
    });
    await run['sales.remove']({ commandId: t.cmd(), businessId, saleId: sale.id });
    const row = await t.storage.sales.get(sale.id);
    expect(row?.deletedAt).toBeDefined();
    const day = await run['sales.day']({ businessId, day: localDate('2026-11-14') });
    expect(day.sales).toEqual([]);
    expect(day.totals).toMatchObject({ count: 0, grossRappen: 0 });
    const types = (await t.storage.events.ofBusiness(businessId)).map((event) => event.type);
    expect(types).toContain('sale.removed');
  });
});

describe('a sale of another business and exact lines', () => {
  it('is not found when another business changes or removes it', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const { sale } = await run['sales.record']({
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      recipeId: kitchen.recipes.salmonDish.id,
      portions: 1,
      unitPriceRappen: 3400,
    });
    const other = await createTestContext({
      storage: t.storage,
      today: '2026-11-14',
      idStart: 50_000,
    });
    await expect(
      other.useCases['sales.remove']({
        commandId: other.cmd(),
        businessId: other.businessId,
        saleId: sale.id,
      }),
    ).rejects.toMatchObject({ code: 'not_found' });
    await expect(
      other.useCases['sales.update']({
        commandId: other.cmd(),
        businessId: other.businessId,
        saleId: sale.id,
        soldOn: localDate('2026-11-14'),
        label: 'Fremd',
        portions: 1,
        unitPriceRappen: 100,
      }),
    ).rejects.toMatchObject({ code: 'not_found' });
    expect((await t.storage.sales.get(sale.id))?.deletedAt).toBeUndefined();
  });

  it('keeps a line that does not divide evenly when it is sent back as it is', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const { sale } = await run['sales.record']({
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      recipeId: kitchen.recipes.salmonDish.id,
      portions: 3,
      grossRappen: 10_001,
    });
    expect(sale.grossRappen).toBe(10_001);
    const again = await run['sales.update']({
      commandId: t.cmd(),
      businessId,
      saleId: sale.id,
      soldOn: sale.soldOn,
      recipeId: kitchen.recipes.salmonDish.id,
      portions: 3,
      grossRappen: sale.grossRappen,
    });
    expect(again.sale.grossRappen).toBe(10_001);
  });

  it('asks for a price when neither a price per portion nor the line is given', async () => {
    const { t, kitchen, run, businessId } = await setup();
    await expect(
      run['sales.record']({
        commandId: t.cmd(),
        businessId,
        soldOn: localDate('2026-11-14'),
        recipeId: kitchen.recipes.salmonDish.id,
        portions: 1,
      }),
    ).rejects.toMatchObject({ code: 'invalid' });
  });
});

describe('sales.day and sales.list', () => {
  it('lists the sales of one day with totals, and of a period', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const sell = (day: string, recipeId: Id, portions: number, price: number) =>
      run['sales.record']({
        commandId: t.cmd(),
        businessId,
        soldOn: localDate(day),
        recipeId,
        portions,
        unitPriceRappen: price,
      });
    await sell('2026-11-14', kitchen.recipes.salmonDish.id, 2, 3400);
    await sell('2026-11-14', kitchen.recipes.entrecoteDish.id, 1, 4200);
    await sell('2026-11-13', kitchen.recipes.salmonDish.id, 5, 3400);
    const day = await run['sales.day']({ businessId, day: localDate('2026-11-14') });
    expect(day.sales).toHaveLength(2);
    expect(day.totals).toMatchObject({ count: 2, portions: 3, grossRappen: 11_000 });
    const period = await run['sales.list']({
      businessId,
      from: localDate('2026-11-13'),
      to: localDate('2026-11-14'),
    });
    expect(period.sales).toHaveLength(3);
    expect(period.sales[0]?.soldOn).toBe('2026-11-13');
    expect(period.totals.portions).toBe(8);
  });

  it('refuses a period that ends before it starts', async () => {
    const { run, businessId } = await setup();
    await expect(
      run['sales.list']({
        businessId,
        from: localDate('2026-11-14'),
        to: localDate('2026-11-01'),
      }),
    ).rejects.toMatchObject({ code: 'invalid' });
  });
});

describe('sales.margins', () => {
  it('computes revenue net of VAT, cost of goods and contribution per dish', async () => {
    const { t, kitchen, run, businessId } = await setup();
    await run['sales.record']({
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      recipeId: kitchen.recipes.salmonDish.id,
      portions: 4,
      unitPriceRappen: 3400,
    });
    const result = await run['sales.margins']({
      businessId,
      from: localDate('2026-11-01'),
      to: localDate('2026-11-30'),
    });
    expect(result.dishes).toHaveLength(1);
    const [dish] = result.dishes;
    expect(dish).toMatchObject({
      name: 'Lachs mit Rahmsauce',
      portions: 4,
      grossRappen: 13_600,
      netRevenueRappen: 12_581,
      missingPrices: [],
    });
    expect(dish?.costRappen).toBeGreaterThan(0);
    expect(dish?.marginRappen).toBe(12_581 - (dish?.costRappen ?? 0));
    expect(dish?.foodCostBps).toBeGreaterThan(0);
    expect(result.totals.incompleteDishes).toBe(0);
    expect(result.totals.complete.marginRappen).toBe(dish?.marginRappen);
  });

  it('gives no cost and no margin while an ingredient has no price, and names it', async () => {
    const s = await setup();
    const { t, run, businessId } = s;
    const recipeId = await unpricedDish(s);
    await run['sales.record']({
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      recipeId,
      portions: 3,
      unitPriceRappen: 1800,
    });
    const result = await run['sales.margins']({
      businessId,
      from: localDate('2026-11-14'),
      to: localDate('2026-11-14'),
    });
    const [dish] = result.dishes;
    expect(dish?.netRevenueRappen).toBe(4995);
    expect(dish?.costRappen).toBeUndefined();
    expect(dish?.marginRappen).toBeUndefined();
    expect(dish?.marginPerPortionRappen).toBeUndefined();
    expect(dish?.foodCostBps).toBeUndefined();
    expect(dish?.missingPrices.map((missing) => missing.name)).toEqual(['Rösti-Mischung']);
    expect(result.totals.incompleteDishes).toBe(1);
    expect(result.totals.complete.marginRappen).toBe(0);
    expect(result.totals.netRevenueRappen).toBe(4995);
  });

  it('counts revenue without a dish in the revenue and in no margin', async () => {
    const { t, run, businessId } = await setup();
    await run['sales.record']({
      commandId: t.cmd(),
      businessId,
      soldOn: localDate('2026-11-14'),
      label: 'Getränke',
      portions: 1,
      unitPriceRappen: 10_810,
    });
    const result = await run['sales.margins']({
      businessId,
      from: localDate('2026-11-14'),
      to: localDate('2026-11-14'),
    });
    expect(result.dishes).toEqual([]);
    expect(result.withoutDish).toMatchObject({ count: 1 });
    expect(result.totals.netRevenueRappen).toBe(result.withoutDish.netRevenueRappen);
  });

  it('is empty without sales', async () => {
    const { run, businessId } = await setup();
    const result = await run['sales.margins']({
      businessId,
      from: localDate('2026-11-01'),
      to: localDate('2026-11-30'),
    });
    expect(result.dishes).toEqual([]);
    expect(result.totals.netRevenueRappen).toBe(0);
  });

  it('ignores sales outside the period and removed sales', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const sell = (day: string) =>
      run['sales.record']({
        commandId: t.cmd(),
        businessId,
        soldOn: localDate(day),
        recipeId: kitchen.recipes.salmonDish.id,
        portions: 1,
        unitPriceRappen: 3400,
      });
    await sell('2026-10-31');
    const removed = await sell('2026-11-05');
    await sell('2026-11-06');
    await run['sales.remove']({ commandId: t.cmd(), businessId, saleId: removed.sale.id });
    const result = await run['sales.margins']({
      businessId,
      from: localDate('2026-11-01'),
      to: localDate('2026-11-30'),
    });
    expect(result.dishes[0]?.portions).toBe(1);
  });
});

describe('sales.menuEngineering', () => {
  it('classifies the dishes sold with the rule of the domain', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const sell = (recipeId: Id, portions: number, price: number) =>
      run['sales.record']({
        commandId: t.cmd(),
        businessId,
        soldOn: localDate('2026-11-14'),
        recipeId,
        portions,
        unitPriceRappen: price,
      });
    await sell(kitchen.recipes.salmonDish.id, 30, 3400);
    await sell(kitchen.recipes.entrecoteDish.id, 2, 4200);
    const result = await run['sales.menuEngineering']({
      businessId,
      from: localDate('2026-11-01'),
      to: localDate('2026-11-30'),
    });
    expect(result.items).toHaveLength(2);
    expect(result.totalSold).toBe(32);
    const salmon = result.items.find((item) => item.name === 'Lachs mit Rahmsauce');
    const entrecote = result.items.find((item) => item.name.startsWith('Entrecôte'));
    expect(salmon?.popular).toBe(true);
    expect(entrecote?.popular).toBe(false);
    expect(salmon?.shareBps).toBe(9375);
    expect(result.withoutCost).toEqual([]);
  });

  it('names a dish with an incomplete cost instead of classifying it', async () => {
    const s = await setup();
    const { t, kitchen, run, businessId } = s;
    const recipeId = await unpricedDish(s);
    for (const [id, price] of [
      [recipeId, 1800],
      [kitchen.recipes.salmonDish.id, 3400],
    ] as const) {
      await run['sales.record']({
        commandId: t.cmd(),
        businessId,
        soldOn: localDate('2026-11-14'),
        recipeId: id,
        portions: 2,
        unitPriceRappen: price,
      });
    }
    const result = await run['sales.menuEngineering']({
      businessId,
      from: localDate('2026-11-14'),
      to: localDate('2026-11-14'),
    });
    expect(result.items.map((item) => item.name)).toEqual(['Lachs mit Rahmsauce']);
    expect(result.withoutCost).toHaveLength(1);
    expect(result.withoutCost[0]?.missingPrices[0]?.name).toBe('Rösti-Mischung');
  });

  it('is empty without sales', async () => {
    const { run, businessId } = await setup();
    const result = await run['sales.menuEngineering']({
      businessId,
      from: localDate('2026-11-01'),
      to: localDate('2026-11-30'),
    });
    expect(result).toMatchObject({ items: [], totalSold: 0, withoutCost: [] });
  });
});

describe('one margin rule for sales and numbers (lesson L-19)', () => {
  it('shows the same cost, margin and share in sales.margins as numbers.monthReport and numbers.overview', async () => {
    const { t, kitchen, run, businessId } = await setup();
    const sell = (day: string, recipeId: Id, portions: number, price: number) =>
      run['sales.record']({
        commandId: t.cmd(),
        businessId,
        soldOn: localDate(day),
        recipeId,
        portions,
        unitPriceRappen: price,
      });
    // Several lines per dish, fractional portions and a price that differs between lines.
    await sell('2026-11-03', kitchen.recipes.salmonDish.id, 2.5, 3400);
    await sell('2026-11-07', kitchen.recipes.salmonDish.id, 1.333, 3450);
    await sell('2026-11-09', kitchen.recipes.salmonDish.id, 7, 3300);
    await sell('2026-11-10', kitchen.recipes.entrecoteDish.id, 0.5, 4200);
    const period = { from: localDate('2026-11-01'), to: localDate('2026-11-30') };
    const margins = await run['sales.margins']({ businessId, ...period });
    const report = await run['numbers.monthReport']({ businessId, month: '2026-11' });
    const overview = await run['numbers.overview']({ businessId, ...period });
    const ranked = [...report.dishes.best, ...report.dishes.weakest];
    expect(ranked.length).toBeGreaterThan(0);
    for (const line of ranked) {
      const dish = margins.dishes.find((row) => row.recipeId === line.recipeId);
      expect(dish).toMatchObject({
        portions: line.portions,
        netRevenueRappen: line.netRevenueRappen,
        costRappen: line.costRappen,
        marginRappen: line.contributionRappen,
      });
      expect(dish?.foodCostBps).toBe(line.foodCostBps);
    }
    const incomplete = margins.dishes.filter((dish) => dish.marginRappen === undefined);
    expect(report.dishes.withoutCost).toBe(incomplete.length);
    expect(overview.incomplete.dishesWithoutCost).toBe(incomplete.length);
  });
});
