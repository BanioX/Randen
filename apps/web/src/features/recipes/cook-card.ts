import { courseLabel, type LocalDate, type OperationOutput } from '@randen/core';
import { recipesMessages } from './messages';

/**
 * What the cook view and its PDF (ADR-0019) say about the amount of a recipe card, in one place,
 * so the page and the paper agree. Pure: the page imports it without the PDF kit.
 */
export type RecipeCard = OperationOutput<'recipes.card'>;

const t = recipesMessages.cook;

/** The batches a component is shown for: at least one. */
export function cookBatches(card: RecipeCard): number {
  return Math.max(1, Math.round(card.portions / card.basePortions));
}

/** «Hauptgang · für 10 Portionen», or for a component «1 Ansatz · ergibt 1 l». */
export function cookSubtitle(card: RecipeCard): string {
  if (card.kind === 'component') {
    const amount = t.forBatches(cookBatches(card));
    return [amount, card.yieldText === undefined ? undefined : t.gives(card.yieldText)]
      .filter(Boolean)
      .join(' · ');
  }
  return `${courseLabel(card.course)} · ${t.forPortions(card.portions)}`;
}

/** Lowercase ASCII for a file name: «Entrecôte mit Jus» is «entrecote-mit-jus». */
function slug(value: string): string {
  const ascii = value
    .toLocaleLowerCase('de-CH')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  // A long name stays readable in the Files app; cut at a word.
  const short = ascii.length <= 60 ? ascii : ascii.slice(0, 60).replace(/-[^-]*$/, '');
  return short === '' ? 'rezept' : short;
}

/**
 * The file of the printed card: the recipe, what it is scaled to and the day,
 * «rezept-rotweinjus-1-ansatz-2026-11-22.pdf».
 */
export function cookPdfFileName(card: RecipeCard, day: LocalDate): string {
  const batches = cookBatches(card);
  const amount =
    card.kind === 'component'
      ? `${String(batches)}-${batches === 1 ? 'ansatz' : 'ansaetze'}`
      : `${String(card.portions)}-${card.portions === 1 ? 'portion' : 'portionen'}`;
  return `rezept-${slug(card.name)}-${amount}-${day}.pdf`;
}
