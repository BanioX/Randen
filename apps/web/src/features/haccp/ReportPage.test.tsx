import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../app/test-helpers';
import { paths } from '../../app/paths';
import { writeDetailed } from '../../app/view';
import { readPdf } from '../../ui/pdf/test-helpers';
import { pretendInstalledIphone } from '../../ui/test-helpers';
import { ReportPage } from './ReportPage';
import { haccpMessages as t } from './messages';

afterEach(() => {
  writeDetailed(true);
  vi.restoreAllMocks();
});

async function renderReport(route = paths.haccpReport()) {
  return renderApp(<ReportPage />, { route, path: paths.haccpReport() });
}

describe('ReportPage', () => {
  it('answers in one sentence, then lists the days, the deviations and the people behind the initials', async () => {
    const view = await renderReport();
    await view.t.useCases['temperatures.record']({
      commandId: view.t.cmd(),
      businessId: view.t.businessId,
      kind: 'storage',
      areaId: view.kitchen.areas.cold.id,
      deciC: 75,
      action: 'Tür war offen.',
    });
    // Saturday 14.11.: the week is 9.11. to 15.11., and 9. to 13.11. have no measurement.
    expect(await screen.findByText(t.report.summary(1, 1, 5), { exact: false })).toBeTruthy();
    expect(screen.getByText(t.report.disclaimer)).toBeTruthy();
    const storage = screen.getByRole('table', { name: t.report.storage.title });
    expect(within(storage).getAllByRole('row')).toHaveLength(8);
    // The section title is on the page once: the caption of the table is only read out.
    expect(storage.querySelector('caption')?.className).toContain('sr-only');
    expect(
      screen.getAllByText(t.report.storage.title, { selector: ':not(.sr-only)' }),
    ).toHaveLength(1);
    expect(within(storage).getByText(t.report.storage.out(1), { exact: false })).toBeTruthy();
    expect(screen.getAllByText('Sa 14.11.').length).toBeGreaterThan(0);
    expect(screen.getByText(t.report.deviations.action('Tür war offen.'))).toBeTruthy();
    expect(screen.getByText(t.report.people.line('TE', 'Testperson'))).toBeTruthy();
    expect(
      screen.getByText(
        t.report.missing.text('09.11.2026, 10.11.2026, 11.11.2026, 12.11.2026, 13.11.2026'),
      ),
    ).toBeTruthy();
  });

  it('keeps a removed area with its readings and says that it was removed (F-09)', async () => {
    const view = await renderReport();
    const areaId = view.kitchen.areas.frozen.id;
    const { businessId } = view.t;
    await view.t.useCases['temperatures.record']({
      commandId: view.t.cmd(),
      businessId,
      kind: 'storage',
      areaId,
      deciC: -190,
    });
    await view.t.useCases['areas.delete']({ commandId: view.t.cmd(), businessId, areaId });
    const storage = await screen.findByRole('table', { name: t.report.storage.title });
    expect(await within(storage).findByText(t.removedArea('Tiefkühlzelle'))).toBeTruthy();
    expect(within(storage).getByText('-19 bis -19 °C')).toBeTruthy();
  });

  it('switches the period in the address: last week has no measurement', async () => {
    const view = await renderReport();
    await view.user.click(await screen.findByRole('radio', { name: t.report.periods.lastWeek }));
    await waitFor(() => {
      expect(view.router.state.location.search).toBe('?zeitraum=lastWeek');
    });
    expect(await screen.findByText(t.report.summary(0, 0, 7), { exact: false })).toBeTruthy();
    // The period is in the header and in the print view: both say it.
    expect(screen.getAllByText(t.report.period('02.11.2026', '08.11.2026')).length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getByText(
        t.report.missing.text(
          '02.11.2026, 03.11.2026, 04.11.2026, 05.11.2026, 06.11.2026, 07.11.2026, 08.11.2026',
        ),
      ),
    ).toBeTruthy();
  });

  it('covers the whole month for «Dieser Monat» and leaves out the days to come', async () => {
    const view = await renderReport();
    await view.user.click(await screen.findByRole('radio', { name: t.report.periods.thisMonth }));
    expect(
      (await screen.findAllByText(t.report.period('01.11.2026', '30.11.2026'))).length,
    ).toBeGreaterThan(0);
    // Only the days up to today count as missing: 1. to 13. November, since 14. is today and has none either.
    expect(screen.getByText(t.report.summary(0, 0, 14), { exact: false })).toBeTruthy();
    expect(view.kitchen.areas.cold).toBeDefined();
  });

  it('prints the report with the window print of the device', async () => {
    const view = await renderReport();
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    await view.user.click(await screen.findByRole('button', { name: t.report.print }));
    expect(print).toHaveBeenCalledTimes(1);
  });

  it('in the app installed on an iPhone, shares the report as a PDF instead of the notice', async () => {
    const share = vi.fn((_data: ShareData) => Promise.resolve());
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const undo = pretendInstalledIphone({ share, canShare: () => true });
    try {
      const view = await renderReport();
      await view.t.useCases['temperatures.record']({
        commandId: view.t.cmd(),
        businessId: view.t.businessId,
        kind: 'storage',
        areaId: view.kitchen.areas.cold.id,
        deciC: 75,
        action: 'Tür war offen.',
      });
      expect(await screen.findByText(t.report.summary(1, 1, 5), { exact: false })).toBeTruthy();
      const button = screen.getByRole('button', { name: t.report.print });
      await waitFor(
        () => {
          expect(button.getAttribute('aria-busy')).toBeNull();
        },
        { timeout: 10_000 },
      );
      await view.user.click(button);
      await waitFor(() => {
        expect(share).toHaveBeenCalledTimes(1);
      });
      const file = share.mock.calls[0]?.[0].files?.[0];
      expect(file?.name).toBe('selbstkontrolle-2026-11-09-bis-2026-11-15.pdf');
      expect(file?.type).toBe('application/pdf');
      const { lines } = await readPdf(file ?? new Blob());
      expect(lines).toContain(t.report.title);
      expect(lines).toContain(t.report.period('09.11.2026', '15.11.2026'));
      expect(lines).toContain('Tür war offen.');
      // No notice: the PDF went to the share sheet.
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(print).not.toHaveBeenCalled();
    } finally {
      undo();
    }
  }, 20_000);

  it('shows a calm sentence for a period with no task and no receipt', async () => {
    await renderReport();
    expect(await screen.findByText(t.report.tasks.empty)).toBeTruthy();
    expect(screen.getByText(t.report.receipts.empty)).toBeTruthy();
    expect(screen.getByText(t.report.summaryReceipts(0, 0))).toBeTruthy();
  });

  it('heads the food limit as Richtwert and writes each limit with that word (ADR-0012)', async () => {
    const view = await renderReport();
    await view.t.useCases['temperatures.record']({
      commandId: view.t.cmd(),
      businessId: view.t.businessId,
      kind: 'cooking',
      label: 'Gemüse',
      deciC: 730,
    });
    const food = await screen.findByRole('table', { name: t.report.food.title });
    expect(within(food).getByRole('columnheader', { name: t.report.food.limitTitle })).toBeTruthy();
    expect(within(food).getByText(t.report.food.limit('mindestens 70 °C'))).toBeTruthy();
    expect(within(food).queryByText('mindestens 70 °C')).toBeNull();
  });

  it('keeps the reading when the device shows the detailed view again', async () => {
    writeDetailed(true);
    await renderReport();
    expect(await screen.findByRole('heading', { level: 1, name: t.report.title })).toBeTruthy();
  });
});
