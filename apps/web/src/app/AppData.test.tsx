import { toLocalDate, type Clock, type IsoDateTime } from '@randen/core';
import { createTestContext } from '@randen/core/testing';
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RandenDb } from '../data/db';
import { dexieStorage } from '../data/dexie-storage';
import { AppDataProvider, useAppData } from './AppData';

function TodayProbe() {
  return <p data-testid="today">{useAppData().today}</p>;
}

function Probe() {
  return <p data-testid="acting">{useAppData().staffId}</p>;
}

/** A device that remembers `second` as the person at work, and whose backup then changes them. */
async function deviceWithSecond(change: 'remove' | 'deactivate' | 'none') {
  const db = new RandenDb(`test-${crypto.randomUUID()}`);
  const t = await createTestContext({ storage: dexieStorage(db) });
  const { staffId: second } = await t.useCases['staff.save']({
    commandId: t.cmd(),
    businessId: t.businessId,
    name: 'Zweite Person',
    role: 'cook',
    active: true,
  });
  await db.meta.put({ key: 'currentStaffId', value: second });
  const row = await t.storage.staff.get(second);
  if (row === undefined) {
    throw new Error('No second person');
  }
  // What a restored backup can hold: the remembered person removed or switched off.
  if (change === 'remove') {
    await t.storage.staff.put({ ...row, deletedAt: t.clock.now() });
  } else if (change === 'deactivate') {
    await t.storage.staff.put({ ...row, active: false });
  }
  return { db, t, second };
}

async function actingAfterStart(change: 'remove' | 'deactivate' | 'none') {
  const { db, t, second } = await deviceWithSecond(change);
  render(
    <AppDataProvider db={db} clock={t.clock} ids={t.ids}>
      <Probe />
    </AppDataProvider>,
  );
  return { acting: (await screen.findByTestId('acting')).textContent, second, first: t.actor };
}

describe('the person at work after the start (or a restored backup)', () => {
  it('keeps the remembered person while they are active', async () => {
    const { acting, second } = await actingAfterStart('none');
    expect(acting).toBe(second);
  });

  it('does not let a removed person keep booking: the first active person takes over', async () => {
    const { acting, first } = await actingAfterStart('remove');
    expect(acting).toBe(first);
  });

  it('does not let a person who is switched off keep booking', async () => {
    const { acting, first } = await actingAfterStart('deactivate');
    expect(acting).toBe(first);
  });
});

describe('«Heute» at midnight', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('moves to the next day at midnight in Zurich while the app stays open and visible', async () => {
    // 23:59 in Zurich (winter time, UTC+1): one minute before midnight.
    const instant = { at: Date.parse('2026-11-14T22:59:00.000Z') };
    const clock: Clock = {
      now: () => new Date(instant.at).toISOString() as IsoDateTime,
      today: () => toLocalDate(instant.at),
    };
    const db = new RandenDb(`test-${crypto.randomUUID()}`);
    const t = await createTestContext({ storage: dexieStorage(db) });
    vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ['setTimeout', 'clearTimeout'] });
    render(
      <AppDataProvider db={db} clock={clock} ids={t.ids}>
        <TodayProbe />
      </AppDataProvider>,
    );
    expect((await screen.findByTestId('today')).textContent).toBe('2026-11-14');
    // The clock passes midnight; only the timer can tell the page, no visibility change comes.
    instant.at = Date.parse('2026-11-14T23:00:30.000Z');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2 * 60_000);
    });
    expect(screen.getByTestId('today').textContent).toBe('2026-11-15');
  });
});
