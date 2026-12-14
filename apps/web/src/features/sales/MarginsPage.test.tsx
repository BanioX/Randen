import { localDate, rappen, type Id } from '@randen/core';
import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderApp, type AppView } from '../../app/test-helpers';
import { writeDetailed } from '../../app/view';
import { MarginsPage } from './MarginsPage';
import { salesMessages as t } from './messages';

async function sell(view: AppView, recipeId: Id, portions: number, price: number) {
  await view.t.useCases['sales.record']({
    commandId: view.t.cmd(),
    businessId: view.t.businessId,
    soldOn: localDate('2026-11-14'),
    recipeId,
    portions,
    unitPriceRappen: price,
  });
}

describe('MarginsPage', () => {
  it('leads to «Verkäufe erfassen» when nothing was sold', async () => {
    await renderApp(<MarginsPage />, { route: '/numbers/margins' });
    expect(await screen.findByText(t.margins.empty.title)).toBeTruthy();
    const link = screen.getByRole('link', { name: t.margins.empty.action });
    expect(link.getAttribute('href')).toBe('/numbers/sales');
  });

  it('shows revenue net of VAT, cost of goods and contribution per dish', async () => {
    const view = await renderApp(<MarginsPage />, { route: '/numbers/margins' });
    await screen.findByText(t.margins.empty.title);
    await sell(view, view.kitchen.recipes.salmonDish.id, 4, 3400);
    const table = await screen.findByRole('table', { name: t.margins.table });
    const row = within(table).getByText('Lachs mit Rahmsauce').closest('tr');
    expect(row).not.toBeNull();
    // 4 × CHF 34.00 = CHF 136.00 with 8.1 % VAT = CHF 125.81 net.
    expect(within(row as HTMLElement).getAllByText('CHF 125.81').length).toBeGreaterThan(0);
    expect(screen.getByText(/Umsatz der Gerichte ohne Mehrwertsteuer: CHF 125\.81\./)).toBeTruthy();
    expect(screen.queryByText(/Ohne Preis für/)).toBeNull();
  });

  it('shows no margin while a price is missing and names what is missing', async () => {
    const view = await renderApp(<MarginsPage />, { route: '/numbers/margins' });
    await screen.findByText(t.margins.empty.title);
    // The salmon has no price any more: the cost of the dish is only a lower bound.
    await view.t.storage.articles.put({
      ...view.kitchen.articles.salmon,
      pricePer1000: rappen(0),
      updatedAt: view.t.clock.now(),
    });
    await sell(view, view.kitchen.recipes.salmonDish.id, 4, 3400);
    expect(await screen.findByText('Ohne Preis für Lachsfilet')).toBeTruthy();
    const table = screen.getByRole('table', { name: t.margins.table });
    const row = within(table).getByText('Lachs mit Rahmsauce').closest('tr') as HTMLElement;
    expect(within(row).getAllByText('–').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(t.margins.incomplete(1))).toBeTruthy();
    // The table brings its own surface: no card around a card.
    const surface = table.closest('.shadow-card');
    expect(surface).not.toBeNull();
    expect(surface?.parentElement?.closest('.shadow-card') ?? null).toBeNull();
    // The way to fix it is a kit button (44 px), not a bare link.
    const fix = screen.getByRole('link', { name: t.margins.incompleteAction });
    expect(fix.getAttribute('href')).toBe('/articles');
    expect(fix.className).toContain('min-h-11');
  });

  it('links to the menu engineering only in the view «Erweitert»', async () => {
    writeDetailed(false);
    const off = await renderApp(<MarginsPage />, { route: '/numbers/margins' });
    await screen.findByText(t.margins.empty.title);
    await sell(off, off.kitchen.recipes.salmonDish.id, 1, 3400);
    await screen.findByRole('table', { name: t.margins.table });
    expect(screen.queryByRole('link', { name: t.margins.engineering })).toBeNull();
    off.unmount();
    writeDetailed(true);
    try {
      const on = await renderApp(<MarginsPage />, { route: '/numbers/margins' });
      await screen.findByText(t.margins.empty.title);
      await sell(on, on.kitchen.recipes.salmonDish.id, 1, 3400);
      const door = await screen.findByRole('link', { name: t.margins.engineering });
      expect(door.className).toContain('min-h-12');
    } finally {
      window.localStorage.clear();
    }
  });

  describe('on a phone', () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('lists each dish with its figures and keeps «Ohne Preis für …» readable', async () => {
      vi.stubGlobal('matchMedia', () => ({
        matches: false,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }));
      const view = await renderApp(<MarginsPage />, { route: '/numbers/margins' });
      await screen.findByText(t.margins.empty.title);
      await view.t.storage.articles.put({
        ...view.kitchen.articles.salmon,
        pricePer1000: rappen(0),
        updatedAt: view.t.clock.now(),
      });
      await sell(view, view.kitchen.recipes.salmonDish.id, 4, 3400);
      const region = await screen.findByRole('region', { name: t.margins.table });
      expect(screen.queryByRole('table')).toBeNull();
      const item = within(region).getByText('Lachs mit Rahmsauce').closest('li') as HTMLElement;
      expect(within(item).getByText('Ohne Preis für Lachsfilet')).toBeTruthy();
      expect(within(item).getByText(t.margins.revenue)).toBeTruthy();
      expect(within(item).getByText('CHF 125.81')).toBeTruthy();
      expect(within(item).getByText(t.margins.margin).nextElementSibling?.textContent).toBe('–');
      expect(within(region).getByText(t.margins.totals)).toBeTruthy();
    });
  });
});
