import {
  CommandError,
  createCommandKit,
  requireRow,
  type AppContext,
  type UseCase,
} from '../../application/command';
import { CONTRACT_V1 } from '../../contract';
import { netOfVat, recipeCost } from '../../domain/costing';
import { analyseMenu } from '../../domain/menu-engineering';
import { milliToRappen, roundQuantity } from '../../domain/units';
import type { Id } from '../../ids';
import { rappen, sumRappen } from '../../money';
import type { Article } from '../../model/article';
import type { LocalDate } from '../../model/primitives';
import type { Recipe } from '../../model/recipe';
import { SaleSchema, type Sale } from '../../model/sales';
import { alive } from '../../ports/storage';
import type {
  DishMargin,
  MenuEngineering,
  MissingPrice,
  SaleView,
  SalesList,
  SalesMargins,
  SalesTotals,
} from './contract';

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'de-CH');

/** A sale as a list shows it. */
function viewOf(sale: Sale, recipes: ReadonlyMap<Id, Recipe>): SaleView {
  const recipe = sale.recipeId === undefined ? undefined : recipes.get(sale.recipeId);
  return {
    id: sale.id,
    soldOn: sale.soldOn,
    ...(sale.recipeId === undefined ? {} : { recipeId: sale.recipeId }),
    ...(sale.label === undefined ? {} : { label: sale.label }),
    name: recipe?.name ?? sale.label ?? '',
    portions: sale.portions,
    grossRappen: rappen(sale.grossRappen),
    unitPriceRappen: rappen(Math.round(sale.grossRappen / sale.portions)),
    vatBps: sale.vatBps,
    netRappen: netOfVat(rappen(sale.grossRappen), sale.vatBps),
  };
}

function totalsOf(sales: readonly SaleView[]): SalesTotals {
  return {
    count: sales.length,
    portions: roundQuantity(sales.reduce((sum, sale) => sum + sale.portions, 0)),
    grossRappen: sumRappen(sales.map((sale) => sale.grossRappen)),
    netRappen: sumRappen(sales.map((sale) => sale.netRappen)),
  };
}

/** The rows a query reads: sales of the period, recipes and articles (deleted ones too, for names). */
interface Book {
  sales: Sale[];
  recipes: Map<Id, Recipe>;
  articles: Map<Id, Article>;
}

/** Use cases of the module «sales»: hand-typed sales, margins per dish, menu engineering. */
export function createSalesUseCases(ctx: AppContext) {
  const { storage, clock, ids } = ctx;
  const { emit, runCommand } = createCommandKit(ctx);

  async function loadBook(businessId: Id, from: LocalDate, to: LocalDate): Promise<Book> {
    if (from > to) {
      throw new CommandError('invalid', `Period ${from} to ${to} ends before it starts`);
    }
    const [saleRows, recipeRows, articleRows] = await Promise.all([
      storage.sales.ofBusiness(businessId),
      storage.recipes.ofBusiness(businessId),
      storage.articles.ofBusiness(businessId),
    ]);
    return {
      sales: alive(saleRows)
        .filter((sale) => sale.soldOn >= from && sale.soldOn <= to)
        .sort((a, b) => a.soldOn.localeCompare(b.soldOn) || a.createdAt.localeCompare(b.createdAt)),
      recipes: new Map(recipeRows.map((row) => [row.id, row])),
      articles: new Map(articleRows.map((row) => [row.id, row])),
    };
  }

  /** The VAT rate and the fields a sale row is built from, checked against the dish. */
  async function saleFields(
    businessId: Id,
    input: {
      recipeId?: Id | undefined;
      label?: string | undefined;
      vatBps?: number | undefined;
    },
  ) {
    const { recipeId, label } = input;
    if ((recipeId === undefined) === (label === undefined)) {
      throw new CommandError('invalid', 'A sale has a dish or a label, exactly one of them');
    }
    if (recipeId !== undefined) {
      const recipe = await requireRow(storage.recipes, businessId, recipeId, 'Recipe');
      if (recipe.kind !== 'dish') {
        throw new CommandError('invalid', `Recipe ${recipe.id} is a component, only dishes sell`);
      }
      return { recipeId: recipe.id, vatBps: input.vatBps ?? recipe.vatBps };
    }
    const business = await storage.businesses.get(businessId);
    if (business === undefined) {
      throw new CommandError('not_found', `Business ${businessId} not found`);
    }
    return { label, vatBps: input.vatBps ?? business.defaultVatBps };
  }

  async function recipeMap(businessId: Id): Promise<Map<Id, Recipe>> {
    return new Map((await storage.recipes.ofBusiness(businessId)).map((row) => [row.id, row]));
  }

  const record: UseCase<'sales.record'> = async (raw) => {
    const input = CONTRACT_V1['sales.record'].input.parse(raw);
    return runCommand('sales.record', input.commandId, async () => {
      const { businessId } = input;
      const fields = await saleFields(businessId, input);
      const now = clock.now();
      const sale = SaleSchema.parse({
        id: ids.next(),
        businessId,
        createdAt: now,
        updatedAt: now,
        soldOn: input.soldOn,
        ...fields,
        portions: input.portions,
        grossRappen: Math.round(input.unitPriceRappen * input.portions),
        // A sale is revenue, not a consumption: the stock stays as it is (ADR-0037).
        bookedStock: false,
      });
      await storage.sales.add(sale);
      await emit(businessId, 'sale.recorded', {
        saleId: sale.id,
        soldOn: sale.soldOn,
        ...(sale.recipeId === undefined ? {} : { recipeId: sale.recipeId }),
        portions: sale.portions,
        grossRappen: sale.grossRappen,
      });
      return { sale: viewOf(sale, await recipeMap(businessId)) };
    });
  };

  const update: UseCase<'sales.update'> = async (raw) => {
    const input = CONTRACT_V1['sales.update'].input.parse(raw);
    return runCommand('sales.update', input.commandId, async () => {
      const { businessId } = input;
      const existing = await requireRow(storage.sales, businessId, input.saleId, 'Sale');
      const fields = await saleFields(businessId, input);
      // The row is rebuilt from its identity, so a switch from dish to label leaves nothing behind.
      const kept = {
        id: existing.id,
        businessId: existing.businessId,
        createdAt: existing.createdAt,
        bookedStock: existing.bookedStock,
      };
      const sale = SaleSchema.parse({
        ...kept,
        updatedAt: clock.now(),
        soldOn: input.soldOn,
        ...fields,
        portions: input.portions,
        grossRappen: Math.round(input.unitPriceRappen * input.portions),
      });
      await storage.sales.put(sale);
      await emit(businessId, 'sale.updated', {
        saleId: sale.id,
        soldOn: sale.soldOn,
        ...(sale.recipeId === undefined ? {} : { recipeId: sale.recipeId }),
        portions: sale.portions,
        grossRappen: sale.grossRappen,
      });
      return { sale: viewOf(sale, await recipeMap(businessId)) };
    });
  };

  const remove: UseCase<'sales.remove'> = async (raw) => {
    const input = CONTRACT_V1['sales.remove'].input.parse(raw);
    return runCommand('sales.remove', input.commandId, async () => {
      const { businessId } = input;
      const existing = await requireRow(storage.sales, businessId, input.saleId, 'Sale');
      const now = clock.now();
      await storage.sales.put(SaleSchema.parse({ ...existing, deletedAt: now, updatedAt: now }));
      await emit(businessId, 'sale.removed', { saleId: existing.id, soldOn: existing.soldOn });
      return { saleId: existing.id };
    });
  };

  async function list(businessId: Id, from: LocalDate, to: LocalDate): Promise<SalesList> {
    const book = await loadBook(businessId, from, to);
    const sales = book.sales.map((sale) => viewOf(sale, book.recipes));
    return { from, to, sales, totals: totalsOf(sales) };
  }

  const day: UseCase<'sales.day'> = async (raw) => {
    const input = CONTRACT_V1['sales.day'].input.parse(raw);
    return list(input.businessId, input.day, input.day);
  };

  const listPeriod: UseCase<'sales.list'> = async (raw) => {
    const input = CONTRACT_V1['sales.list'].input.parse(raw);
    return list(input.businessId, input.from, input.to);
  };

  /** One dish over a period: the revenue, and the cost and margin only with a complete cost. */
  function marginsOf(book: Book): {
    dishes: DishMargin[];
    withoutDish: SalesMargins['withoutDish'];
  } {
    const costBook = { articles: book.articles, recipes: book.recipes };
    const perDish = new Map<Id, { portions: number; gross: number; net: number }>();
    let withoutDishCount = 0;
    let withoutDishNet = 0;
    for (const sale of book.sales) {
      const net = netOfVat(rappen(sale.grossRappen), sale.vatBps);
      if (sale.recipeId === undefined) {
        withoutDishCount += 1;
        withoutDishNet += net;
        continue;
      }
      const entry = perDish.get(sale.recipeId) ?? { portions: 0, gross: 0, net: 0 };
      perDish.set(sale.recipeId, {
        portions: entry.portions + sale.portions,
        gross: entry.gross + sale.grossRappen,
        net: entry.net + net,
      });
    }
    const dishes = [...perDish].map(([recipeId, entry]): DishMargin => {
      const recipe = book.recipes.get(recipeId);
      const portions = roundQuantity(entry.portions);
      const base = {
        recipeId,
        name: recipe?.name ?? '',
        portions,
        grossRappen: rappen(entry.gross),
        netRevenueRappen: rappen(entry.net),
      };
      const cost = recipe === undefined ? undefined : recipeCost(recipe, costBook);
      const missingPrices: MissingPrice[] = (cost?.missingPrices ?? []).map((articleId) => ({
        articleId,
        name: book.articles.get(articleId)?.name ?? '',
      }));
      const noIngredients = recipe === undefined || recipe.ingredients.length === 0;
      if (
        cost === undefined ||
        missingPrices.length > 0 ||
        noIngredients ||
        cost.perPortionMilli <= 0
      ) {
        return { ...base, missingPrices, noIngredients };
      }
      const costRappen = milliToRappen(Math.round(cost.perPortionMilli * entry.portions));
      const margin = rappen(base.netRevenueRappen - costRappen);
      return {
        ...base,
        costRappen,
        marginRappen: margin,
        marginPerPortionRappen: rappen(Math.round(margin / Math.max(entry.portions, 0.001))),
        ...(base.netRevenueRappen > 0
          ? { foodCostBps: Math.round((costRappen * 10_000) / base.netRevenueRappen) }
          : {}),
        missingPrices: [],
        noIngredients: false,
      };
    });
    dishes.sort((a, b) => b.netRevenueRappen - a.netRevenueRappen || byName(a, b));
    return {
      dishes,
      withoutDish: { count: withoutDishCount, netRevenueRappen: rappen(withoutDishNet) },
    };
  }

  const margins: UseCase<'sales.margins'> = async (raw) => {
    const input = CONTRACT_V1['sales.margins'].input.parse(raw);
    const book = await loadBook(input.businessId, input.from, input.to);
    const { dishes, withoutDish } = marginsOf(book);
    const complete = dishes.filter((dish) => dish.marginRappen !== undefined);
    const result: SalesMargins = {
      from: input.from,
      to: input.to,
      dishes,
      withoutDish,
      totals: {
        netRevenueRappen: sumRappen([
          ...dishes.map((dish) => dish.netRevenueRappen),
          withoutDish.netRevenueRappen,
        ]),
        complete: {
          netRevenueRappen: sumRappen(complete.map((dish) => dish.netRevenueRappen)),
          costRappen: sumRappen(complete.map((dish) => dish.costRappen ?? rappen(0))),
          marginRappen: sumRappen(complete.map((dish) => dish.marginRappen ?? rappen(0))),
        },
        incompleteDishes: dishes.length - complete.length,
      },
    };
    return result;
  };

  const menuEngineering: UseCase<'sales.menuEngineering'> = async (raw) => {
    const input = CONTRACT_V1['sales.menuEngineering'].input.parse(raw);
    const book = await loadBook(input.businessId, input.from, input.to);
    const { dishes } = marginsOf(book);
    const placed = dishes.flatMap((dish) =>
      dish.marginPerPortionRappen === undefined
        ? []
        : [
            {
              dish,
              input: {
                id: dish.recipeId,
                sold: dish.portions,
                marginRappen: dish.marginPerPortionRappen,
              },
            },
          ],
    );
    const analysis = analyseMenu(placed.map((entry) => entry.input));
    const nameOf = new Map(placed.map((entry) => [entry.dish.recipeId, entry.dish.name]));
    const result: MenuEngineering = {
      from: input.from,
      to: input.to,
      items: analysis.items
        .map((item) => ({
          recipeId: item.id,
          name: nameOf.get(item.id) ?? '',
          portions: item.sold,
          shareBps: item.shareBps,
          marginRappen: rappen(item.marginRappen),
          totalMarginRappen: rappen(item.totalMarginRappen),
          popular: item.popular,
          profitable: item.profitable,
          menuClass: item.menuClass,
        }))
        .sort((a, b) => b.totalMarginRappen - a.totalMarginRappen || byName(a, b)),
      totalSold: roundQuantity(analysis.totalSold),
      popularityThresholdBps: analysis.popularityThresholdBps,
      averageMarginRappen: rappen(analysis.averageMarginRappen),
      withoutCost: dishes
        .filter((dish) => dish.marginPerPortionRappen === undefined)
        .map((dish) => ({
          recipeId: dish.recipeId,
          name: dish.name,
          missingPrices: dish.missingPrices,
        }))
        .sort(byName),
    };
    return result;
  };

  return {
    'sales.record': record,
    'sales.update': update,
    'sales.remove': remove,
    'sales.day': day,
    'sales.list': listPeriod,
    'sales.margins': margins,
    'sales.menuEngineering': menuEngineering,
  };
}
