import { describe, expect, it } from 'vitest';
import { addDays, allocateAcrossDays, localDate, RecipeSchema, type FefoLot } from '../src';
import { usableAfter, type Book } from '../src/modules/production/book';
import { createTestContext, seedKitchen, sequentialIds } from '../src/testing';

const today = localDate('2026-11-14');
const ids = sequentialIds();

function lot(
  quantity: number,
  days: number | undefined,
  kind: FefoLot['dateKind'] = 'use_by',
): FefoLot {
  return {
    id: ids.next(),
    quantity,
    expiresOn: days === undefined ? undefined : addDays(today, days),
    dateKind: kind,
    receivedOn: addDays(today, -3),
  };
}

describe('allocateAcrossDays', () => {
  it('does not cover a day after the Verbrauchsdatum of the lot', () => {
    const only = lot(1000, 3);
    const { perNeed } = allocateAcrossDays(
      [only],
      [{ day: addDays(today, 5), quantity: 400 }],
      today,
    );
    expect(perNeed).toEqual([{ covered: 0, missing: 400 }]);
  });

  it('still covers a day after a Mindesthaltbarkeitsdatum', () => {
    const only = lot(1000, 3, 'best_before');
    const { perNeed } = allocateAcrossDays(
      [only],
      [{ day: addDays(today, 5), quantity: 400 }],
      today,
    );
    expect(perNeed).toEqual([{ covered: 400, missing: 0 }]);
  });

  it('gives a lot to one day only, the earliest day first, and the earliest lot first', () => {
    const early = lot(500, 2);
    const late = lot(500, 6);
    const needs = [
      { day: addDays(today, 4), quantity: 400 },
      { day: addDays(today, 1), quantity: 400 },
      { day: addDays(today, 5), quantity: 400 },
    ];
    const { perNeed, remaining } = allocateAcrossDays([late, early], needs, today);
    // Day 1 takes 400 from the early lot; day 4 may not use the early lot (use-by day 2) and
    // takes 400 from the late one; day 5 gets the 100 left of it.
    expect(perNeed).toEqual([
      { covered: 400, missing: 0 },
      { covered: 400, missing: 0 },
      { covered: 100, missing: 300 },
    ]);
    expect(remaining.get(early.id)).toBe(100);
    expect(remaining.get(late.id)).toBe(0);
  });

  it('counts a day in the past as today', () => {
    const gone = lot(500, -1);
    const { perNeed } = allocateAcrossDays(
      [gone],
      [{ day: addDays(today, -3), quantity: 100 }],
      today,
    );
    expect(perNeed).toEqual([{ covered: 0, missing: 100 }]);
  });
});

describe('allocateAcrossDays, more cases', () => {
  it('takes one need from two lots: the earlier first, the rest from the later', () => {
    const early = lot(300, 2);
    const late = lot(500, 6);
    const { perNeed, remaining } = allocateAcrossDays(
      [late, early],
      [{ day: addDays(today, 1), quantity: 700 }],
      today,
    );
    expect(perNeed).toEqual([{ covered: 700, missing: 0 }]);
    expect(remaining.get(early.id)).toBe(0);
    expect(remaining.get(late.id)).toBe(100);
  });

  it('breaks a tie by the date of delivery, then by the id', () => {
    const base = { expiresOn: addDays(today, 4), dateKind: 'use_by' as const };
    const newer = {
      id: 'a' as FefoLot['id'],
      quantity: 100,
      receivedOn: addDays(today, -1),
      ...base,
    };
    const older = {
      id: 'z' as FefoLot['id'],
      quantity: 100,
      receivedOn: addDays(today, -5),
      ...base,
    };
    const sameB = {
      id: 'b' as FefoLot['id'],
      quantity: 100,
      receivedOn: addDays(today, -5),
      ...base,
    };
    const { remaining } = allocateAcrossDays(
      [newer, older, sameB],
      [{ day: today, quantity: 150 }],
      today,
    );
    // Oldest delivery first, among those the smaller id: b, then z; a is untouched.
    expect(remaining.get(sameB.id)).toBe(0);
    expect(remaining.get(older.id)).toBe(50);
    expect(remaining.get(newer.id)).toBe(100);
  });

  it('keeps three decimals and covered + missing add up to the need', () => {
    const only = lot(0.3, 5);
    const { perNeed } = allocateAcrossDays(
      [only],
      [
        { day: today, quantity: 0.1004 },
        { day: addDays(today, 1), quantity: 0.4 },
      ],
      today,
    );
    expect(perNeed[0]).toEqual({ covered: 0.1, missing: 0 });
    expect(perNeed[1]).toEqual({ covered: 0.2, missing: 0.2 });
    expect(perNeed[1]?.covered).toBeCloseTo(0.4 - (perNeed[1]?.missing ?? 0), 3);
  });
});

describe('usableAfter', () => {
  it('leaves out lots past their Verbrauchsdatum and subtracts what is reserved', () => {
    const x = ids.next();
    const expired = lot(500, -1);
    const good = lot(400, 3);
    const book = {
      today,
      lotsByArticle: new Map([[x, [expired, good]]]),
    } as unknown as Book;
    expect(usableAfter(book).get(x)).toBe(400);
    expect(usableAfter(book, new Map([[good.id, 150]])).get(x)).toBe(150);
    expect(usableAfter(book, new Map([[expired.id, 0]])).get(x)).toBe(400);
  });
});

async function setup() {
  const t = await createTestContext();
  const kitchen = await seedKitchen(t);
  return { t, kitchen, run: t.useCases, businessId: t.businessId };
}

// Today is Saturday 14.11.2026; the salmon (1 500 g) is use-by Sunday 15.11.
describe('the demand of the plan and the stock that is past its Verbrauchsdatum by then', () => {
  it('counts the full need as missing when the lot is use-by before the planned day', async () => {
    const s = await setup();
    await s.run['plan.add']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      date: '2026-11-17',
      slot: 'lunch',
      recipeId: s.kitchen.recipes.salmonDish.id,
      portions: 4,
    });
    const week = await s.run['plan.week']({ businessId: s.businessId, weekStart: '2026-11-16' });
    const salmon = week.demand.find((row) => row.name === 'Lachsfilet');
    expect(salmon).toMatchObject({ needed: 640, usable: 0, missing: 640 });
  });

  it('counts a lot once when two days compete for it', async () => {
    const s = await setup();
    for (const date of ['2026-11-14', '2026-11-15']) {
      await s.run['plan.add']({
        commandId: s.t.cmd(),
        businessId: s.businessId,
        date,
        slot: 'lunch',
        recipeId: s.kitchen.recipes.salmonDish.id,
        portions: 6,
      });
    }
    const week = await s.run['plan.week']({ businessId: s.businessId, weekStart: '2026-11-09' });
    // Sat and Sun need 960 g each against 1 500 g: the lot is counted once, 420 g are short.
    const salmon = week.demand.find((row) => row.name === 'Lachsfilet');
    expect(salmon).toMatchObject({ needed: 1920, missing: 420, entries: 2 });
  });
});

describe('the demand when a lot falls due between two days', () => {
  it('can be missing although the stock is usable on the first day', async () => {
    const s = await setup();
    // Entrecôte 4 000 g, use-by Monday 16.11.: Monday takes 2 000 g, Tuesday finds the lot gone.
    for (const date of ['2026-11-16', '2026-11-17']) {
      await s.run['plan.add']({
        commandId: s.t.cmd(),
        businessId: s.businessId,
        date,
        slot: 'dinner',
        recipeId: s.kitchen.recipes.entrecoteDish.id,
        portions: 10,
      });
    }
    const week = await s.run['plan.week']({ businessId: s.businessId, weekStart: '2026-11-16' });
    const row = week.demand.find((entry) => entry.name === 'Rindsentrecôte');
    expect(row).toMatchObject({ needed: 4000, usable: 4000, missing: 2000 });
  });
});

describe('plan.autoFill and the goods that planned entries need', () => {
  it('only plans what the existing entries leave', async () => {
    const s = await setup();
    const { kitchen, t } = s;
    const plate = RecipeSchema.parse({
      id: t.cmd(),
      businessId: s.businessId,
      name: 'Lachsteller',
      kind: 'dish',
      course: 'main',
      portions: 1,
      ingredients: [{ articleId: kitchen.articles.salmon.id, quantity: 1000 }],
      steps: [],
      vatBps: 810,
      extraAllergens: [],
      extraTraces: [],
      labels: [],
      active: true,
      createdAt: t.clock.now(),
      updatedAt: t.clock.now(),
    });
    await t.storage.recipes.add(plate);
    await s.run['plan.add']({
      commandId: t.cmd(),
      businessId: s.businessId,
      date: '2026-11-14',
      slot: 'dinner',
      recipeId: plate.id,
      portions: 1,
    });
    const result = await s.run['plan.autoFill']({
      commandId: t.cmd(),
      businessId: s.businessId,
      weekStart: '2026-11-09',
      slots: ['lunch'],
    });
    // 1 000 of 1 500 g salmon are taken: the salmon dish (160 g a portion) gets 3 portions, not 9.
    const [first] = result.planned;
    expect(first).toMatchObject({ recipeName: 'Lachs mit Rahmsauce', portions: 3 });
  });

  it('does not reserve stock for entries outside the target week (documented limit)', async () => {
    const s = await setup();
    const { kitchen, t } = s;
    const plate = RecipeSchema.parse({
      id: t.cmd(),
      businessId: s.businessId,
      name: 'Lachsteller',
      kind: 'dish',
      course: 'main',
      portions: 1,
      ingredients: [{ articleId: kitchen.articles.salmon.id, quantity: 1000 }],
      steps: [],
      vatBps: 810,
      extraAllergens: [],
      extraTraces: [],
      labels: [],
      active: true,
      createdAt: t.clock.now(),
      updatedAt: t.clock.now(),
    });
    await t.storage.recipes.add(plate);
    await s.run['plan.add']({
      commandId: t.cmd(),
      businessId: s.businessId,
      date: '2026-11-16',
      slot: 'dinner',
      recipeId: plate.id,
      portions: 1,
    });
    const result = await s.run['plan.autoFill']({
      commandId: t.cmd(),
      businessId: s.businessId,
      weekStart: '2026-11-09',
      slots: ['lunch'],
    });
    expect(result.planned[0]).toMatchObject({ recipeName: 'Lachs mit Rahmsauce', portions: 9 });
  });
});
