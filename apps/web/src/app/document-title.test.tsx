import { act, render, screen, waitFor } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { BRAND } from '../brand';
import { PageHeader } from '../ui/PageHeader';
import { windowTitle } from './document-title';
import { NotFoundPage } from './NotFoundPage';
import { renderApp } from './test-helpers';

afterEach(() => {
  document.title = BRAND.name;
});

describe('windowTitle', () => {
  it('names the page before the app', () => {
    expect(windowTitle('Lager')).toBe('Lager · Onestrand Kitchen');
  });

  it('is the name of the app alone without a page', () => {
    expect(windowTitle()).toBe(BRAND.name);
    expect(windowTitle(null)).toBe(BRAND.name);
    expect(windowTitle('  ')).toBe(BRAND.name);
  });
});

describe('the title of the window', () => {
  it('follows the page header and falls back to the app name when the page goes', () => {
    const { rerender, unmount } = render(<PageHeader title="Rezepte" />);
    expect(document.title).toBe('Rezepte · Onestrand Kitchen');
    rerender(<PageHeader title="Lager" />);
    expect(document.title).toBe('Lager · Onestrand Kitchen');
    unmount();
    expect(document.title).toBe(BRAND.name);
  });

  it('shows the name alone where the page asks for it, and ignores a second header', () => {
    render(
      <>
        <PageHeader title="Heute" windowTitle={null} />
        <PageHeader title="Abschnitt" level={2} />
      </>,
    );
    expect(document.title).toBe(BRAND.name);
  });

  it('is set for a page that does not exist', async () => {
    await renderApp(<NotFoundPage />);
    await screen.findByRole('heading', { name: 'Nicht gefunden' });
    expect(document.title).toBe('Nicht gefunden · Onestrand Kitchen');
  });

  it('changes with the route, one page after the other', async () => {
    const { router } = await renderApp(
      <Routes>
        <Route path="/stock" element={<PageHeader title="Lager" />} />
        <Route path="/recipes" element={<PageHeader title="Rezepte" />} />
      </Routes>,
      { route: '/stock' },
    );
    await waitFor(() => {
      expect(document.title).toBe('Lager · Onestrand Kitchen');
    });
    await act(() => router.navigate('/recipes'));
    expect(document.title).toBe('Rezepte · Onestrand Kitchen');
  });
});
