import { localDate, type OperationOutput } from '@randen/core';
import { createTestContext, seedKitchen } from '@randen/core/testing';
import { describe, expect, it } from 'vitest';
import { CHF_MONEY } from '../../app/money-format';
import { fileMessages } from '../../ui/messages.files';
import { readPdf } from '../../ui/pdf/test-helpers';
import { productionMessages } from './messages';
import { buildPlanPdf, type PlanPdfInput } from './plan-pdf';
import { planFileName } from './print-text';

const t = productionMessages;
const c = t.print.columns;

/**
 * Week 46 of the test kitchen, as the plan page reads it (`plan.week`): the salmon on Monday in
 * «Menü 1», which promises to be free of milk; the entrecôte on Saturday at noon and in the evening.
 */
async function week46(options: { many?: boolean } = {}): Promise<OperationOutput<'plan.week'>> {
  const context = await createTestContext();
  const kitchen = await seedKitchen(context);
  const base = () => ({ commandId: context.cmd(), businessId: context.businessId });
  const { lineId } = await context.useCases['plan.lineCreate']({
    ...base(),
    name: 'Menü 1',
    freeOf: ['milk'],
  });
  await context.useCases['plan.add']({
    ...base(),
    date: '2026-11-09',
    slot: 'lunch',
    recipeId: kitchen.recipes.salmonDish.id,
    portions: 12,
    lineId,
  });
  await context.useCases['plan.add']({
    ...base(),
    date: '2026-11-14',
    slot: 'lunch',
    recipeId: kitchen.recipes.entrecoteDish.id,
    portions: 20,
  });
  await context.useCases['plan.add']({
    ...base(),
    date: '2026-11-14',
    slot: 'dinner',
    recipeId: kitchen.recipes.salmonDish.id,
    portions: 8,
  });
  if (options.many === true) {
    for (const date of ['2026-11-10', '2026-11-11', '2026-11-12', '2026-11-13', '2026-11-15']) {
      for (const slot of ['breakfast', 'lunch', 'dinner'] as const) {
        for (const recipe of [kitchen.recipes.salmonDish, kitchen.recipes.entrecoteDish]) {
          await context.useCases['plan.add']({
            ...base(),
            date,
            slot,
            recipeId: recipe.id,
            portions: 10,
          });
        }
      }
    }
  }
  return context.useCases['plan.week']({
    businessId: context.businessId,
    weekStart: localDate('2026-11-09'),
  });
}

function input(week: OperationOutput<'plan.week'>, detailed = true): PlanPdfInput {
  return {
    businessName: 'Testküche',
    week,
    slots: week.slots,
    detailed,
    money: CHF_MONEY,
    printedOn: localDate('2026-11-14'),
  };
}

describe('the week of the plan as a PDF', () => {
  it('holds what the printed week holds: per day the meals, dishes, portions and allergens', async () => {
    const week = await week46();
    const blob = await buildPlanPdf(input(week));
    expect(blob.type).toBe('application/pdf');
    const { lines, text, pages } = await readPdf(blob);
    expect(lines).toContain('TESTKÜCHE');
    expect(lines).toContain('Menüplan KW 46');
    expect(lines).toContain('09.11.2026 bis 15.11.2026');
    // One block per day under its heading, the empty ones included.
    for (const day of ['MO 09.11.', 'DI 10.11.', 'SA 14.11.', 'SO 15.11.']) {
      expect(lines).toContain(day);
    }
    expect(lines.filter((line) => line === t.plan.emptyDay)).toHaveLength(5);
    expect(lines).toContain(c.slot);
    expect(lines).toContain('Mittag');
    expect(lines).toContain('Abend');
    expect(lines.filter((line) => line === 'Lachs mit Rahmsauce')).toHaveLength(2);
    expect(text.replace(/\n/g, ' ')).toContain('Entrecôte mit Rotweinjus und Kartoffelstock');
    expect(lines).toContain('12');
    expect(lines).toContain('20');
    expect(lines).toContain('Menü 1');
    // The allergens per line and the promise the salmon breaks, as under the day on the page.
    expect(lines).toContain('Fisch, Milch');
    expect(lines).toContain('Ohne Linie');
    expect(text.replace(/\n/g, ' ')).toContain(
      'Menü 1: Die Linie verspricht frei von Milch, ein Gericht enthält es.',
    );
    // «Erweitert»: the margin of each dish and the money of each day, with CHF.
    expect(lines).toContain(c.status);
    expect(lines).toContain('21.3 %, im Ziel');
    expect(lines).toContain('35.3 %, über dem Ziel');
    expect(lines).toContain('12 Portionen · Erlös CHF 377.40 · Wareneinsatz CHF 80.40');
    expect(lines).toContain('28 Portionen · Erlös CHF 1’028.60 · Wareneinsatz CHF 327.80');
    expect(lines).toContain(
      `Menüplan KW 46 · Testküche · ${fileMessages.pdf.printedOn('14.11.2026')}`,
    );
    expect(lines).toContain(fileMessages.pdf.page(1, pages));
  });

  it('leaves out the margins and the money without «Erweitert», like the page', async () => {
    const week = await week46();
    const { lines, text } = await readPdf(await buildPlanPdf(input(week, false)));
    expect(lines).toContain('12 Portionen');
    expect(lines).not.toContain(c.status);
    expect(text).not.toContain('CHF');
    expect(text).not.toContain('im Ziel');
  });

  it('runs onto more pages for a full week, never leaving a table head alone', async () => {
    const week = await week46({ many: true });
    const { lines, pages } = await readPdf(await buildPlanPdf(input(week)));
    expect(pages).toBeGreaterThan(2);
    expect(lines).toContain(fileMessages.pdf.page(pages, pages));
    // Each day has its head row, and a table that runs on repeats it on the next page.
    expect(lines.filter((line) => line === c.dish).length).toBeGreaterThanOrEqual(7);
    expect(lines.filter((line) => line === 'Lachs mit Rahmsauce')).toHaveLength(17);
  });

  it('names the file after the year and number of the week', () => {
    expect(planFileName(localDate('2026-11-09'), 46)).toBe('menueplan-2026-kw46.pdf');
    // A week belongs to the year of its Thursday. KW 53 of 2026 runs from 28.12.2026 to
    // 3.1.2027; KW 1 of 2026 begins on Monday 29.12.2025, in the year before.
    expect(planFileName(localDate('2026-12-28'), 53)).toBe('menueplan-2026-kw53.pdf');
    expect(planFileName(localDate('2027-01-04'), 1)).toBe('menueplan-2027-kw01.pdf');
    expect(planFileName(localDate('2025-12-29'), 1)).toBe('menueplan-2026-kw01.pdf');
  });
});
