import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../app/test-helpers';
import { AboutPage } from './AboutPage';

describe('Über Onestrand Kitchen', () => {
  it('shows the figures of this device, that the data stays here, and that the app is a help', async () => {
    await renderApp(<AboutPage />, { route: '/settings/about', path: '/settings/about' });
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Über Onestrand Kitchen' }),
    ).toBeTruthy();
    expect(await screen.findByText('Artikel')).toBeTruthy();
    expect(screen.getByText('Lagerbewegungen vom 13.11.2026 bis zum 13.11.2026.')).toBeTruthy();
    expect(screen.getByText('Noch keine Fotos.')).toBeTruthy();
    expect(screen.getByText(/Die Daten bleiben auf diesem Gerät/)).toBeTruthy();
    expect(screen.getByText(/Die App ist ein Hilfsmittel/)).toBeTruthy();
    expect(
      screen.getByText('Lizenz: GNU AGPLv3 (AGPL-3.0-only). Copyright (C) 2026 Alban Hyseni.'),
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Styleguide ansehen' }).getAttribute('href')).toBe(
      '/styleguide',
    );
  });

  it('explains how to put the app on the Home Screen, while it runs in a browser tab', async () => {
    await renderApp(<AboutPage />, { route: '/settings/about', path: '/settings/about' });
    expect(await screen.findByText('Auf den Home-Bildschirm legen')).toBeTruthy();
    expect(screen.getByText(/Zum Home-Bildschirm/)).toBeTruthy();
    expect(screen.getByText(/Android \(Chrome\)/)).toBeTruthy();
    expect(screen.getByText(/Chrome oder Edge/)).toBeTruthy();
  });

  it('hides the guide once the app runs from the Home Screen', async () => {
    const matchMedia = vi.fn(() => ({ matches: true }));
    vi.stubGlobal('matchMedia', matchMedia);
    try {
      await renderApp(<AboutPage />, { route: '/settings/about', path: '/settings/about' });
      await screen.findByText('Artikel');
      expect(screen.queryByText('Auf den Home-Bildschirm legen')).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('counts the photos and tells their size', async () => {
    const { t, kitchen } = await renderApp(<AboutPage />, {
      route: '/settings/about',
      path: '/settings/about',
    });
    await screen.findByText('Artikel');
    await t.storage.areas.put({ ...kitchen.areas.dry, photo: 'data:image/png;base64,AAAA' });
    expect(await screen.findByText(/1 Foto, 0 KB/)).toBeTruthy();
  });
});
