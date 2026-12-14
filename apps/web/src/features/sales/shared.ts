import { addDays, localDate, LocalDateSchema, type LocalDate } from '@randen/core';
import { salesMessages as t } from './messages';

/** The day in the address, or today when it is missing, no real day or still to come. */
export function parseDay(raw: string | null, today: LocalDate): LocalDate {
  const parsed = LocalDateSchema.safeParse(raw ?? '');
  // A day to come has no sales yet: the address never leads there.
  return parsed.success && parsed.data <= today ? parsed.data : today;
}

/** `Sa, 14.11.2026` for a day. */
export function dayText(day: LocalDate): string {
  const weekday = t.day.weekdays[new Date(`${day}T12:00:00Z`).getUTCDay()] ?? '';
  return `${weekday}, ${day.slice(8, 10)}.${day.slice(5, 7)}.${day.slice(0, 4)}`;
}

/** The periods of the margins and of the menu engineering, kept in the address. */
export const PERIODS = ['7', '30', 'month'] as const;
export type Period = (typeof PERIODS)[number];

export function parsePeriod(raw: string | null): Period {
  return PERIODS.find((period) => period === raw) ?? 'month';
}

/** From and to of a period, ending today; «Monat» runs from the first day to today. */
export function periodRange(period: Period, today: LocalDate): { from: LocalDate; to: LocalDate } {
  if (period === 'month') {
    return { from: localDate(`${today.slice(0, 7)}-01`), to: today };
  }
  return { from: addDays(today, period === '7' ? -6 : -29), to: today };
}
