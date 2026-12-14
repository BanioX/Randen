import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { paths } from '../../app/paths';
import { renderApp } from '../../app/test-helpers';
import { writeDetailed } from '../../app/view';
import { readPdf } from '../../ui/pdf/test-helpers';
import { pretendInstalledIphone } from '../../ui/test-helpers';
import { productionMessages } from './messages';
import { ProductionRunPage } from './ProductionRunPage';

const t = productionMessages;

describe('ProductionRunPage', () => {
  afterEach(() => {
    writeDetailed(true);
  });

  it('traces every lot that went into the Rotweinjus and shows its label', async () => {
    const view = await renderApp(<ProductionRunPage />, {
      route: '/',
      path: '/production/:productionId',
    });
    const result = await view.t.useCases['production.record']({
      commandId: view.t.cmd(),
      businessId: view.t.businessId,
      recipeId: view.kitchen.recipes.jus.id,
      portions: 1,
    });
    await view.router.navigate(paths.productionRun(result.productionId));
    await screen.findByRole('heading', { level: 1, name: 'Rotweinjus' });
    const ins = screen.getByRole('table', { name: t.runPage.insTitle });
    expect(within(ins).getByText('Zwiebeln')).toBeTruthy();
    expect(within(ins).getByText('CHF 0.44')).toBeTruthy();
    expect(within(ins).getByText('CHF 6.75')).toBeTruthy();
    expect(within(ins).getAllByText('Grosshandel Beispiel').length).toBeGreaterThan(0);
    // The label: name, dates, quantity, the allergens of the ingredients and a code.
    const label = screen.getByRole('region', { name: t.runPage.labelTitle });
    expect(within(label).getByText(/17\.11\.2026/)).toBeTruthy();
    expect(within(label).getByText(/Milch/)).toBeTruthy();
    // The code of a lot is the last eight characters of its id (core `shortCode`, C2).
    expect(
      within(label).getByText(new RegExp(result.outputLotId?.slice(-8) ?? 'none')),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: t.runPage.labelAction })).toBeTruthy();
  });

  it('in the app installed on an iPhone, shares the label as a PDF instead of the notice', async () => {
    const share = vi.fn((_data: ShareData) => Promise.resolve());
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const undo = pretendInstalledIphone({ share, canShare: () => true });
    try {
      const view = await renderApp(<ProductionRunPage />, {
        route: '/',
        path: '/production/:productionId',
      });
      const result = await view.t.useCases['production.record']({
        commandId: view.t.cmd(),
        businessId: view.t.businessId,
        recipeId: view.kitchen.recipes.jus.id,
        portions: 1,
      });
      // «Etikett drucken» after a production: the address asks for the print.
      await view.router.navigate(`${paths.productionRun(result.productionId)}?print=1`);
      expect(await screen.findByText(t.runPage.tapToPrint)).toBeTruthy();
      const buttons = screen.getAllByRole('button', { name: t.runPage.labelAction });
      expect(buttons).toHaveLength(2);
      const button = buttons[1];
      if (button === undefined) {
        throw new Error('No print button next to the hint');
      }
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
      expect(file?.name).toBe('etikett-rotweinjus-2026-11-14.pdf');
      expect(file?.type).toBe('application/pdf');
      const { lines } = await readPdf(file ?? new Blob());
      expect(lines).toContain('Rotweinjus');
      expect(lines).toContain('Milch, Sulfite');
      // No notice: the PDF went to the share sheet.
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(print).not.toHaveBeenCalled();
    } finally {
      undo();
    }
  }, 20_000);

  it('forgets the tap hint of one run when the page shows another run', async () => {
    const share = vi.fn((_data: ShareData) => Promise.resolve());
    const undo = pretendInstalledIphone({ share, canShare: () => true });
    try {
      const view = await renderApp(<ProductionRunPage />, {
        route: '/',
        path: '/production/:productionId',
      });
      const run = () =>
        view.t.useCases['production.record']({
          commandId: view.t.cmd(),
          businessId: view.t.businessId,
          recipeId: view.kitchen.recipes.jus.id,
          portions: 1,
        });
      const first = await run();
      const second = await run();
      await view.router.navigate(`${paths.productionRun(first.productionId)}?print=1`);
      expect(await screen.findByText(t.runPage.tapToPrint)).toBeTruthy();
      await view.router.navigate(paths.productionRun(second.productionId));
      await screen.findByRole('heading', { level: 1, name: 'Rotweinjus' });
      await waitFor(() => {
        expect(screen.queryByText(t.runPage.tapToPrint)).toBeNull();
      });
      expect(screen.getAllByRole('button', { name: t.runPage.labelAction })).toHaveLength(1);
    } finally {
      undo();
    }
  }, 20_000);

  it('says so when the run does not exist', async () => {
    await renderApp(<ProductionRunPage />, {
      route: paths.productionRun('01900000-0000-7000-8000-00000000dead'),
      path: '/production/:productionId',
    });
    expect(await screen.findByText(t.runPage.notFoundText)).toBeTruthy();
  });
});

describe('ProductionRunPage under «Erweitert»', () => {
  it('shows the cost of the run and the value of its lots only in the detailed view', async () => {
    writeDetailed(false);
    const view = await renderApp(<ProductionRunPage />, {
      route: '/',
      path: '/production/:productionId',
    });
    const result = await view.t.useCases['production.record']({
      commandId: view.t.cmd(),
      businessId: view.t.businessId,
      recipeId: view.kitchen.recipes.jus.id,
      portions: 1,
    });
    await view.router.navigate(paths.productionRun(result.productionId));
    const ins = await screen.findByRole('table', { name: t.runPage.insTitle });
    expect(within(ins).getByText('Zwiebeln')).toBeTruthy();
    expect(screen.queryByText(t.runPage.statCost)).toBeNull();
    expect(screen.queryByText(t.runPage.statPerPortion)).toBeNull();
    expect(within(ins).queryByRole('columnheader', { name: t.runPage.columns.value })).toBeNull();
    expect(within(ins).queryByText('CHF 0.44')).toBeNull();
    // The essentials stay: the portions and the lot.
    expect(screen.getByText(t.runPage.statPortions)).toBeTruthy();
    writeDetailed(true);
    await waitFor(() => {
      expect(screen.getByText(t.runPage.statCost)).toBeTruthy();
    });
    expect(within(ins).getByRole('columnheader', { name: t.runPage.columns.value })).toBeTruthy();
    expect(within(ins).getByText('CHF 0.44')).toBeTruthy();
  });
});
