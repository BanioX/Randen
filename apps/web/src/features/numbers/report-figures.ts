import {
  formatPercent,
  formatQuantity,
  formatSwissDate,
  rappen,
  type MonthReport,
} from '@randen/core';
import type { Money } from '../../app/money-format';
import { numbersMessages } from './messages';
import { monthName, percentText } from './shared';

const t = numbersMessages.report;

/** A label and its figure, one line of a printed account. */
export type Pair = readonly [label: string, value: string];

/** One kind of write-off: the kind, its weight in the units it has, its amount. */
export interface WasteLine {
  key: string;
  kind: string;
  weight: string;
  amount: string;
}

/** One dish of the best or the weakest list. */
export interface DishLine {
  key: string;
  name: string;
  portions: string;
  contribution: string;
}

/**
 * The month report in words and figures, as the page shows it and the PDF prints it. Both read
 * this one function, so the screen, the print and the PDF never disagree (ADR-0019). Money comes
 * from the app's money formatter; a figure the report does not have is «–», never a pretty zero
 * (ADR-0008).
 */
export interface MonthReportFigures {
  /** «Monatsbericht November 2026». */
  heading: string;
  costs: Pair[];
  budget: Pair[];
  waste: { rows: WasteLine[]; total: string };
  count: Pair[];
  stock: Pair[];
  breakEven: Pair[];
  dishes: { best: DishLine[]; weakest: DishLine[] };
  /** The goods per meal; undefined in a month without a counted meal (the section is left out). */
  meals: Pair[] | undefined;
  /** The gaps in the figures, a sentence each; «Keine Lücken.» alone when there is none. */
  gaps: string[];
}

function dishLines(rows: MonthReport['dishes']['best'], money: Money): DishLine[] {
  return rows.map((row) => ({
    key: row.recipeId,
    name: row.name,
    portions: String(row.portions),
    contribution: money.format(row.contributionRappen),
  }));
}

/** The weight of a kind of write-off in the units it has: «500 g · 2 Stk.», or «–». */
function wasteWeight(row: MonthReport['waste']['byKind'][number]): string {
  return (
    [
      row.grams > 0 ? formatQuantity(row.grams, 'g') : '',
      row.millilitres > 0 ? formatQuantity(row.millilitres, 'ml') : '',
      row.pieces > 0 ? formatQuantity(row.pieces, 'pcs') : '',
    ]
      .filter((part) => part !== '')
      .join(' · ') || '–'
  );
}

export function monthReportFigures(report: MonthReport, money: Money): MonthReportFigures {
  const { totals, budget, breakEven, waste, dishes, incomplete, meals } = report;
  const left = budget.remainingRappen;
  const noGaps =
    incomplete.daysWithoutSales === 0 &&
    incomplete.consumptionWithoutSalesRappen === 0 &&
    incomplete.dishesWithoutCost === 0;
  return {
    heading: t.heading(monthName(report.month)),
    costs: [
      [t.rows.net, money.format(totals.netRevenueRappen)],
      [t.rows.gross, money.format(totals.grossRevenueRappen)],
      [t.rows.goods, money.format(totals.costOfGoodsRappen)],
      [t.rows.foodCost, totals.foodCostBps === undefined ? '–' : formatPercent(totals.foodCostBps)],
      [t.rows.target, percentText(report.targetFoodCostBps)],
    ],
    budget: [
      [
        t.rows.budget,
        budget.budgetRappen === undefined ? '–' : money.format(rappen(budget.budgetRappen)),
      ],
      [t.rows.purchases, money.format(budget.spentRappen)],
      left === undefined
        ? [t.rows.left, '–']
        : left < 0
          ? [t.rows.over, money.format(rappen(Math.abs(left)))]
          : [t.rows.left, money.format(left)],
    ],
    waste: {
      rows: waste.byKind.map((row) => ({
        key: row.kind,
        kind: row.label,
        weight: wasteWeight(row),
        amount: money.format(row.valueRappen),
      })),
      total: `${t.rows.total}: ${money.format(waste.totalRappen)}${
        waste.shareOfPurchasesBps === undefined
          ? ''
          : ` · ${t.rows.shareOfPurchases(formatPercent(waste.shareOfPurchasesBps, { digits: 2 }))}`
      }`,
    },
    count: [
      [
        t.rows.lost,
        totals.countLossRappen > 0 ? money.format(totals.countLossRappen) : t.rows.none,
      ],
      [
        t.rows.gained,
        totals.countGainRappen > 0 ? money.format(totals.countGainRappen) : t.rows.none,
      ],
    ],
    stock: [[t.rows.stock, money.format(report.stockValueEndRappen)]],
    breakEven: [
      [
        t.rows.fixed,
        breakEven.fixedCostsRappen === undefined ? '–' : money.format(breakEven.fixedCostsRappen),
      ],
      [
        t.rows.contribution,
        breakEven.contributionBps === undefined ? '–' : percentText(breakEven.contributionBps),
      ],
      [
        t.rows.breakEven,
        breakEven.breakEvenRappen === undefined ? '–' : money.format(breakEven.breakEvenRappen),
      ],
      breakEven.reached === true
        ? [
            t.rows.reached,
            breakEven.reachedOn === undefined ? '' : formatSwissDate(breakEven.reachedOn),
          ]
        : [
            t.rows.missing,
            breakEven.neededRappen === undefined ? '–' : money.format(breakEven.neededRappen),
          ],
    ],
    dishes: { best: dishLines(dishes.best, money), weakest: dishLines(dishes.weakest, money) },
    meals:
      meals.servedMeals === 0
        ? undefined
        : [
            [t.rows.meals, String(meals.servedMeals)],
            [
              t.rows.perMeal,
              meals.perMealRappen === undefined ? '–' : money.format(meals.perMealRappen),
            ],
            [
              t.rows.targetPerMeal,
              meals.targetPerMealRappen === undefined
                ? t.rows.notSet
                : money.format(meals.targetPerMealRappen),
            ],
            [
              t.rows.plate,
              `${formatQuantity(meals.plateReturnGrams, 'g')}${
                meals.plateReturnPerMealGrams === undefined
                  ? ''
                  : ` · ${t.rows.perMealGrams(formatQuantity(meals.plateReturnPerMealGrams, 'g'))}`
              }`,
            ],
            [
              t.rows.plateValue,
              meals.plateReturnValueRappen === undefined
                ? '–'
                : money.format(meals.plateReturnValueRappen),
            ],
          ],
    gaps: [
      ...(noGaps ? [t.gaps.none] : []),
      ...(incomplete.daysWithoutSales > 0 ? [t.gaps.sales(incomplete.daysWithoutSales)] : []),
      ...(incomplete.consumptionWithoutSalesRappen > 0
        ? [t.gaps.consumption(money.format(incomplete.consumptionWithoutSalesRappen))]
        : []),
      ...(incomplete.dishesWithoutCost > 0 ? [t.gaps.dishes(incomplete.dishesWithoutCost)] : []),
    ],
  };
}
