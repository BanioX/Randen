import { describe, expect, it } from 'vitest';
import { ArticleSchema, declarationOf, type DeclarationBook, type Id } from '../src';
import { addCard, addDish, setup, type Setup } from './menu-support';

async function bookOf(s: Setup): Promise<DeclarationBook> {
  const articles = await s.t.storage.articles.ofBusiness(s.businessId);
  const recipes = await s.t.storage.recipes.ofBusiness(s.businessId);
  return {
    articles: new Map(articles.map((row) => [row.id, row])),
    recipes: new Map(recipes.map((row) => [row.id, row])),
  };
}

/** Imports Crevetten and Rahm, and cooks a dish from both, on a published card. */
async function importedDish(s: Setup) {
  const { articleIds } = await s.run['articles.import']({
    commandId: s.t.cmd(),
    businessId: s.businessId,
    text: 'Crevetten; kg; 40.00\nRahm; l; 6.40',
    categories: [],
  });
  const dishId = await addDish(s, {
    name: 'Crevetten an Rahm',
    ingredients: articleIds.map((articleId) => ({ articleId, quantity: 100_000 })),
  });
  const cardId = await addCard(s, 'Karte', [{ title: 'Haupt', recipeIds: [dishId] }], {
    published: true,
    showPhotos: false,
  });
  return { articleIds, dishId, cardId };
}

describe('allergens of imported articles', () => {
  it('marks the articles and makes a dish from them incomplete, without a diet claim', async () => {
    const s = await setup();
    const { articleIds, dishId, cardId } = await importedDish(s);
    for (const id of articleIds) {
      expect((await s.t.storage.articles.get(id))?.allergensUnchecked).toBe(true);
    }
    const book = await bookOf(s);
    const recipe = book.recipes.get(dishId);
    expect(recipe).toBeDefined();
    if (recipe === undefined) {
      return;
    }
    const declaration = declarationOf(recipe, book);
    expect(declaration.incomplete).toBe(true);
    expect(declaration.dietClaim).toBeUndefined();
    expect(declaration.diet).toBe('omnivore');

    const guest = await s.run['menu.guest']({ businessId: s.businessId, cardId });
    const dish = guest.sections[0]?.dishes[0];
    expect(dish?.incomplete).toBe(true);
    expect(dish).not.toHaveProperty('diet');
    expect(guest.diets).toEqual([]);
    const { rows } = await s.run['menu.allergenSheet']({ businessId: s.businessId, cardId });
    expect(rows[0]?.incomplete).toBe(true);
    expect(rows[0]).not.toHaveProperty('diet');
    const { html } = await s.run['menu.export']({ businessId: s.businessId, cardId });
    expect(html).not.toMatch(/Vegan|Vegetarisch/);
    expect(html).toContain('class="incomplete"');

    const card = await s.run['recipes.card']({ businessId: s.businessId, recipeId: dishId });
    expect(card.declarationIncomplete).toBe(true);
    expect(card).not.toHaveProperty('diet');
  });

  it('shows the open point on the article until a person saves the allergens', async () => {
    const s = await setup();
    const { articleIds, dishId } = await importedDish(s);
    const [crevetten, cream] = articleIds as [Id, Id];
    const before = await s.run['articles.get']({ businessId: s.businessId, articleId: crevetten });
    expect(before.missing).toContain('allergens');

    await s.run['articles.update']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      articleId: crevetten,
      allergens: ['crustaceans'],
      traces: [],
      diet: 'omnivore',
    });
    expect((await s.t.storage.articles.get(crevetten))?.allergensUnchecked).toBe(true);
    // A price edit does not check allergens.
    await s.run['articles.update']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      articleId: crevetten,
      pricePer1000: 41_000,
    });
    expect((await s.t.storage.articles.get(crevetten))?.allergensUnchecked).toBe(true);
    // Only the explicit check lifts it, also with no allergens at all.
    await s.run['articles.update']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      articleId: crevetten,
      allergensChecked: true,
    });
    await s.run['articles.update']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      articleId: cream,
      allergens: ['milk'],
      allergensChecked: true,
    });
    for (const id of articleIds) {
      expect(await s.t.storage.articles.get(id)).not.toHaveProperty('allergensUnchecked');
    }
    const after = await s.run['articles.get']({ businessId: s.businessId, articleId: crevetten });
    expect(after.missing).not.toContain('allergens');
    const book = await bookOf(s);
    const recipe = book.recipes.get(dishId);
    const declaration = recipe === undefined ? undefined : declarationOf(recipe, book);
    expect(declaration?.incomplete).toBe(false);
    expect(declaration?.allergens).toEqual(['crustaceans', 'milk']);
    expect(declaration?.dietClaim).toBe('omnivore');
  });

  it('keeps an old row without the marker as it was', async () => {
    const s = await setup();
    const butter = ArticleSchema.parse(s.kitchen.articles.butter);
    expect(butter).not.toHaveProperty('allergensUnchecked');
    const dishId = await addDish(s, {
      name: 'Butterbrot',
      ingredients: [{ articleId: butter.id, quantity: 1000 }],
    });
    const recipe = (await bookOf(s)).recipes.get(dishId);
    const declaration = recipe === undefined ? undefined : declarationOf(recipe, await bookOf(s));
    expect(declaration?.incomplete).toBe(false);
    expect(declaration?.dietClaim).toBe(butter.diet);
  });

  it('restores a backup that carries the marker', async () => {
    const s = await setup();
    const { articleIds } = await importedDish(s);
    const doc = await s.run['settings.export']({ businessId: s.businessId });
    await s.run['settings.deleteAll']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      confirm: true,
    });
    await s.run['settings.import']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      data: doc,
      confirm: true,
    });
    for (const id of articleIds) {
      expect((await s.t.storage.articles.get(id))?.allergensUnchecked).toBe(true);
    }
  });
});

describe('a dish without ingredients', () => {
  it('is incomplete and claims no diet', async () => {
    const s = await setup();
    const dishId = await addDish(s, { name: 'Leer' });
    const book = await bookOf(s);
    const recipe = book.recipes.get(dishId);
    const declaration = recipe === undefined ? undefined : declarationOf(recipe, book);
    expect(declaration?.incomplete).toBe(true);
    expect(declaration?.dietClaim).toBeUndefined();
    expect(declaration?.allergens).toEqual([]);
  });

  it('is not incomplete when the person declared allergens by hand', async () => {
    const s = await setup();
    const dishId = await addDish(s, { name: 'Von Hand', extraAllergens: ['eggs'] });
    const book = await bookOf(s);
    const recipe = book.recipes.get(dishId);
    expect(recipe && declarationOf(recipe, book).incomplete).toBe(false);
  });
});

describe('components and hand-set allergens', () => {
  it('claims no diet for extra allergens without ingredients', async () => {
    const s = await setup();
    const dishId = await addDish(s, { name: 'Von Hand', extraAllergens: ['eggs'] });
    const book = await bookOf(s);
    const recipe = book.recipes.get(dishId);
    const declaration = recipe && declarationOf(recipe, book);
    expect(declaration?.incomplete).toBe(false);
    expect(declaration?.dietClaim).toBeUndefined();
    expect(declaration?.diet).toBe('omnivore');
  });

  it('is incomplete when a component is empty or holds an unchecked article', async () => {
    const s = await setup();
    const { articleIds } = await importedDish(s);
    const [first] = articleIds as [Id, ...Id[]];
    const now = s.t.clock.now();
    const make = async (name: string, ingredients: { articleId: Id; quantity: number }[]) => {
      const recipeId = await addDish(s, { name, kind: 'component', ingredients });
      const article = ArticleSchema.parse({
        ...s.kitchen.articles.jus,
        id: s.t.ids.next(),
        name: `${name}-Artikel`,
        recipeId,
        createdAt: now,
        updatedAt: now,
      });
      await s.t.storage.articles.add(article);
      return article.id;
    };
    const empty = await make('Leer', []);
    const unchecked = await make('Mit Import', [{ articleId: first, quantity: 1000 }]);
    for (const component of [empty, unchecked]) {
      const dishId = await addDish(s, {
        name: `Gericht ${component}`,
        ingredients: [{ articleId: component, quantity: 1000 }],
      });
      const book = await bookOf(s);
      const recipe = book.recipes.get(dishId);
      expect(recipe && declarationOf(recipe, book).incomplete).toBe(true);
    }
  });
});

describe('ingredient rows of a recipe', () => {
  it('leave out guessed allergens of an unchecked article', async () => {
    const s = await setup();
    const { dishId } = await importedDish(s);
    const { lines } = await s.run['recipes.get']({ businessId: s.businessId, recipeId: dishId });
    expect(
      lines.every((line) => line.allergensUnchecked === true && line.allergens.length === 0),
    ).toBe(true);
  });
});
