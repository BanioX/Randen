import {
  addDays,
  allergenLabel,
  formatPercent,
  formatQuantity,
  formatSwissDate,
  type LocalDate,
  type PlanEntryView,
  type PlanLineDay,
  type PlanLineWarning,
  type ProductionLabel,
} from '@randen/core';
import { productionMessages } from './messages';

const t = productionMessages;

/**
 * What the printed papers of the feature say, for the page and for its PDF alike (ADR-0019):
 * the page draws these words, the PDF writes them, so both always agree.
 */

/** One line of the label: the word on the left, the value on the right. */
export interface LabelFact {
  label: string;
  value: string;
}

/** The allergens of a label; «keine» only for a declaration that is complete. */
function allergenValue(label: ProductionLabel, allergens: string): string {
  if (!label.incomplete) {
    return allergens === '' ? t.label.noAllergens : allergens;
  }
  return allergens === '' ? t.label.notChecked : `${allergens} · ${t.label.partlyChecked}`;
}

/** The facts of a label in the order of the card: dates, quantity, diet, allergens, who. */
export function labelFacts(label: ProductionLabel): LabelFact[] {
  const allergens = label.allergens.map(allergenLabel).join(', ');
  const traces = label.traces.map(allergenLabel).join(', ');
  return [
    { label: t.label.producedOn, value: formatSwissDate(label.producedOn) },
    ...(label.useBy === undefined || label.dateKind === undefined
      ? []
      : [{ label: t.dateKinds[label.dateKind], value: formatSwissDate(label.useBy) }]),
    {
      label: t.label.quantity,
      value:
        label.quantity === undefined || label.unit === undefined
          ? t.label.portions(label.portions)
          : formatQuantity(label.quantity, label.unit),
    },
    ...(label.diet === undefined ? [] : [{ label: t.label.diet, value: t.diets[label.diet] }]),
    { label: t.label.allergens, value: allergenValue(label, allergens) },
    ...(traces === '' ? [] : [{ label: t.label.traces, value: traces }]),
    ...(label.producedByName === undefined
      ? []
      : [{ label: t.label.producedBy, value: label.producedByName }]),
  ];
}

/** «Code 0000a1b2», the last line of the label. */
export function labelCode(label: ProductionLabel): string {
  return `${t.label.code} ${label.code}`;
}

/**
 * A name as part of a file name: lowercase ASCII, umlauts in their two-letter forms, other
 * accents dropped, words joined with «-». `fallback` stands in for a name with no letter left.
 */
export function fileSlug(name: string, fallback: string): string {
  const slug = name
    .toLocaleLowerCase('de-CH')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug === '' ? fallback : slug;
}

/** The file of a label: the product and the day it was produced, «etikett-rotweinjus-2026-11-14.pdf». */
export function labelFileName(label: ProductionLabel): string {
  return t.label.fileName(fileSlug(label.name, t.label.fileFallback), label.producedOn);
}

/** What a line of a day declares: «Fisch, Milch · Spuren: Sellerie», or that it has none. */
export function lineDeclaration(line: PlanLineDay): string {
  const allergens = line.allergens.map(allergenLabel).join(', ');
  const traces = line.traces.map(allergenLabel).join(', ');
  const shown = line.declarationIncomplete
    ? allergens === ''
      ? t.plan.allergensNotChecked
      : `${allergens} · ${t.plan.allergensPartlyChecked}`
    : allergens === ''
      ? t.plan.allergensNone
      : allergens;
  return `${shown}${traces === '' ? '' : ` · ${t.label.traces}: ${traces}`}`;
}

/** A promise of a line its dishes do not keep, in words; empty for a warning without detail. */
export function lineWarning(warning: PlanLineWarning): string {
  if (warning.kind === 'diet' && warning.requiredDiet !== undefined && warning.diet !== undefined) {
    return t.plan.warningDiet(t.diets[warning.requiredDiet], t.diets[warning.diet]);
  }
  if (warning.kind === 'unchecked') {
    if (warning.allergen !== undefined) {
      return t.plan.warningUnchecked(`frei von ${allergenLabel(warning.allergen)}`);
    }
    return warning.requiredDiet === undefined
      ? ''
      : t.plan.warningUnchecked(t.diets[warning.requiredDiet]);
  }
  return warning.allergen === undefined
    ? ''
    : t.plan.warningAllergen(allergenLabel(warning.allergen), warning.trace === true);
}

/**
 * How an entry stands, as its badge on the plan says it: «Produziert», or under «Erweitert» the
 * share of goods with its judgement («28 %, im Ziel») or «Preis fehlt». Empty otherwise.
 */
export function entryStatus(entry: PlanEntryView, detailed: boolean): string {
  if (entry.produced) {
    return t.plan.producedBadge;
  }
  if (!detailed) {
    return '';
  }
  if (entry.marginStatus === 'unknown' || entry.foodCostBps === undefined) {
    return t.margin[entry.marginStatus];
  }
  return t.plan.marginWords(formatPercent(entry.foodCostBps), t.margin[entry.marginStatus]);
}

/**
 * The file of a week of the plan: the year and number of its ISO week, «menueplan-2026-kw46.pdf».
 * The year is the one of the week's Thursday, as the week number counts it.
 */
export function planFileName(monday: LocalDate, week: number): string {
  return t.print.fileName(addDays(monday, 3).slice(0, 4), week);
}

/** «Menüplan KW 46», the title of the printed week. */
export function planTitle(week: number): string {
  return `${t.print.weekTitle} ${t.plan.week(week)}`;
}

/** The foot of a day: its portions, under «Erweitert» revenue and goods, and what has no price. */
export function dayTotals(
  day: { portions: number; unpricedEntries: number },
  revenue: string | undefined,
): string[] {
  return [
    t.plan.dayTotals(day.portions),
    ...(revenue === undefined ? [] : [revenue]),
    ...(day.unpricedEntries > 0 ? [t.plan.unpriced(day.unpricedEntries)] : []),
  ];
}
