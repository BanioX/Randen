import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MorePage } from './MorePage';
import { defaultTargets } from './nav';
import { renderApp } from './test-helpers';

const groupOf = (name: string) => screen.getByRole('region', { name });

describe('Mehr (ADR-0036)', () => {
  it('lists every area that is not a target, in its group, and no settings', async () => {
    await renderApp(<MorePage />, { route: '/more', path: '/more' });
    expect(await screen.findByRole('heading', { level: 1, name: 'Mehr' })).toBeTruthy();
    const href = (name: string) => screen.getByRole('link', { name }).getAttribute('href');
    expect(
      within(groupOf('Küche'))
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Produktion', 'Menüplan', 'Speisekarte']);
    expect(
      within(groupOf('Lager'))
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Einkauf', 'Wo ist was?', 'Artikel']);
    expect(href('Zahlen')).toBe('/numbers');
    expect(href('Selbstkontrolle')).toBe('/haccp');
    // No target twice: they are one tap away already.
    for (const target of defaultTargets) {
      expect(screen.queryByRole('link', { name: target.label })).toBeNull();
    }
    for (const setting of [
      /^Betrieb/,
      /^Funktionen/,
      /^Daten/,
      /^Demo-Betrieb/,
      /^Über Onestrand Kitchen/,
    ]) {
      expect(screen.queryByRole('link', { name: setting })).toBeNull();
    }
  });

  it('hides a function that is switched off, and a group that becomes empty', async () => {
    const { t } = await renderApp(<MorePage />, { route: '/more', path: '/more' });
    expect(await screen.findByRole('link', { name: 'Produktion' })).toBeTruthy();
    await t.useCases['business.update']({
      commandId: t.cmd(),
      businessId: t.businessId,
      modules: ['menu_card', 'ordering'],
    });
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Produktion' })).toBeNull();
    });
    expect(screen.queryByRole('link', { name: 'Zahlen' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Wo ist was?' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Speisekarte' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Einkauf' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Selbstkontrolle' })).toBeTruthy();
  });

  it('shows no «Auslieferung» even when the business has it on (ADR-0037)', async () => {
    const { t } = await renderApp(<MorePage />, { route: '/more', path: '/more' });
    await t.useCases['business.update']({
      commandId: t.cmd(),
      businessId: t.businessId,
      modules: ['production', 'dispatch'],
    });
    expect(await screen.findByRole('link', { name: 'Produktion' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Auslieferung' })).toBeNull();
  });
});
