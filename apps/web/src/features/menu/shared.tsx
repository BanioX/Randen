import type { LocalDate } from '@randen/core';
import { useState } from 'react';
import { menuMessages } from './messages';

const t = menuMessages;

/**
 * The result of a live query, kept while the next one loads: a list that changes under a
 * person's finger shows its last state instead of flashing empty.
 */
export function useLast<TData>(data: TData | undefined): TData | undefined {
  const [last, setLast] = useState(data);
  if (data !== undefined && data !== last) {
    setLast(data);
  }
  return data ?? last;
}

/** The open points of a dish in one line: «Preis fehlt · Foto fehlt». */
export function problemLine(problems: readonly string[]): string {
  return problems.join(' · ');
}

/** «3 Abschnitte · 14 Gerichte» for a card in a list. */
export function countsLine(sections: number, dishes: number): string {
  return `${t.count.sections(sections)} · ${t.count.dishes(dishes)}`;
}

/**
 * The file of the printed staff list (ADR-0019): the card and the day, in lowercase ASCII,
 * «allergene-abendkarte-2026-11-22.pdf».
 */
export function allergensPdfFileName(cardName: string, day: LocalDate): string {
  const ascii = cardName
    .toLocaleLowerCase('de-CH')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const short = ascii.length <= 60 ? ascii : ascii.slice(0, 60).replace(/-[^-]*$/, '');
  return `allergene-${short === '' ? 'karte' : short}-${day}.pdf`;
}
