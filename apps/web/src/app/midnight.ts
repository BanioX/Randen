import { HOME_TIME_ZONE } from '@randen/core';

/** A little after midnight, so the clock has surely turned when the timer fires. */
const MARGIN_MS = 1000;

/**
 * Milliseconds from `at` to the next midnight in Zurich (plus a second of margin). Read off the
 * wall clock of Zurich, so the 23 and 25 hour days of the clock change come out right enough:
 * the timer re-arms itself every time it fires.
 */
export function msUntilZurichMidnight(at: number): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: HOME_TIME_ZONE,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(at));
  const part = (type: string) => Number(parts.find((entry) => entry.type === type)?.value ?? 0);
  const secondsOfDay = part('hour') * 3600 + part('minute') * 60 + part('second');
  const fraction = at % 1000;
  return (86_400 - secondsOfDay) * 1000 - fraction + MARGIN_MS;
}
