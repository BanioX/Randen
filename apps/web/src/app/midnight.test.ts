import { describe, expect, it } from 'vitest';
import { msUntilZurichMidnight } from './midnight';

const MARGIN = 1000;
const until = (iso: string) => msUntilZurichMidnight(Date.parse(iso)) - MARGIN;

describe('msUntilZurichMidnight', () => {
  it('reaches midnight on an ordinary winter day', () => {
    expect(until('2026-11-14T22:59:00Z')).toBe(60_000);
  });

  it('reaches midnight on the 23 hour day of spring (29.3.2026)', () => {
    // 00:00:01 in Zurich on 29.3., midnight of 30.3. is 2026-03-29T22:00:00Z.
    expect(until('2026-03-28T23:00:01Z')).toBe(
      Date.parse('2026-03-29T22:00:00Z') - Date.parse('2026-03-28T23:00:01Z'),
    );
  });

  it('reaches midnight on the 25 hour day of autumn (25.10.2026)', () => {
    // 00:00:01 in Zurich on 25.10., midnight of 26.10. is 2026-10-25T23:00:00Z.
    expect(until('2026-10-24T22:00:01Z')).toBe(
      Date.parse('2026-10-25T23:00:00Z') - Date.parse('2026-10-24T22:00:01Z'),
    );
  });

  it('reaches midnight in summer', () => {
    expect(until('2026-07-01T21:30:00.250Z')).toBe(30 * 60_000 - 250);
  });
});
