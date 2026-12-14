import { describe, expect, it } from 'vitest';
import {
  ALLERGENS,
  allergenLabel,
  allergenOfficial,
  articleCategory,
  ARTICLE_CATEGORIES,
  combineDiets,
  countryName,
  declarationOf,
  dietLabel,
  ORIGIN_COUNTRIES,
  sortAllergens,
  type DeclarationBook,
} from '../src';
import { createTestContext, seedKitchen } from '../src/testing';

async function kitchenBook() {
  const t = await createTestContext();
  const kitchen = await seedKitchen(t);
  const book: DeclarationBook = {
    articles: new Map(Object.values(kitchen.articles).map((article) => [article.id, article])),
    recipes: new Map(Object.values(kitchen.recipes).map((recipe) => [recipe.id, recipe])),
  };
  return { kitchen, book };
}

describe('allergens', () => {
  it('knows the fourteen of the Swiss ordinance, each with a badge word', () => {
    expect(ALLERGENS).toHaveLength(14);
    expect(new Set(ALLERGENS.map((allergen) => allergen.id)).size).toBe(14);
    expect(allergenLabel('milk')).toBe('Milch');
    expect(allergenOfficial('sulphites')).toContain('10 mg');
    for (const allergen of ALLERGENS) {
      expect(allergen.official).not.toMatch(/ß/);
    }
  });

  it('sorts and de-duplicates in the order of the ordinance', () => {
    expect(sortAllergens(['milk', 'gluten', 'milk', 'eggs'])).toEqual(['gluten', 'eggs', 'milk']);
  });

  it('makes a dish as strict as its weakest ingredient', () => {
    expect(combineDiets([])).toBe('vegan');
    expect(combineDiets(['vegan', 'vegetarian'])).toBe('vegetarian');
    expect(combineDiets(['vegetarian', 'omnivore', 'vegan'])).toBe('omnivore');
    expect(dietLabel('vegan')).toBe('Vegan');
  });
});

describe('declarationOf', () => {
  it('collects allergens through components made in house', async () => {
    const { kitchen, book } = await kitchenBook();
    const declaration = declarationOf(kitchen.recipes.entrecoteDish, book);
    // Milk from cream and butter, sulphites from the wine in the jus.
    expect(declaration.allergens).toEqual(['milk', 'sulphites']);
    expect(declaration.diet).toBe('omnivore');
    expect(declaration.dietClaim).toBe('omnivore');
    expect(declaration.incomplete).toBe(false);
  });

  it('computes a component from its recipe, never from stale allergens stored on its article (F-12)', async () => {
    const { kitchen, book } = await kitchenBook();
    const stale = {
      ...kitchen.articles.jus,
      allergens: ['nuts' as const],
      traces: ['soy' as const],
    };
    // Allergens typed on the article of an own production do not flow into the dish.
    const withStale: DeclarationBook = {
      ...book,
      articles: new Map([...book.articles, [stale.id, stale]]),
    };
    expect(declarationOf(kitchen.recipes.entrecoteDish, withStale).allergens).toEqual([
      'milk',
      'sulphites',
    ]);
    expect(declarationOf(kitchen.recipes.entrecoteDish, withStale).traces).toEqual([]);
    // Removing the allergen from a purchased article reaches the dish even if the component
    // article still carries the old copy.
    const butter = kitchen.articles.butter;
    const cream = kitchen.articles.cream;
    const withoutMilk: DeclarationBook = {
      ...book,
      articles: new Map([
        ...book.articles,
        [butter.id, { ...butter, allergens: [] }],
        [cream.id, { ...cream, allergens: [] }],
        [stale.id, { ...stale, allergens: ['milk' as const] }],
      ]),
    };
    expect(declarationOf(kitchen.recipes.entrecoteDish, withoutMilk).allergens).toEqual([
      'sulphites',
    ]);
  });

  it('is incomplete and claims no diet when the recipe of a component is gone (F-12)', async () => {
    const { kitchen, book } = await kitchenBook();
    const sauce = { ...kitchen.articles.jus, allergens: [], traces: [], diet: 'vegan' as const };
    const dish = { ...kitchen.recipes.entrecoteDish, ingredients: [{ articleId: sauce.id }] };
    const recipes = new Map(book.recipes);
    recipes.delete(kitchen.recipes.jus.id);
    const gone: DeclarationBook = {
      articles: new Map([...book.articles, [sauce.id, sauce]]),
      recipes,
    };
    const declaration = declarationOf({ ...dish, extraAllergens: [], extraTraces: [] }, gone);
    expect(declaration.incomplete).toBe(true);
    expect(declaration.dietClaim).toBeUndefined();
    expect(declaration.diet).toBe('omnivore');
    // The stored copy may still add allergens, never a diet.
    const stored = { ...sauce, allergens: ['milk' as const] };
    const withStored = declarationOf(
      { ...dish, extraAllergens: [], extraTraces: [] },
      { ...gone, articles: new Map([...gone.articles, [sauce.id, stored]]) },
    );
    expect(withStored.allergens).toEqual(['milk']);
    expect(withStored.dietClaim).toBeUndefined();
  });

  it('is incomplete when a nested component has no ingredients, even with extras (F-12)', async () => {
    const { kitchen, book } = await kitchenBook();
    const jus = kitchen.recipes.jus;
    const emptyJus = { ...jus, ingredients: [], extraAllergens: ['celery' as const] };
    const onion = kitchen.articles.onions;
    const dish = {
      ...kitchen.recipes.entrecoteDish,
      ingredients: [{ articleId: onion.id }, { articleId: kitchen.articles.jus.id }],
      extraAllergens: [],
      extraTraces: [],
    };
    const nested = declarationOf(dish, {
      ...book,
      recipes: new Map([...book.recipes, [jus.id, emptyJus]]),
    });
    expect(nested.allergens).toContain('celery');
    expect(nested.incomplete).toBe(true);
    expect(nested.dietClaim).toBeUndefined();
    // The top level keeps its rule: typed by hand, not incomplete, but no diet claim.
    const byHand = declarationOf({ ...dish, ingredients: [], extraAllergens: ['celery'] }, book);
    expect(byHand.incomplete).toBe(false);
    expect(byHand.dietClaim).toBeUndefined();
  });

  it('ignores allergensUnchecked on a component with a live recipe (F-12)', async () => {
    const { kitchen, book } = await kitchenBook();
    const marked = { ...kitchen.articles.jus, allergensUnchecked: true as const };
    const declaration = declarationOf(kitchen.recipes.entrecoteDish, {
      ...book,
      articles: new Map([...book.articles, [marked.id, marked]]),
    });
    // The ingredients of the jus decide: milk and sulphites, complete, with a diet.
    expect(declaration.incomplete).toBe(false);
    expect(declaration.allergens).toEqual(['milk', 'sulphites']);
    expect(declaration.dietClaim).toBe('omnivore');
    // An unchecked ingredient inside the recipe still makes it incomplete.
    const butter = { ...kitchen.articles.butter, allergensUnchecked: true as const };
    const inner = declarationOf(kitchen.recipes.entrecoteDish, {
      ...book,
      articles: new Map([...book.articles, [butter.id, butter]]),
    });
    expect(inner.incomplete).toBe(true);
  });

  it('lists meat and fish with their origin', async () => {
    const { kitchen, book } = await kitchenBook();
    expect(declarationOf(kitchen.recipes.entrecoteDish, book).origins).toEqual([
      {
        articleId: kitchen.articles.entrecote.id,
        name: 'Rindsentrecôte',
        categoryId: 'meat',
        country: 'CH',
      },
    ]);
    expect(declarationOf(kitchen.recipes.salmonDish, book).origins[0]?.country).toBe('NO');
  });

  it('adds what the recipe declares by hand, and keeps traces apart from contents', async () => {
    const { kitchen, book } = await kitchenBook();
    const recipe = {
      ...kitchen.recipes.salmonDish,
      extraAllergens: ['mustard' as const],
      extraTraces: ['nuts' as const, 'milk' as const],
    };
    const declaration = declarationOf(recipe, book);
    expect(declaration.allergens).toEqual(['fish', 'milk', 'mustard']);
    expect(declaration.traces).toEqual(['nuts']);
  });

  it('derives the diet of a component from its ingredients', async () => {
    const { kitchen, book } = await kitchenBook();
    // The article says vegan, but the jus is finished with butter.
    expect(kitchen.articles.jus.diet).toBe('vegan');
    expect(declarationOf(kitchen.recipes.jus, book).diet).toBe('vegetarian');
  });

  it('marks a declaration as incomplete when an ingredient is unknown or loops', async () => {
    const { kitchen, book } = await kitchenBook();
    const articles = new Map(book.articles);
    articles.delete(kitchen.articles.cream.id);
    expect(declarationOf(kitchen.recipes.salmonDish, { ...book, articles }).incomplete).toBe(true);
    const loop = {
      ...kitchen.recipes.jus,
      ingredients: [{ articleId: kitchen.articles.jus.id }],
    };
    const recipes = new Map(book.recipes).set(loop.id, loop);
    expect(declarationOf(loop, { ...book, recipes }).incomplete).toBe(true);
  });
});

describe('categories and countries', () => {
  it('gives every category a label, an area and a shelf life', () => {
    expect(ARTICLE_CATEGORIES.length).toBeGreaterThan(20);
    for (const category of ARTICLE_CATEGORIES) {
      expect(articleCategory(category.id).label).not.toBe('');
      expect(category.shelfLifeDays).toBeGreaterThan(0);
    }
    expect(articleCategory('meat').declaresOrigin).toBe(true);
    expect(articleCategory('vegetables').declaresOrigin).toBe(false);
  });

  it('names countries in German, Switzerland first', () => {
    expect(countryName('CH')).toBe('Schweiz');
    expect(countryName('XX')).toBe('XX');
    expect(ORIGIN_COUNTRIES[0]).toEqual({ code: 'CH', name: 'Schweiz' });
  });
});
