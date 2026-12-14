import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AppShell } from '../../app/AppShell';
import { MorePage } from '../../app/MorePage';
import { renderApp } from '../../app/test-helpers';
import { writeDetailed } from '../../app/view';
import { FeaturesPage } from './FeaturesPage';

afterEach(() => {
  window.localStorage.clear();
});

const tabBar = async () => {
  const tabs = (await screen.findAllByRole('navigation', { name: 'Hauptnavigation' })).at(-1);
  if (tabs === undefined) {
    throw new Error('Expected the tab bar');
  }
  return tabs;
};

describe('Funktionen (ADR-0015)', () => {
  it('switches a function of the business', async () => {
    const { user, t } = await renderApp(<FeaturesPage />, { route: '/settings/features' });
    expect(await screen.findByRole('heading', { level: 1, name: 'Funktionen' })).toBeTruthy();
    // A business from before the setup on a detailed device: every function is on.
    const market = screen.getByRole('switch', { name: /Einkauf im Markt/ });
    expect((market as HTMLInputElement).checked).toBe(true);
    await user.click(market);
    await expect
      .poll(async () => (await t.storage.businesses.get(t.businessId))?.modules)
      .not.toContain('market');
    await waitFor(() => {
      expect(
        screen.getByRole<HTMLInputElement>('switch', { name: /Einkauf im Markt/ }).checked,
      ).toBe(false);
    });
    // The view of this device lives on the settings page (ADR-0036).
    expect(screen.queryByRole('switch', { name: /Erweitert/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Einstellungen/ }).getAttribute('href')).toBe(
      '/settings',
    );
  });

  it('switches off what needs a function together with it', async () => {
    const { user, t } = await renderApp(<FeaturesPage />, { route: '/settings/features' });
    await user.click(await screen.findByRole('switch', { name: /^Produktion/ }));
    await expect
      .poll(async () => (await t.storage.businesses.get(t.businessId))?.modules)
      .not.toContain('dispatch');
  });

  it('offers no «Auslieferung» even for a business that has it on (ADR-0037)', async () => {
    const { t } = await renderApp(<FeaturesPage />, { route: '/settings/features' });
    await t.useCases['business.update']({
      commandId: t.cmd(),
      businessId: t.businessId,
      modules: ['production', 'dispatch'],
    });
    expect(await screen.findByRole('switch', { name: /^Produktion/ })).toBeTruthy();
    expect(screen.queryByRole('switch', { name: /Auslieferung/ })).toBeNull();
  });

  it('keeps a hidden «Auslieferung» in the stored list when another function is switched', async () => {
    const { user, t } = await renderApp(<FeaturesPage />, { route: '/settings/features' });
    await t.useCases['business.update']({
      commandId: t.cmd(),
      businessId: t.businessId,
      modules: ['production', 'dispatch', 'market'],
    });
    await screen.findByRole('switch', { name: /Einkauf im Markt/ });
    await waitFor(() => {
      expect(
        screen.getByRole<HTMLInputElement>('switch', { name: /Einkauf im Markt/ }).checked,
      ).toBe(true);
    });
    await user.click(screen.getByRole('switch', { name: /Einkauf im Markt/ }));
    await expect
      .poll(async () => (await t.storage.businesses.get(t.businessId))?.modules)
      .toEqual(['production', 'dispatch']);
  });

  it('shows a new business only the essentials on «Mehr» until its setup', async () => {
    writeDetailed(false);
    await renderApp(<MorePage />, { route: '/more' });
    expect(await screen.findByRole('link', { name: 'Einkauf' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Artikel' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Produktion' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Zahlen' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Wo ist was?' })).toBeNull();
  });

  it('follows the functions of the business on «Mehr» and in the five targets', async () => {
    const { t } = await renderApp(
      <>
        <AppShell />
        <MorePage />
      </>,
      { route: '/more', routes: [] },
    );
    expect(await screen.findByRole('link', { name: 'Zahlen' })).toBeTruthy();
    await t.useCases['business.update']({
      commandId: t.cmd(),
      businessId: t.businessId,
      modules: ['menu_card', 'market'],
    });
    await expect.poll(() => screen.queryByRole('link', { name: 'Zahlen' })).toBeNull();
    // With the market and no ordering, the shopping list is the fourth target, the recipes move
    // to «Mehr».
    expect(
      within(await tabBar())
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Heute', 'Lager', 'Erfassen', 'Einkauf', 'Mehr']);
    expect(screen.getAllByRole('link', { name: 'Rezepte' })).toHaveLength(1);
  });
});
