import { localDate, rappen, SaleSchema, type MonthReport } from '@randen/core';
import { createTestContext, seedKitchen, type TestContext } from '@randen/core/testing';
import { describe, expect, it } from 'vitest';
import { CHF_MONEY } from '../../app/money-format';
import { fileMessages } from '../../ui/messages.files';
import { readPdf } from '../../ui/pdf/test-helpers';
import { numbersMessages } from './messages';
import { monthReportFigures } from './report-figures';
import { buildMonthReportPdf } from './report-pdf';

const t = numbersMessages.report;
const TODAY = localDate('2026-11-14');

/** A sale of a dish of the test kitchen on 14.11.2026, VAT 8.1 %. */
async function sell(context: TestContext, recipeId: string, grossRappen: number) {
  const now = context.clock.now();
  await context.storage.sales.add(
    SaleSchema.parse({
      id: context.ids.next(),
      businessId: context.businessId,
      createdAt: now,
      updatedAt: now,
      soldOn: TODAY,
      recipeId,
      portions: 1,
      grossRappen,
      vatBps: 810,
      bookedStock: false,
    }),
  );
}

/**
 * November 2026 of the test kitchen, as the page reads it (`numbers.monthReport`): the receipts
 * of CHF 537.00 from the seed, a budget, 500 g of salmon written off and two dishes sold.
 */
async function november(options: { sales?: boolean } = {}): Promise<MonthReport> {
  const context = await createTestContext({ today: TODAY });
  const kitchen = await seedKitchen(context);
  const base = { businessId: context.businessId };
  await context.useCases['budgets.set']({
    ...base,
    commandId: context.cmd(),
    month: '2026-11',
    purchaseBudgetRappen: 2_200_000,
    fixedCostsRappen: 3_500_000,
  });
  await context.useCases['stock.writeOff']({
    ...base,
    commandId: context.cmd(),
    lotId: kitchen.lots.salmon.id,
    quantity: 500,
    reason: 'spoiled',
  });
  if (options.sales ?? true) {
    await sell(context, kitchen.recipes.salmonDish.id, 3_400);
    await sell(context, kitchen.recipes.entrecoteDish.id, 4_200);
  }
  return context.useCases['numbers.monthReport']({ ...base, month: '2026-11' });
}

function build(report: MonthReport) {
  return buildMonthReportPdf({ report, money: CHF_MONEY, printedOn: TODAY });
}

describe('the month report as a PDF', () => {
  it('holds what the printed report holds: the month, the accounts, the write-offs and the dishes', async () => {
    const report = await november();
    const blob = await build(report);
    expect(blob.type).toBe('application/pdf');
    const { lines, pages } = await readPdf(blob);
    expect(lines).toContain('TESTKÜCHE');
    expect(lines).toContain('Monatsbericht November 2026');
    for (const title of Object.values(t.sections)) {
      if (title !== t.sections.meals) {
        expect(lines).toContain(title.toLocaleUpperCase('de-CH'));
      }
    }
    // Key figures exactly as the page shows them.
    expect(lines).toContain('CHF 537.00');
    expect(lines).toContain('CHF 22’000.00');
    expect(lines).toContain('CHF 21’463.00');
    expect(lines).toContain('CHF 35’000.00');
    expect(lines).toContain('CHF 70.30');
    expect(lines).toContain('Lagerverlust');
    expect(lines).toContain('500 g');
    expect(lines).toContain('CHF 19.00');
    expect(lines).toContain('Total: CHF 19.00 · 3.54 % der Einkäufe');
    expect(lines).toContain('Entrecôte mit Rotweinjus und Kartoffelstock');
    expect(lines).toContain('Lachs mit Rahmsauce');
    expect(lines).toContain(t.gaps.sales(13));
    // Every line of every account of the page stands in the PDF, label and figure.
    const figures = monthReportFigures(report, CHF_MONEY);
    for (const [label, value] of [
      ...figures.costs,
      ...figures.budget,
      ...figures.count,
      ...figures.stock,
      ...figures.breakEven,
    ]) {
      expect(lines).toContain(label);
      expect(lines).toContain(value);
    }
    for (const dish of figures.dishes.best) {
      expect(lines).toContain(dish.contribution);
    }
    // Two pages, as the print of the page: every footer says which.
    expect(pages).toBe(2);
    expect(
      lines.filter(
        (line) =>
          line ===
          `Monatsbericht November 2026 · Testküche · ${fileMessages.pdf.printedOn('14.11.2026')}`,
      ),
    ).toHaveLength(2);
    expect(lines).toContain(fileMessages.pdf.page(1, 2));
    expect(lines).toContain(fileMessages.pdf.page(2, 2));
  });

  it('says when no dish was sold, and leaves out the meals of a month without one', async () => {
    const { lines } = await readPdf(await build(await november({ sales: false })));
    expect(lines).toContain(t.emptyDishes);
    expect(lines).not.toContain(t.rows.best);
    expect(lines).not.toContain(t.sections.meals.toLocaleUpperCase('de-CH'));
  });

  it('keeps a busy month with ten dishes and the meals on two pages', async () => {
    const report = await november();
    const dish = report.dishes.best[0];
    if (dish === undefined) {
      throw new Error('The month has no dish');
    }
    const busy: MonthReport = {
      ...report,
      dishes: {
        ...report.dishes,
        best: Array.from({ length: 5 }, (_, index) => ({
          ...dish,
          name: `Gericht ${String(index + 1)}`,
        })),
        weakest: Array.from({ length: 5 }, (_, index) => ({
          ...dish,
          name: `Gericht ${String(index + 6)}`,
        })),
      },
      meals: {
        ...report.meals,
        servedMeals: 120,
        perMealRappen: rappen(410),
        plateReturnGrams: 2_500,
        plateReturnPerMealGrams: 20.8,
      },
    };
    const { lines, pages } = await readPdf(await build(busy));
    expect(pages).toBe(2);
    expect(lines).toContain('Gericht 1');
    expect(lines).toContain('Gericht 10');
    expect(lines).toContain(t.sections.meals.toLocaleUpperCase('de-CH'));
    expect(lines).toContain('CHF 4.10');
    expect(lines).toContain(`2.5 kg · ${t.rows.perMealGrams('20.8 g')}`);
    expect(lines).toContain(fileMessages.pdf.page(2, 2));
  });
});
