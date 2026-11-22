import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../app/test-helpers';
import { fileMessages } from '../../ui/messages.files';
import { readPdf } from '../../ui/pdf/test-helpers';
import { pretendInstalledIphone } from '../../ui/test-helpers';
import { MonthReportPage } from './MonthReportPage';

describe('Monatsbericht', () => {
  it('shows the business and the month, with the sections of the report', async () => {
    await renderApp(<MonthReportPage />, { route: '/numbers/report' });
    expect(await screen.findByText('Testküche')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Monatsbericht November 2026' })).toBeTruthy();
    for (const name of [
      'Wareneinsatz und Umsatz',
      'Einkauf gegen Budget',
      'Abschreiber',
      'Break-even',
      'Lagerwert',
    ]) {
      expect(screen.getByRole('heading', { name })).toBeTruthy();
    }
    // The receipts of 13.11. are the purchases of the month.
    expect(screen.getAllByText('CHF 537.00').length).toBeGreaterThan(0);
  });

  it('prints with the browser, from the button', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const view = await renderApp(<MonthReportPage />, { route: '/numbers/report' });
    await view.user.click(await screen.findByRole('button', { name: 'Drucken' }));
    expect(print).toHaveBeenCalledTimes(1);
    print.mockRestore();
  });

  it('in the app installed on an iPhone, shares the report as a PDF instead of the notice', async () => {
    const share = vi.fn((_data: ShareData) => Promise.resolve());
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const undo = pretendInstalledIphone({ share, canShare: () => true });
    try {
      const view = await renderApp(<MonthReportPage />, { route: '/numbers/report?month=2026-11' });
      const button = await screen.findByRole('button', { name: 'Drucken' });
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
      expect(file?.name).toBe('monatsbericht-2026-11.pdf');
      expect(file?.type).toBe('application/pdf');
      const { lines } = await readPdf(file ?? new Blob());
      expect(lines).toContain('Monatsbericht November 2026');
      expect(lines).toContain('CHF 537.00');
      expect(screen.queryByText(fileMessages.print.pending)).toBeNull();
      expect(print).not.toHaveBeenCalled();
    } finally {
      undo();
      print.mockRestore();
    }
  }, 20_000);

  it('prints the day of printing, not the last day of the month it reports (guards the printed date)', async () => {
    await renderApp(<MonthReportPage />, { route: '/numbers/report', today: '2026-11-15' });
    expect(await screen.findByText('Gedruckt am 15.11.2026')).toBeTruthy();
    expect(screen.queryByText('Gedruckt am 30.11.2026')).toBeNull();
  });

  it('keeps the day of printing when another month is shown', async () => {
    const view = await renderApp(<MonthReportPage />, {
      route: '/numbers/report',
      today: '2026-11-15',
    });
    await view.user.click(await screen.findByRole('button', { name: 'Vormonat' }));
    expect(await screen.findByRole('heading', { name: 'Monatsbericht Oktober 2026' })).toBeTruthy();
    expect(screen.getByText('Gedruckt am 15.11.2026')).toBeTruthy();
  });

  it('switches the month, and keeps it in the address', async () => {
    const view = await renderApp(<MonthReportPage />, { route: '/numbers/report' });
    await view.user.click(await screen.findByRole('button', { name: 'Vormonat' }));
    expect(view.router.state.location.search).toBe('?month=2026-10');
    expect(await screen.findByRole('heading', { name: 'Monatsbericht Oktober 2026' })).toBeTruthy();
  });
});
