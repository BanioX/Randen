import { localDate } from '@randen/core';
import { screen } from '@testing-library/react';
import { useSearchParams } from 'react-router';
import { describe, expect, it } from 'vitest';
import { useQueryResult } from './hooks';
import { renderApp } from './test-helpers';

/** A page that reads the journal of the period its address names, and notes every answer. */
function Journal({ seen }: { seen: string[] }) {
  const [params] = useSearchParams();
  const from = localDate(params.get('from') ?? '2026-11-08');
  const result = useQueryResult('stock.journal', { from, to: localDate('2026-11-14') });
  if (result.status === 'ready') {
    seen.push(`${from} ${result.stale === true ? 'stale' : 'fresh'}`);
  }
  return <p>{result.status === 'ready' && result.stale !== true ? `ab ${from}` : 'lädt'}</p>;
}

describe('useQueryResult', () => {
  it('marks the answer to the input before as stale until the new input is answered', async () => {
    const seen: string[] = [];
    const { router } = await renderApp(<Journal seen={seen} />, { route: '/?from=2026-11-08' });
    expect(await screen.findByText('ab 2026-11-08')).toBeTruthy();
    await router.navigate('/?from=2026-11-01');
    expect(await screen.findByText('ab 2026-11-01')).toBeTruthy();
    // In between, the page still had the answer for 8.11.: shown, but marked.
    const between = seen.slice(
      seen.indexOf('2026-11-08 fresh') + 1,
      seen.indexOf('2026-11-01 fresh'),
    );
    expect(between.length).toBeGreaterThan(0);
    expect(between.every((entry) => entry === '2026-11-01 stale')).toBe(true);
  });
});
