import { createTestContext } from '@randen/core/testing';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RandenDb } from '../data/db';
import { dexieStorage } from '../data/dexie-storage';
import { AppDataProvider, useAppData } from './AppData';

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
