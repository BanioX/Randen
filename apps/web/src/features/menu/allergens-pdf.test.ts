import { ALLERGENS, localDate, type OperationOutput } from '@randen/core';
import { createTestContext, seedKitchen } from '@randen/core/testing';
import { describe, expect, it } from 'vitest';
import { fileMessages } from '../../ui/messages.files';
import { readPdf } from '../../ui/pdf/test-helpers';
import { buildAllergensPdf } from './allergens-pdf';
import { menuMessages } from './messages';
import { allergensPdfFileName } from './shared';

const t = menuMessages.allergens;
const DAY = localDate('2026-11-16');
type Sheet = OperationOutput<'menu.allergenSheet'>;

/** The «Abendkarte» of the test kitchen, as the staff list reads it (`menu.allergenSheet`). */
async function eveningSheet(options: { traces?: boolean; empty?: boolean } = {}): Promise<Sheet> {
  const context = await createTestContext();
  const kitchen = await seedKitchen(context);
  if (options.traces === true) {
    await context.storage.recipes.put({ ...kitchen.recipes.salmonDish, extraTraces: ['nuts'] });
  }
  const { cardId } = await context.useCases['menu.create']({
    commandId: context.cmd(),
    businessId: context.businessId,
    name: 'Abendkarte',
    showPrices: true,
    showPhotos: true,
  });
  if (options.empty !== true) {
    await context.useCases['menu.setSections']({
      commandId: context.cmd(),
      businessId: context.businessId,
      cardId,
      sections: [
        {
          title: 'Hauptgänge',
          recipeIds: [kitchen.recipes.entrecoteDish.id, kitchen.recipes.salmonDish.id],
        },
      ],
    });
  }
  return context.useCases['menu.allergenSheet']({ businessId: context.businessId, cardId });
}

/** The cells that read «nicht enthalten», as dashes in the PDF. */
function noneCells(sheet: Sheet): number {
  return sheet.rows.flatMap((row) => row.cells).filter((cell) => cell.state === 'none').length;
}

describe('the staff list of allergens as a PDF', () => {
  it('holds what the printed list holds: every dish against the fourteen allergens', async () => {
    const sheet = await eveningSheet();
    const blob = await buildAllergensPdf({ sheet, printedOn: DAY });
    expect(blob.type).toBe('application/pdf');
    const { lines, text, pages } = await readPdf(blob);
    const flat = text.replace(/\n/g, ' ');
    expect(pages).toBe(1);
    expect(lines).toContain('TESTKÜCHE');
    expect(lines).toContain(t.title);
    expect(lines).toContain('Abendkarte');
    // The fourteen allergens head the columns, in the order of the ordinance.
    const heads = ALLERGENS.map((allergen) => lines.indexOf(allergen.label));
    expect(heads.every((index) => index >= 0)).toBe(true);
    expect([...heads].sort((a, b) => a - b)).toEqual(heads);
    expect(lines).toContain(t.dish);
    expect(lines).toContain(t.diet);
    expect(lines).toContain(t.origin);
    expect(flat).toContain('Entrecôte mit Rotweinjus und Kartoffelstock');
    expect(lines).toContain('Lachs mit Rahmsauce');
    expect(lines).toContain('Hauptgänge');
    expect(lines).toContain('Rindsentrecôte: Schweiz');
    expect(lines).toContain('Lachsfilet: Norwegen');
    expect(flat.split('Mit Fleisch oder Fisch')).toHaveLength(3);
    // Milk and sulphites in the entrecôte, fish and milk in the salmon: dots; the rest dashes.
    expect(noneCells(sheet)).toBe(24);
    expect(lines.filter((line) => line === '–')).toHaveLength(24 + 1);
    expect(lines).toContain(t.legendContains);
    expect(lines).toContain(t.legendTraces);
    expect(lines).toContain(t.none);
    expect(lines).toContain(
      `${t.title} · Abendkarte · Testküche · ${fileMessages.pdf.printedOn('16.11.2026')}`,
    );
    expect(lines).toContain(fileMessages.pdf.page(1, 1));
    expect(allergensPdfFileName(sheet.card.name, DAY)).toBe('allergene-abendkarte-2026-11-16.pdf');
  });

  it('marks a trace as a ring, not as a dash', async () => {
    const sheet = await eveningSheet({ traces: true });
    const { lines } = await readPdf(await buildAllergensPdf({ sheet, printedOn: DAY }));
    expect(noneCells(sheet)).toBe(23);
    expect(lines.filter((line) => line === '–')).toHaveLength(23 + 1);
  });

  it('says so when the card has no dish yet', async () => {
    const sheet = await eveningSheet({ empty: true });
    const { lines, text } = await readPdf(await buildAllergensPdf({ sheet, printedOn: DAY }));
    expect(lines).toContain(t.emptyTitle);
    expect(text.replace(/\n/g, ' ')).toContain(t.empty);
    expect(lines).not.toContain(t.dish);
  });

  it('runs onto more pages for a long card, with the head row on every page', async () => {
    const sheet = await eveningSheet();
    const first = sheet.rows[0];
    if (first === undefined) {
      throw new Error('The card has no dish');
    }
    const long: Sheet = {
      ...sheet,
      rows: Array.from({ length: 40 }, (_, index) => ({
        ...first,
        name: `Gericht ${String(index + 1)}`,
      })),
    };
    const { lines, pages } = await readPdf(
      await buildAllergensPdf({ sheet: long, printedOn: DAY }),
    );
    expect(pages).toBeGreaterThan(1);
    expect(lines.filter((line) => line === t.dish)).toHaveLength(pages);
    expect(lines.filter((line) => line === 'Weichtiere')).toHaveLength(pages);
    expect(lines).toContain('Gericht 40');
    expect(lines).toContain(fileMessages.pdf.page(pages, pages));
  });
});
