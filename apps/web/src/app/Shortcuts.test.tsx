import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SettingsPage } from '../features/settings/SettingsPage';
import { ShortcutsProvider } from './Shortcuts';
import { renderApp } from './test-helpers';

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>;
}

function Page() {
  return (
    <ShortcutsProvider>
      <Where />
      <main>
        <input type="search" aria-label="Suche" />
        <input type="text" aria-label="Name" />
        <button type="button">Knopf</button>
      </main>
    </ShortcutsProvider>
  );
}

const where = () => screen.getByTestId('where').textContent;
const keyDown = (key: string, init: KeyboardEventInit = {}, target: Element = document.body) =>
  fireEvent.keyDown(target, { key, ...init });

afterEach(() => {
  window.localStorage.clear();
});

describe('keyboard shortcuts', { timeout: 15_000 }, () => {
  it('goes to an area with G and a letter, and to «Erfassen» with N', async () => {
    await renderApp(<Page />, { route: '/more' });
    await screen.findByTestId('where');
    expect(where()).toBe('/more');
    keyDown('g');
    keyDown('l');
    await waitFor(
      () => {
        expect(where()).toBe('/stock');
      },
      { timeout: 4000 },
    );
    keyDown('n');
    await waitFor(
      () => {
        expect(where()).toBe('/add');
      },
      { timeout: 4000 },
    );
    keyDown('g');
    keyDown('h');
    await waitFor(
      () => {
        expect(where()).toBe('/');
      },
      { timeout: 4000 },
    );
  });

  it('focuses the search with «/»', async () => {
    await renderApp(<Page />);
    await screen.findByTestId('where');
    keyDown('/', { shiftKey: true });
    expect(document.activeElement).toBe(screen.getByRole('searchbox', { name: 'Suche' }));
  });

  it('does nothing while a person types in a field', async () => {
    await renderApp(<Page />, { route: '/more' });
    await screen.findByTestId('where');
    const field = screen.getByRole('textbox', { name: 'Name' });
    keyDown('n', {}, field);
    keyDown('g', {}, field);
    keyDown('l', {}, field);
    keyDown('?', { shiftKey: true }, field);
    expect(where()).toBe('/more');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('leaves Ctrl, Meta and Alt to the browser', async () => {
    await renderApp(<Page />, { route: '/more' });
    await screen.findByTestId('where');
    for (const modifier of ['ctrlKey', 'metaKey', 'altKey']) {
      keyDown('n', { [modifier]: true });
    }
    expect(where()).toBe('/more');
  });

  it('forgets «G» when another key follows, so «L» alone does nothing', async () => {
    await renderApp(<Page />, { route: '/more' });
    await screen.findByTestId('where');
    keyDown('g');
    keyDown('x');
    keyDown('l');
    expect(where()).toBe('/more');
  });

  it('opens the list with «?», lists the areas, and ignores keys while it is open', async () => {
    await renderApp(<Page />, { route: '/more' });
    await screen.findByTestId('where');
    keyDown('?', { shiftKey: true });
    const dialog = await screen.findByRole('dialog', { name: 'Tastenkürzel' });
    expect(within(dialog).getByText('Suchen')).toBeTruthy();
    expect(within(dialog).getByText('Lager')).toBeTruthy();
    expect(within(dialog).getByText('Diese Liste zeigen')).toBeTruthy();
    // A function that is switched off has no row.
    expect(within(dialog).queryByText('Auslieferung')).toBeNull();
    keyDown('n', {}, dialog);
    keyDown('n');
    expect(where()).toBe('/more');
  });
});

describe('the row in «Einstellungen»', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens the list from the settings on a device with a keyboard and a mouse', async () => {
    const { user } = await renderApp(
      <ShortcutsProvider>
        <SettingsPage />
      </ShortcutsProvider>,
      { route: '/settings' },
    );
    await user.click(await screen.findByRole('button', { name: /Tastenkürzel/ }));
    expect(await screen.findByRole('dialog', { name: 'Tastenkürzel' })).toBeTruthy();
  });

  it('hides the row on a device with touch only', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    await renderApp(
      <ShortcutsProvider>
        <SettingsPage />
      </ShortcutsProvider>,
      { route: '/settings' },
    );
    await screen.findByRole('heading', { level: 1, name: 'Einstellungen' });
    expect(screen.queryByRole('button', { name: /Tastenkürzel/ })).toBeNull();
  });

  it('has no row outside the frame, where nothing listens', async () => {
    await renderApp(<SettingsPage />, { route: '/settings' });
    await screen.findByRole('heading', { level: 1, name: 'Einstellungen' });
    expect(screen.queryByRole('button', { name: /Tastenkürzel/ })).toBeNull();
  });
});
