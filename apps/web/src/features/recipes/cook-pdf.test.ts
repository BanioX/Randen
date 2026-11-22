import { localDate, type Id } from '@randen/core';
import { createTestContext, seedKitchen } from '@randen/core/testing';
import { describe, expect, it } from 'vitest';
import { fileMessages } from '../../ui/messages.files';
import { readPdf } from '../../ui/pdf/test-helpers';
import { cookPdfFileName, type RecipeCard } from './cook-card';
import { buildCookPdf } from './cook-pdf';
import { recipesMessages } from './messages';

const t = recipesMessages.cook;
const DAY = localDate('2026-11-16');

/** The cook view of a recipe of the test kitchen, as the page reads it (`recipes.card`). */
async function cardOf(
  pick: (kitchen: Awaited<ReturnType<typeof seedKitchen>>) => Id,
  portions?: number,
): Promise<RecipeCard> {
  const context = await createTestContext();
  const kitchen = await seedKitchen(context);
  return context.useCases['recipes.card']({
    businessId: context.businessId,
    recipeId: pick(kitchen),
    ...(portions === undefined ? {} : { portions }),
  });
}

/** The text of the PDF in one line, for sentences the kit wraps. */
const flat = (text: string) => text.replace(/\n/g, ' ');

describe('the recipe card as a PDF', () => {
  it('holds what the printed cook view holds, scaled to the portions chosen', async () => {
    const card = await cardOf((kitchen) => kitchen.recipes.entrecoteDish.id, 4);
    const blob = await buildCookPdf({ card, printedOn: DAY });
    expect(blob.type).toBe('application/pdf');
    const { lines, text, pages } = await readPdf(blob);
    expect(pages).toBe(1);
    expect(lines).toContain('TESTKÜCHE');
    expect(flat(text)).toContain('Entrecôte mit Rotweinjus und Kartoffelstock');
    expect(lines).toContain('Hauptgang · für 4 Portionen');
    // The allergens come first, large.
    expect(lines).toContain(t.allergens.toLocaleUpperCase('de-CH'));
    expect(lines).toContain('Milch');
    expect(lines).toContain('Sulfite');
    // 1.8 kg for 10 portions is 720 g for 4; 5 dl jus is 2 dl; 4 dl cream is 160 ml.
    expect(lines).toContain(t.pdfQuantity);
    expect(lines).toContain('720 g');
    expect(lines).toContain('Rindsentrecôte');
    expect(lines).toContain('2 dl');
    expect(lines).toContain('Rotweinjus');
    expect(lines).toContain('160 ml');
    expect(lines).toContain(t.steps.toLocaleUpperCase('de-CH'));
    expect(lines).toContain('Kartoffeln kochen und stampfen.');
    expect(lines).toContain('3');
    expect(lines).toContain('Mit Jus anrichten.');
    // No costs: the printed page shows none.
    expect(lines.some((line) => line.includes('CHF'))).toBe(false);
    expect(lines).toContain(
      `Entrecôte mit Rotweinjus und Kartoffelstock · Testküche · ${fileMessages.pdf.printedOn('16.11.2026')}`,
    );
    expect(lines).toContain(fileMessages.pdf.page(1, 1));
  });

  it('gives a component in batches with what they yield', async () => {
    const card = await cardOf((kitchen) => kitchen.recipes.jus.id, 3);
    const { lines } = await readPdf(await buildCookPdf({ card, printedOn: DAY }));
    expect(lines).toContain('Rotweinjus');
    expect(lines).toContain('3 Ansätze · ergibt 3 l');
    expect(lines).toContain('2.25 l');
    expect(lines).toContain('Zwiebeln anschwitzen.');
    expect(cookPdfFileName(card, DAY)).toBe('rezept-rotweinjus-3-ansaetze-2026-11-16.pdf');
  });

  it('names traces, the diet and an incomplete declaration', async () => {
    const card = await cardOf((kitchen) => kitchen.recipes.salmonDish.id);
    const changed: RecipeCard = {
      ...card,
      traces: ['nuts', 'sesame'],
      diet: 'vegetarian',
      declarationIncomplete: true,
    };
    const { lines, text } = await readPdf(await buildCookPdf({ card: changed, printedOn: DAY }));
    expect(lines).toContain('Fisch');
    expect(lines).toContain(t.traces('Nüsse, Sesam'));
    expect(lines).toContain('Vegetarisch');
    expect(flat(text)).toContain(t.incomplete);
    expect(cookPdfFileName(card, DAY)).toBe(
      'rezept-lachs-mit-rahmsauce-4-portionen-2026-11-16.pdf',
    );
  });

  it('runs onto more pages for a long recipe, with the head of the ingredients again', async () => {
    const card = await cardOf((kitchen) => kitchen.recipes.entrecoteDish.id);
    const first = card.ingredients[0];
    if (first === undefined) {
      throw new Error('The recipe has no ingredients');
    }
    const long: RecipeCard = {
      ...card,
      name: 'Entrecôte vom Grill mit Rotweinjus, Kartoffelstock, glasierten Karotten und Kräuterbutter',
      ingredients: Array.from({ length: 34 }, (_, index) => ({
        ...first,
        name: `Zutat ${String(index + 1)}`,
      })),
      steps: Array.from(
        { length: 12 },
        (_, index) =>
          `Schritt ${String(index + 1)}: ruhig und genau arbeiten, abschmecken und warm halten, bis alles bereit ist.`,
      ),
    };
    const { lines, pages } = await readPdf(await buildCookPdf({ card: long, printedOn: DAY }));
    expect(pages).toBeGreaterThan(1);
    expect(lines).toContain('Zutat 34');
    expect(lines.filter((line) => line === t.pdfQuantity).length).toBeGreaterThan(1);
    expect(lines).toContain(fileMessages.pdf.page(pages, pages));
    // A long name is shortened in the footer; the day of printing stays whole.
    const footer = lines.filter((line) =>
      line.endsWith(`Testküche · ${fileMessages.pdf.printedOn('16.11.2026')}`),
    );
    expect(footer).toHaveLength(pages);
    expect(footer[0]).toMatch(/^Entrecôte vom Grill .*… · Testküche/);
  });
});
