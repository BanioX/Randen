import { z } from 'zod';
import {
  command,
  commandBase,
  query,
  queryBase,
  type ContractFragment,
} from '../../contract/operation';
import type { MenuClass } from '../../domain/menu-engineering';
import { IdSchema } from '../../ids';
import { RappenSchema } from '../../money';
import {
  BpsSchema,
  LocalDateSchema,
  nameSchema,
  PositiveQuantitySchema,
} from '../../model/primitives';

/** A plausible ceiling for one sale line or portion: CHF 1'000'000. */
const MAX_SALE_RAPPEN = 100_000_000;

/**
 * One sale as a list shows it: the dish or the label, the portions and the line with VAT. A
 * sale of a dish that was deleted since keeps its row; `name` is then empty.
 */
export const SaleViewSchema = z.object({
  id: IdSchema,
  soldOn: LocalDateSchema,
  recipeId: IdSchema.optional(),
  /** For revenue without a dish: «Getränke», «Bankett Müller». */
  label: z.string().optional(),
  /** The name of the dish, or the label. */
  name: z.string(),
  portions: z.number(),
  /** The whole line, VAT included. */
  grossRappen: RappenSchema,
  /** The price of one portion with VAT (the line divided by the portions, rounded). */
  unitPriceRappen: RappenSchema,
  vatBps: BpsSchema,
  /** The line without VAT. */
  netRappen: RappenSchema,
});
export type SaleView = z.infer<typeof SaleViewSchema>;

/** The sums of a list of sales. */
export const SalesTotalsSchema = z.object({
  count: z.int(),
  portions: z.number(),
  grossRappen: RappenSchema,
  netRappen: RappenSchema,
});
export type SalesTotals = z.infer<typeof SalesTotalsSchema>;

export const SalesListSchema = z.object({
  from: LocalDateSchema,
  to: LocalDateSchema,
  sales: z.array(SaleViewSchema),
  totals: SalesTotalsSchema,
});
export type SalesList = z.infer<typeof SalesListSchema>;

/**
 * What a person types for one sale: a dish or a label (exactly one of them), the portions and
 * the price of one portion with VAT. Without a VAT rate the rate of the dish counts, or the
 * default of the business.
 */
const saleFields = {
  soldOn: LocalDateSchema,
  recipeId: IdSchema.optional(),
  label: nameSchema(80).optional(),
  portions: PositiveQuantitySchema,
  /** The price of one portion with VAT; the line is this times the portions, rounded. */
  unitPriceRappen: RappenSchema.min(0).max(MAX_SALE_RAPPEN).optional(),
  /**
   * The whole line with VAT, exactly as stored. It wins over the unit price; a form that left
   * price and portions as they were sends it back so the amount cannot drift (rounding). It is
   * not checked against the portions: the stored line is the truth, its unit price is derived.
   */
  grossRappen: RappenSchema.min(0).max(MAX_SALE_RAPPEN).optional(),
  vatBps: BpsSchema.optional(),
};

/** An ingredient without a price, named for the line «Ohne Preis für …». */
export const MissingPriceSchema = z.object({ articleId: IdSchema, name: z.string() });
export type MissingPrice = z.infer<typeof MissingPriceSchema>;

/**
 * One dish over a period. Without a complete cost (an ingredient has no price, or the recipe has
 * no ingredients) there is no cost and no margin, only the revenue and the missing prices
 * (ADR-0008).
 */
export const DishMarginSchema = z.object({
  recipeId: IdSchema,
  name: z.string(),
  portions: z.number(),
  grossRappen: RappenSchema,
  netRevenueRappen: RappenSchema,
  /** Cost of the goods of all portions; missing while the cost is incomplete. */
  costRappen: RappenSchema.optional(),
  /** Contribution margin («Deckungsbeitrag») of all portions; missing while the cost is incomplete. */
  marginRappen: RappenSchema.optional(),
  /** Contribution margin of one portion on average. */
  marginPerPortionRappen: RappenSchema.optional(),
  /** Cost as a share of the net revenue; missing while the cost is incomplete. */
  foodCostBps: z.int().optional(),
  /** Ingredients without a price; empty when the cost is complete or the recipe has none. */
  missingPrices: z.array(MissingPriceSchema),
  /** The recipe has no ingredients, so there is no cost to compute. */
  noIngredients: z.boolean(),
});
export type DishMargin = z.infer<typeof DishMarginSchema>;

export const SalesMarginsSchema = z.object({
  from: LocalDateSchema,
  to: LocalDateSchema,
  /** Dishes sold in the period, the largest net revenue first. */
  dishes: z.array(DishMarginSchema),
  /** Revenue without a dish (a label): counted in the revenue, never in a margin. */
  withoutDish: z.object({ count: z.int(), netRevenueRappen: RappenSchema }),
  totals: z.object({
    netRevenueRappen: RappenSchema,
    /** Revenue, cost and margin of the dishes whose cost is complete. */
    complete: z.object({
      netRevenueRappen: RappenSchema,
      costRappen: RappenSchema,
      marginRappen: RappenSchema,
    }),
    /** Dishes sold whose cost is incomplete: their margin is not in the total. */
    incompleteDishes: z.int(),
  }),
});
export type SalesMargins = z.infer<typeof SalesMarginsSchema>;

export const MenuClassSchema = z.enum([
  'star',
  'plowhorse',
  'puzzle',
  'dog',
]) satisfies z.ZodType<MenuClass>;

export const MenuEngineeringItemSchema = z.object({
  recipeId: IdSchema,
  name: z.string(),
  portions: z.number(),
  /** Share of all portions of the classified dishes, in basis points. */
  shareBps: z.int(),
  /** Contribution margin of one portion on average. */
  marginRappen: RappenSchema,
  totalMarginRappen: RappenSchema,
  popular: z.boolean(),
  profitable: z.boolean(),
  menuClass: MenuClassSchema,
});
export type MenuEngineeringItem = z.infer<typeof MenuEngineeringItemSchema>;

export const MenuEngineeringSchema = z.object({
  from: LocalDateSchema,
  to: LocalDateSchema,
  items: z.array(MenuEngineeringItemSchema),
  totalSold: z.number(),
  popularityThresholdBps: z.int(),
  averageMarginRappen: RappenSchema,
  /** Dishes sold that cannot be placed: the cost is incomplete. */
  withoutCost: z.array(
    z.object({ recipeId: IdSchema, name: z.string(), missingPrices: z.array(MissingPriceSchema) }),
  ),
});
export type MenuEngineering = z.infer<typeof MenuEngineeringSchema>;

const periodInput = {
  ...queryBase,
  from: LocalDateSchema,
  to: LocalDateSchema,
};

/**
 * Operations of the module «sales» (ADR-0037): sales typed in by hand, the margin per dish and
 * the menu engineering. A sale is revenue, never a consumption: no operation moves stock.
 */
export const salesContract = {
  'sales.record': command({
    name: 'sales.record',
    summary: {
      de: 'Einen Verkauf erfassen: Tag, Gericht, Portionen und Preis.',
      en: 'Record a sale: day, dish, portions and price.',
    },
    scopes: ['numbers:write'],
    input: z.object({ ...commandBase, ...saleFields }),
    output: z.object({ sale: SaleViewSchema }),
  }),
  'sales.update': command({
    name: 'sales.update',
    summary: {
      de: 'Einen Verkauf ändern.',
      en: 'Change a sale.',
    },
    scopes: ['numbers:write'],
    input: z.object({ ...commandBase, saleId: IdSchema, ...saleFields }),
    output: z.object({ sale: SaleViewSchema }),
  }),
  'sales.remove': command({
    name: 'sales.remove',
    summary: {
      de: 'Einen Verkauf entfernen.',
      en: 'Remove a sale.',
    },
    scopes: ['numbers:write'],
    input: z.object({ ...commandBase, saleId: IdSchema }),
    output: z.object({ saleId: IdSchema }),
  }),
  'sales.day': query({
    name: 'sales.day',
    summary: {
      de: 'Die Verkäufe eines Tages mit Summen.',
      en: 'The sales of one day with totals.',
    },
    scopes: ['numbers:read'],
    input: z.object({ ...queryBase, day: LocalDateSchema }),
    output: SalesListSchema,
  }),
  'sales.list': query({
    name: 'sales.list',
    summary: {
      de: 'Die Verkäufe eines Zeitraums mit Summen.',
      en: 'The sales of a period with totals.',
    },
    scopes: ['numbers:read'],
    input: z.object({ ...periodInput }),
    output: SalesListSchema,
  }),
  'sales.margins': query({
    name: 'sales.margins',
    summary: {
      de: 'Menge, Umsatz ohne MWST, Wareneinsatz und Deckungsbeitrag je Gericht in einem Zeitraum.',
      en: 'Quantity, net revenue, cost of goods and contribution margin per dish in a period.',
    },
    scopes: ['numbers:read'],
    input: z.object({ ...periodInput }),
    output: SalesMarginsSchema,
  }),
  'sales.menuEngineering': query({
    name: 'sales.menuEngineering',
    summary: {
      de: 'Die verkauften Gerichte nach Beliebtheit und Deckungsbeitrag einordnen (Menu-Engineering).',
      en: 'Classify the dishes sold by popularity and contribution margin (menu engineering).',
    },
    scopes: ['numbers:read'],
    input: z.object({ ...periodInput }),
    output: MenuEngineeringSchema,
  }),
} as const satisfies ContractFragment;
