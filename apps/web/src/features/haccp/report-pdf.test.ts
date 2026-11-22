import { localDate } from '@randen/core';
import { createTestContext, seedKitchen } from '@randen/core/testing';
import { describe, expect, it } from 'vitest';
import { fileMessages } from '../../ui/messages.files';
import { readPdf } from '../../ui/pdf/test-helpers';
import { haccpMessages } from './messages';
import { buildHaccpReportPdf } from './report-pdf';
import { storageText } from './shared';
import type { ReportView } from './types';

const t = haccpMessages;
const r = haccpMessages.report;
const TODAY = localDate('2026-11-14');

/**
 * The test kitchen on Saturday, 14.11.2026, with a week to report, as the page reads it
 * (`haccp.report`): the Kühlzelle out of range with an action, the Tiefkühlzelle in range, a
 * core temperature, the usual cleaning plan with one task done and a goods receipt of 13.11.
 */
async function kitchenWeek(from = '2026-11-09', to = '2026-11-15'): Promise<ReportView> {
  const context = await createTestContext({ today: TODAY });
  const kitchen = await seedKitchen(context);
  const base = { businessId: context.businessId };
  const record = (input: {
    kind: 'storage' | 'cooking';
    deciC: number;
    areaId?: string;
    label?: string;
    action?: string;
  }) =>
    context.useCases['temperatures.record']({
      ...base,
      commandId: context.cmd(),
      ...input,
    });
  await record({
    kind: 'storage',
    areaId: kitchen.areas.cold.id,
    deciC: 75,
    action: 'Tür war offen.',
  });
  await record({ kind: 'storage', areaId: kitchen.areas.frozen.id, deciC: -190 });
  await record({ kind: 'cooking', label: 'Gemüse', deciC: 730 });
  await context.useCases['hygiene.standardPlan']({ ...base, commandId: context.cmd() });
  const { tasks } = await context.useCases['hygiene.tasks']({ ...base });
  const first = tasks[0];
  if (first === undefined) {
    throw new Error('The plan has no task');
  }
  await context.useCases['hygiene.check']({ ...base, commandId: context.cmd(), taskId: first.id });
  await context.useCases['stock.receive']({
    ...base,
    commandId: context.cmd(),
    supplierId: kitchen.suppliers.butcher.id,
    receivedOn: localDate('2026-11-13'),
    documentNumber: 'LS-1001',
    tempDeciC: 30,
    checkOk: true,
    lines: [
      {
        articleId: kitchen.articles.entrecote.id,
        quantity: 1000,
        pricePer1000: 6_200,
        areaId: kitchen.areas.cold.id,
      },
    ],
  });
  return context.useCases['haccp.report']({
    ...base,
    from: localDate(from),
    to: localDate(to),
  });
}

function build(report: ReportView) {
  return buildHaccpReportPdf({ businessName: 'Testküche', report, printedOn: TODAY });
}

describe('the report for the inspection as a PDF', () => {
  it('holds what the printed report holds: period, summary, every table with every column, the names and the disclaimer', async () => {
    const report = await kitchenWeek();
    const blob = await build(report);
    expect(blob.type).toBe('application/pdf');
    const { lines, text, pages } = await readPdf(blob);
    const flat = text.replace(/\n/g, ' ');
    expect(lines).toContain('TESTKÜCHE');
    expect(lines).toContain(r.title);
    expect(lines).toContain(r.period('09.11.2026', '15.11.2026'));
    // The door temperature of the receipt counts as a measurement of 13.11.
    expect(flat).toContain(r.summary(4, 1, 4));
    expect(flat).toContain(r.disclaimer);
    for (const title of [
      r.storage.title,
      r.deviations.title,
      r.food.title,
      r.tasks.title,
      r.receipts.title,
      r.missing.title,
      r.people.title,
    ]) {
      expect(lines).toContain(title.toLocaleUpperCase('de-CH'));
    }
    // Storage: a row per day, a column per area, written as the page writes it.
    const cold = report.areas.find((area) => area.name === 'Kühlzelle');
    expect(cold).toBeDefined();
    expect(lines).toContain('Kühlzelle');
    expect(lines).toContain('Tiefkühlzelle');
    expect(lines).toContain('Sa 14.11.');
    expect(cold === undefined ? '' : storageText(cold, TODAY)).toBe('7.5 bis 7.5 °C, 1 ausserhalb');
    expect(lines).toContain('7.5 bis 7.5 °C, 1 ausserhalb');
    expect(lines).toContain('-19 bis -19 °C');
    // The deviation with its action and who measured.
    expect(lines).toContain('Sa 14.11. 11:00');
    expect(lines).toContain('7.5 °C');
    expect(lines).toContain('Tür war offen.');
    // Food, with the columns the phone hides: the Richtwert and who.
    expect(lines).toContain('Gemüse');
    expect(lines).toContain('73 °C');
    expect(lines).toContain(r.food.limit('mindestens 70 °C'));
    expect(lines).toContain(t.results.ok);
    expect(lines.filter((line) => line === 'Testperson').length).toBeGreaterThanOrEqual(2);
    // The cleaning matrix: a column per day, the initials where a task was done.
    expect(lines).toContain(r.tasks.task);
    expect(lines).toContain('Mo 09');
    expect(lines).toContain('So 15');
    expect(lines).toContain(r.tasks.doneTitle);
    expect(lines).toContain('TE');
    expect(lines).toContain(r.tasks.due(1, 1));
    expect(lines).toContain(r.tasks.legend);
    // The goods receipt with every column.
    expect(lines).toContain('Fr 13.11.');
    expect(lines).toContain('Metzgerei Muster');
    expect(lines).toContain('LS-1001');
    expect(lines).toContain('3 °C');
    expect(lines).toContain(r.receipts.yes);
    expect(flat).toContain(r.missing.text('09.11.2026, 10.11.2026, 11.11.2026, 12.11.2026'));
    expect(lines).toContain(r.people.line('TE', 'Testperson'));
    expect(pages).toBe(2);
    expect(lines).toContain(`${r.title} · Testküche · ${fileMessages.pdf.printedOn('14.11.2026')}`);
    expect(lines).toContain(fileMessages.pdf.page(2, 2));
  });

  it('prints a matrix for every week of a month, the days under their weekday', async () => {
    const report = await kitchenWeek('2026-11-01', '2026-11-30');
    const { lines, pages } = await readPdf(await build(report));
    expect(lines).toContain(r.period('01.11.2026', '30.11.2026'));
    // November 2026: Sunday 1st, four whole weeks, Monday 30th.
    expect(lines.filter((line) => line === r.tasks.task)).toHaveLength(6);
    for (const day of ['So 01', 'Mo 02', 'Mo 09', 'Mo 16', 'Mo 23', 'Mo 30']) {
      expect(lines).toContain(day);
    }
    expect(lines).toContain('Mo 30.11.');
    expect(pages).toBe(5);
    expect(lines).toContain(fileMessages.pdf.page(5, 5));
  });

  it('says calmly what a quiet week has not, and leaves out the names when no one appears', async () => {
    const report = await kitchenWeek('2026-11-02', '2026-11-08');
    const { lines, text } = await readPdf(await build(report));
    expect(text.replace(/\n/g, ' ')).toContain(r.summary(0, 0, 7));
    expect(lines).toContain(r.deviations.empty);
    expect(lines).toContain(r.food.empty);
    expect(lines).toContain(r.receipts.empty);
    expect(lines).not.toContain('TE');
    expect(lines).not.toContain(r.people.title.toLocaleUpperCase('de-CH'));
  });
});
