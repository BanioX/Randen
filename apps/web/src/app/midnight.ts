import { HOME_TIME_ZONE } from '@randen/core';

/** A little after midnight, so the clock has surely turned when the timer fires. */
const MARGIN_MS = 1000;

const wallClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: HOME_TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

/** The wall clock of Zurich at `at`, as if it were UTC, to the whole second. */
function wallOf(at: number): { y: number; m: number; d: number; asUtc: number } {
  const parts = wallClock.formatToParts(new Date(at));
  const part = (type: string) => Number(parts.find((entry) => entry.type === type)?.value ?? 0);
  const y = part('year');
  const m = part('month');
  const d = part('day');
  return { y, m, d, asUtc: Date.UTC(y, m - 1, d, part('hour'), part('minute'), part('second')) };
}

/** How far the wall clock of Zurich runs ahead of UTC at `at` (one or two hours). */
function offsetAt(at: number): number {
  const whole = at - (((at % 1000) + 1000) % 1000);
  return wallOf(whole).asUtc - whole;
}

/**
 * Milliseconds from `at` to the next midnight in Zurich (plus a second of margin). The offset is
 * read at midnight itself, so the 23 hour day in spring and the 25 hour day in autumn come out
 * exact; the clock changes at two or three in the night, never at midnight.
 */
export function msUntilZurichMidnight(at: number): number {
  const { y, m, d } = wallOf(at);
  const nextMidnightWall = Date.UTC(y, m - 1, d + 1);
  const guess = nextMidnightWall - offsetAt(at);
  const midnight = nextMidnightWall - offsetAt(guess);
  return midnight - at + MARGIN_MS;
}
