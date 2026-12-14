import { screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderApp } from '../../app/test-helpers';
import { SettingsPage } from './SettingsPage';

afterEach(() => {
  window.localStorage.clear();
});

const open = (name: string) => screen.findByRole('link', { name: new RegExp(name) });

describe('Einstellungen (ADR-0036)', () => {
  it('lists the business, the functions, the team, the data, the demo and the about page', async () => {
    await renderApp(<SettingsPage />, { route: '/settings', path: '/settings' });
    expect(await screen.findByRole('heading', { level: 1, name: 'Einstellungen' })).toBeTruthy();
    expect((await open('Du arbeitest als Testperson')).getAttribute('href')).toBe('/settings/team');
    expect((await open('^Betrieb')).getAttribute('href')).toBe('/settings/business');
    expect((await open('^Funktionen')).getAttribute('href')).toBe('/settings/features');
    expect((await open('^Team')).getAttribute('href')).toBe('/settings/team');
    expect((await open('^Daten und Sicherung')).getAttribute('href')).toBe('/settings/data');
    expect((await open('^Demo-Betrieb')).getAttribute('href')).toBe('/settings/demo');
    expect((await open('^Über Onestrand Kitchen')).getAttribute('href')).toBe('/settings/about');
    // Light and dark follow the device: a row to read, no link.
    expect(screen.getByText('Hell und dunkel').closest('a')).toBeNull();
    expect(screen.getByText('Folgt der Einstellung des Geräts')).toBeTruthy();
  });

  it('hides the team while the function «team» is off', async () => {
    const { t } = await renderApp(<SettingsPage />, { route: '/settings', path: '/settings' });
    await open('^Team');
    await t.useCases['business.update']({
      commandId: t.cmd(),
      businessId: t.businessId,
      modules: ['menu_card', 'ordering'],
    });
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: /^Team/ })).toBeNull();
    });
    expect(screen.queryByRole('link', { name: /Du arbeitest als/ })).toBeNull();
    expect(screen.getByRole('link', { name: /^Daten und Sicherung/ })).toBeTruthy();
  });

  it('switches the view of this device, and nothing in the business', async () => {
    const { user, t } = await renderApp(<SettingsPage />, {
      route: '/settings',
      path: '/settings',
    });
    const detailed = await screen.findByRole('switch', { name: /Erweitert/ });
    expect((detailed as HTMLInputElement).checked).toBe(true);
    const before = await t.storage.businesses.get(t.businessId);
    await user.click(detailed);
    expect(JSON.parse(window.localStorage.getItem('randen:extras') ?? '{}')).toEqual({ on: false });
    expect(await t.storage.businesses.get(t.businessId)).toEqual(before);
  });
});
