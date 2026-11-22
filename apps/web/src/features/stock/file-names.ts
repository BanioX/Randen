import type { LocalDate } from '@randen/core';

/**
 * Names of the PDFs of «Lager» (ADR-0019): lowercase ASCII with the subject and the period or
 * day, so they sort and read well in «Dateien». A light module of its own: the page needs the
 * name before the builder (and jsPDF) is loaded.
 */

/** «Kühlzelle» → «kuehlzelle», «Trockenlager 2» → «trockenlager-2»; umlauts get two letters. */
function slug(value: string): string {
  return value
    .toLocaleLowerCase('de-CH')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function join(parts: readonly string[]): string {
  return parts.filter((part) => part !== '').join('-');
}

/**
 * The journal of a period, narrowed to one type when the page is:
 * «lagerjournal-2026-11-08-bis-2026-11-14.pdf», «lagerjournal-abschreiber-….pdf».
 */
export function journalFileName(from: LocalDate, to: LocalDate, typeLabel?: string): string {
  return `${join(['lagerjournal', slug(typeLabel ?? ''), from, 'bis', to])}.pdf`;
}

/**
 * The count sheet of a day, of one area when the page counts one:
 * «zaehlblatt-2026-11-14.pdf», «zaehlblatt-trockenlager-2026-11-14.pdf».
 */
export function countSheetFileName(day: LocalDate, areaName?: string): string {
  return `${join(['zaehlblatt', slug(areaName ?? ''), day])}.pdf`;
}
