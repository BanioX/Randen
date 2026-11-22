import { allergenLabel, formatQuantity, formatSwissDate, type ProductionLabel } from '@randen/core';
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
    { label: t.label.diet, value: t.diets[label.diet] },
    { label: t.label.allergens, value: allergens === '' ? t.label.noAllergens : allergens },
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
