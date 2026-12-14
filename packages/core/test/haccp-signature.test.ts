import { describe, expect, it } from 'vitest';
import { StaffMemberSchema } from '../src';
import { createUseCases } from '../src/application';
import { createTestContext, seedKitchen } from '../src/testing';

/** TD-55: an entry keeps the initials and name of who signed it, whatever the person is called later. */
async function setup() {
  const t = await createTestContext();
  const kitchen = await seedKitchen(t);
  return { t, kitchen, run: t.useCases, businessId: t.businessId };
}

type Setup = Awaited<ReturnType<typeof setup>>;

async function renameActor(s: Setup, name: string) {
  const row = await s.t.storage.staff.get(s.t.actor);
  if (row === undefined) {
    throw new Error('actor missing');
  }
  await s.t.storage.staff.put({ ...row, name });
}

async function recordAll(s: Setup) {
  await s.run['temperatures.record']({
    commandId: s.t.cmd(),
    businessId: s.businessId,
    kind: 'storage',
    areaId: s.kitchen.areas.cold.id,
    deciC: 30,
  });
  const task = await s.run['hygiene.saveTask']({
    commandId: s.t.cmd(),
    businessId: s.businessId,
    name: 'Abfall leeren',
    frequency: 'daily',
    active: true,
  });
  await s.run['hygiene.check']({
    commandId: s.t.cmd(),
    businessId: s.businessId,
    taskId: task.taskId,
  });
  await s.run['stock.receive']({
    commandId: s.t.cmd(),
    businessId: s.businessId,
    supplierId: s.kitchen.suppliers.butcher.id,
    receivedOn: s.t.clock.today(),
    tempDeciC: 30,
    checkOk: true,
    lines: [
      {
        articleId: s.kitchen.articles.entrecote.id,
        quantity: 1000,
        lineTotalRappen: 6400,
        areaId: s.kitchen.areas.cold.id,
      },
    ],
  });
  return task.taskId;
}

function period(s: Setup) {
  const day = s.t.clock.today();
  return { businessId: s.businessId, from: day, to: day };
}

describe('signatures of the self-control (TD-55)', () => {
  it('stores initials and name on every entry that records who did it', async () => {
    const s = await setup();
    await recordAll(s);
    const [logs, checks, deliveries] = await Promise.all([
      s.t.storage.temperatureLogs.ofBusiness(s.businessId),
      s.t.storage.hygieneChecks.ofBusiness(s.businessId),
      s.t.storage.deliveries.ofBusiness(s.businessId),
    ]);
    // Two readings: the one recorded by hand and the one at the door.
    expect(logs).toHaveLength(2);
    for (const log of logs) {
      expect(log).toMatchObject({ measuredByInitials: 'TE', measuredByName: 'Testperson' });
    }
    expect(checks[0]).toMatchObject({ doneByInitials: 'TE', doneByName: 'Testperson' });
    expect(deliveries[0]).toMatchObject({ receivedByInitials: 'TE', receivedByName: 'Testperson' });
  });

  it('keeps the old initials and name in the report after the person is renamed', async () => {
    const s = await setup();
    const taskId = await recordAll(s);
    await renameActor(s, 'Berta Neu');
    const report = await s.run['haccp.report'](period(s));
    expect(report.tasks[0]?.cells[0]).toMatchObject({ state: 'done', initials: 'TE' });
    expect(report.receipts[0]?.initials).toBe('TE');
    expect(report.people).toEqual([{ initials: 'TE', name: 'Testperson' }]);
    const list = await s.run['temperatures.list'](period(s));
    expect(list.logs.map((log) => log.measuredByName)).toEqual(['Testperson', 'Testperson']);
    const today = await s.run['hygiene.tasks']({ businessId: s.businessId });
    expect(today.tasks.find((task) => task.id === taskId)?.lastDoneByName).toBe('Testperson');
  });

  it('signs a new entry with the name at that moment', async () => {
    const s = await setup();
    await renameActor(s, 'Berta Neu');
    await recordAll(s);
    const report = await s.run['haccp.report'](period(s));
    expect(report.tasks[0]?.cells[0]?.initials).toBe('BN');
    expect(report.people).toEqual([{ initials: 'BN', name: 'Berta Neu' }]);
  });

  it('falls back to the current initials for old rows without a signature', async () => {
    const s = await setup();
    await recordAll(s);
    for (const check of await s.t.storage.hygieneChecks.ofBusiness(s.businessId)) {
      const old = { ...check };
      delete old.doneByInitials;
      delete old.doneByName;
      await s.t.storage.hygieneChecks.put(old);
    }
    await renameActor(s, 'Berta Neu');
    const report = await s.run['haccp.report'](period(s));
    expect(report.tasks[0]?.cells[0]?.initials).toBe('BN');
  });

  it('lists both people when the same initials stand for different names', async () => {
    const s = await setup();
    await renameActor(s, 'Anna Meier');
    await recordAll(s);
    // Anna is renamed; a newcomer takes the free initials «AM».
    await renameActor(s, 'Bea Keller');
    const now = s.t.clock.now();
    const newcomer = s.t.ids.next();
    await s.t.storage.staff.add(
      StaffMemberSchema.parse({
        id: newcomer,
        businessId: s.businessId,
        createdAt: now,
        updatedAt: now,
        name: 'Arno Moser',
        role: 'cook',
        active: true,
      }),
    );
    const other = createUseCases({ ...s.t.ctx, actor: newcomer });
    await other['temperatures.record']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      kind: 'storage',
      areaId: s.kitchen.areas.cold.id,
      deciC: 20,
    });
    const report = await s.run['haccp.report'](period(s));
    expect(report.people).toEqual([
      { initials: 'AM', name: 'Anna Meier' },
      { initials: 'AM', name: 'Arno Moser' },
    ]);
  });

  it('still knows a removed person: their entries and initials stay', async () => {
    const s = await setup();
    await recordAll(s);
    const row = await s.t.storage.staff.get(s.t.actor);
    if (row === undefined) {
      throw new Error('actor missing');
    }
    await s.t.storage.staff.put({ ...row, deletedAt: s.t.clock.now() });
    // Removed rows are still returned by the storage, which the index relies on.
    expect(await s.t.storage.staff.ofBusiness(s.businessId)).toContainEqual(
      expect.objectContaining({ id: s.t.actor, deletedAt: s.t.clock.now() }),
    );
    for (const check of await s.t.storage.hygieneChecks.ofBusiness(s.businessId)) {
      const old = { ...check };
      delete old.doneByInitials;
      delete old.doneByName;
      await s.t.storage.hygieneChecks.put(old);
    }
    const report = await s.run['haccp.report'](period(s));
    expect(report.tasks[0]?.cells[0]?.initials).toBe('TE');
    expect(report.people).toEqual([{ initials: 'TE', name: 'Testperson' }]);
  });

  it('stores no signature for an actor who is not on the team', async () => {
    const s = await setup();
    const stranger = s.t.ids.next();
    const other = createUseCases({ ...s.t.ctx, actor: stranger });
    await other['temperatures.record']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      kind: 'storage',
      areaId: s.kitchen.areas.cold.id,
      deciC: 30,
    });
    const task = await other['hygiene.saveTask']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      name: 'Abfall leeren',
      frequency: 'daily',
      active: true,
    });
    await other['hygiene.check']({
      commandId: s.t.cmd(),
      businessId: s.businessId,
      taskId: task.taskId,
    });
    const [log] = await s.t.storage.temperatureLogs.ofBusiness(s.businessId);
    const [check] = await s.t.storage.hygieneChecks.ofBusiness(s.businessId);
    for (const key of ['measuredByInitials', 'measuredByName']) {
      expect(log).not.toHaveProperty(key);
    }
    for (const key of ['doneByInitials', 'doneByName']) {
      expect(check).not.toHaveProperty(key);
    }
  });
});
