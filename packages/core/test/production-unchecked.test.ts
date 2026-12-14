import { describe, expect, it } from 'vitest';
import { RecipeSchema } from '../src/model/recipe';
import { createTestContext, seedKitchen } from '../src/testing';

/**
 * Production surfaces and an article whose allergens were never checked (F-06, TD-51): the
 * label and the plan must not claim «keine Allergene» or a diet the app does not know.
 */
async function setup() {
  const t = await createTestContext();
  const kitchen = await seedKitchen(t);
  return { t, kitchen, run: t.useCases, businessId: t.businessId };
}

describe('production.label with an unchecked article', () => {
  it('flags the label incomplete and claims no diet', async () => {
    const s = await setup();
    await s.t.storage.articles.put({ ...s.kitchen.articles.salmon, allergensUnchecked: true });
    const result = await s.run['production.record']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      recipeId: s.kitchen.recipes.salmonDish.id,
      portions: 2,
    });
    const label = await s.run['production.label']({
      businessId: s.businessId,
      productionId: result.productionId,
    });
    expect(label.incomplete).toBe(true);
    expect(label).not.toHaveProperty('diet');
  });

  it('still claims the diet for a complete dish', async () => {
    const s = await setup();
    const result = await s.run['production.record']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      recipeId: s.kitchen.recipes.jus.id,
      portions: 1,
    });
    const label = await s.run['production.label']({
      businessId: s.businessId,
      productionId: result.productionId,
    });
    expect(label).toMatchObject({ incomplete: false, diet: 'vegetarian' });
  });
});

describe('plan.week with an unchecked article', () => {
  async function weekWith(unchecked: boolean) {
    const s = await setup();
    if (unchecked) {
      await s.t.storage.articles.put({ ...s.kitchen.articles.salmon, allergensUnchecked: true });
    }
    const line = await s.run['plan.lineCreate']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      name: 'Menü 1',
      slot: 'lunch',
      requiredDiet: 'omnivore',
      freeOf: ['gluten'],
    });
    await s.run['plan.add']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      date: '2026-11-14',
      slot: 'lunch',
      recipeId: s.kitchen.recipes.salmonDish.id,
      portions: 4,
      lineId: line.lineId,
    });
    const week = await s.run['plan.week']({ businessId: s.businessId, weekStart: '2026-11-09' });
    return week.days[5]?.lines[0];
  }

  it('warns that a promise of the line cannot be vouched for, and claims no diet', async () => {
    const menu = await weekWith(true);
    expect(menu?.declarationIncomplete).toBe(true);
    expect(menu).not.toHaveProperty('diet');
    expect(menu?.warnings).toEqual(
      expect.arrayContaining([{ kind: 'unchecked', allergen: 'gluten' }]),
    );
  });

  it('gives no warning and a diet for a complete dish', async () => {
    const menu = await weekWith(false);
    expect(menu?.declarationIncomplete).toBe(false);
    expect(menu?.diet).toBe('omnivore');
    expect(menu?.warnings).toEqual([]);
  });
});

describe('plan.week with a dish declared only by hand', () => {
  async function lineFor(requiredDiet: 'vegan' | 'omnivore') {
    const s = await setup();
    const now = s.t.clock.now();
    const recipe = RecipeSchema.parse({
      id: s.t.ids.next(),
      businessId: s.businessId,
      createdAt: now,
      updatedAt: now,
      name: 'Von Hand',
      kind: 'dish',
      course: 'main',
      portions: 1,
      ingredients: [],
      steps: [],
      vatBps: 810,
      extraAllergens: ['eggs'],
      extraTraces: [],
      labels: [],
      active: true,
    });
    await s.t.storage.recipes.add(recipe);
    const line = await s.run['plan.lineCreate']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      name: 'Menü 1',
      slot: 'lunch',
      requiredDiet,
      freeOf: [],
    });
    await s.run['plan.add']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      date: '2026-11-14',
      slot: 'lunch',
      recipeId: recipe.id,
      portions: 4,
      lineId: line.lineId,
    });
    const week = await s.run['plan.week']({ businessId: s.businessId, weekStart: '2026-11-09' });
    return week.days[5]?.lines[0];
  }

  it('warns that a promised diet cannot be vouched for', async () => {
    const menu = await lineFor('vegan');
    expect(menu).not.toHaveProperty('diet');
    expect(menu?.warnings).toEqual([{ kind: 'unchecked', requiredDiet: 'vegan' }]);
  });

  it('gives no warning when the line promises no diet', async () => {
    const menu = await lineFor('omnivore');
    expect(menu?.warnings).toEqual([]);
  });
});
