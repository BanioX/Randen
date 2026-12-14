import type { Id } from '../ids';
import { rappen, type Rappen } from '../money';
import { foodCostBps, netOfVat, recipeCost, type CostBook } from './costing';
import { milliToRappen, roundQuantity } from './units';

/** What a sale line brings: the dish (none for revenue without a dish), portions, the line with VAT. */
export interface SaleLine {
  recipeId?: Id | undefined;
  portions: number;
  /** The whole line, VAT included. */
  grossRappen: number;
  vatBps: number;
}

/** One dish over the sale lines given: revenue always, cost and margin only with a complete cost. */
export interface DishMarginRow {
  recipeId: Id;
  portions: number;
  grossRappen: Rappen;
  /** Revenue without VAT, line by line. */
  netRevenueRappen: Rappen;
  /** Goods of all portions; missing while the cost is incomplete (ADR-0008). */
  costRappen?: Rappen;
  /** Net revenue less cost; missing while the cost is incomplete. */
  marginRappen?: Rappen;
  /** The margin of one portion on average; missing while the cost is incomplete. */
  marginPerPortionRappen?: Rappen;
  /** Cost as a share of net revenue; missing while the cost is incomplete or without revenue. */
  foodCostBps?: number;
  /** Articles of the recipe without a price. */
  missingPrices: Id[];
  /** The recipe has no ingredients (or is unknown), so there is no cost to compute. */
  noIngredients: boolean;
}

export interface DishMargins {
  /** Dishes in the order of their first sale line. */
  dishes: DishMarginRow[];
  /** Lines without a dish: counted in the revenue, never in a margin. */
  withoutDish: { count: number; netRevenueRappen: Rappen };
}

/**
 * The one rule for «Marge je Gericht» (lesson L-19): used by the sales pages, the overview and
 * the break-even of «Zahlen». The cost of a line is the cost of one portion (`recipeCost`) times
 * its portions, rounded per line in thousandths of a Rappen and converted once per dish. A cost
 * is complete with every price known and a total above zero; otherwise the dish has revenue and
 * the missing prices, but no cost, margin or share. The caller picks the period.
 */
export function dishMargins(sales: readonly SaleLine[], book: CostBook): DishMargins {
  const perDish = new Map<
    Id,
    { portions: number; gross: number; net: number; costMilli: number }
  >();
  const portionCost = new Map<Id, ReturnType<typeof recipeCost> | undefined>();
  let withoutDishCount = 0;
  let withoutDishNet = 0;
  for (const sale of sales) {
    const net = netOfVat(rappen(sale.grossRappen), sale.vatBps);
    if (sale.recipeId === undefined) {
      withoutDishCount += 1;
      withoutDishNet += net;
      continue;
    }
    if (!portionCost.has(sale.recipeId)) {
      const recipe = book.recipes.get(sale.recipeId);
      portionCost.set(sale.recipeId, recipe === undefined ? undefined : recipeCost(recipe, book));
    }
    const cost = portionCost.get(sale.recipeId);
    const entry = perDish.get(sale.recipeId) ?? { portions: 0, gross: 0, net: 0, costMilli: 0 };
    perDish.set(sale.recipeId, {
      portions: entry.portions + sale.portions,
      gross: entry.gross + sale.grossRappen,
      net: entry.net + net,
      costMilli:
        entry.costMilli +
        (cost === undefined ? 0 : Math.round(cost.perPortionMilli * sale.portions)),
    });
  }
  const dishes = [...perDish].map(([recipeId, entry]): DishMarginRow => {
    const cost = portionCost.get(recipeId);
    const portions = roundQuantity(entry.portions);
    const netRevenueRappen = rappen(entry.net);
    const base = { recipeId, portions, grossRappen: rappen(entry.gross), netRevenueRappen };
    const missingPrices = cost?.missingPrices ?? [];
    const noIngredients = (book.recipes.get(recipeId)?.ingredients.length ?? 0) === 0;
    if (cost === undefined || missingPrices.length > 0 || cost.totalMilli <= 0) {
      return { ...base, missingPrices, noIngredients };
    }
    const costRappen = milliToRappen(entry.costMilli);
    const marginRappen = rappen(netRevenueRappen - costRappen);
    const share = foodCostBps(costRappen, netRevenueRappen);
    return {
      ...base,
      costRappen,
      marginRappen,
      marginPerPortionRappen: rappen(Math.round(marginRappen / Math.max(portions, 0.001))),
      ...(share === undefined ? {} : { foodCostBps: share }),
      missingPrices,
      noIngredients,
    };
  });
  return {
    dishes,
    withoutDish: { count: withoutDishCount, netRevenueRappen: rappen(withoutDishNet) },
  };
}
