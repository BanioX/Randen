import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppShell } from './AppShell';
import { defaultTargets, navGroups } from './nav';
import { routes } from './routes';
import { renderApp } from './test-helpers';

const navigations = async () => {
  const [sidebar, tabs] = await screen.findAllByRole('navigation', { name: 'Hauptnavigation' });
  if (sidebar === undefined || tabs === undefined) {
    throw new Error('Expected a sidebar and a tab bar');
  }
  return { sidebar, tabs };
};

const linksOf = (nav: HTMLElement) =>
  within(nav)
    .getAllByRole('link')
    .map((link) => `${link.textContent} ${link.getAttribute('href') ?? ''}`);

const gear = () => screen.getByRole('link', { name: 'Einstellungen' });

describe('AppShell (ADR-0036)', () => {
  it('shows the same five targets in the side bar and in the tab bar', async () => {
    await renderApp(<AppShell />, { route: '/' });
    const { sidebar, tabs } = await navigations();
    expect(linksOf(sidebar)).toEqual([
      'Heute /',
      'Lager /stock',
      'Erfassen /add',
      'Rezepte /recipes',
      'Mehr /more',
    ]);
    expect(linksOf(tabs)).toEqual(linksOf(sidebar));
    // The business stays in sight; the brand is no link.
    const name = within(sidebar).getByText('Testküche');
    expect(name.closest('a')).toBeNull();
  });

  it('has one gear «Einstellungen»: on the phone on «Heute» and «Mehr», from 768 px everywhere', async () => {
    const { router } = await renderApp(<AppShell />, { route: '/stock' });
    await navigations();
    expect(screen.getAllByRole('link', { name: 'Einstellungen' })).toHaveLength(1);
    expect(gear().getAttribute('href')).toBe('/settings');
    expect(gear().getAttribute('aria-current')).toBeNull();
    const row = gear().parentElement;
    expect(row?.className.split(' ')).toEqual(expect.arrayContaining(['hidden', 'md:flex']));
    // The gear sits between the side bar and the page, so Tab reaches it before the content.
    const main = screen.getByRole('main');
    expect(row?.compareDocumentPosition(main)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

    await router.navigate('/');
    await waitFor(() => {
      expect(gear().parentElement?.className.split(' ')).toContain('flex');
    });
    expect(gear().parentElement?.className.split(' ')).not.toContain('hidden');
  });

  it('marks the gear on the settings and no target', async () => {
    await renderApp(<AppShell />, { route: '/settings/data' });
    const { sidebar, tabs } = await navigations();
    expect(gear().getAttribute('aria-current')).toBe('page');
    expect(within(sidebar).queryAllByRole('link', { current: 'page' })).toHaveLength(0);
    expect(within(tabs).queryAllByRole('link', { current: 'page' })).toHaveLength(0);
  });

  it('marks the area a page belongs to', async () => {
    await renderApp(<AppShell />, { route: '/stock/receive' });
    const { sidebar, tabs } = await navigations();
    for (const nav of [sidebar, tabs]) {
      expect(within(nav).getByRole('link', { name: 'Lager' }).getAttribute('aria-current')).toBe(
        'page',
      );
    }
    expect(gear().getAttribute('aria-current')).toBeNull();
  });

  it('has a page for every target and every area', () => {
    const shell = routes[0]?.children ?? [];
    const patterns = shell.map((route) => (route.index === true ? '' : (route.path ?? '')));
    const reachable = (to: string) => {
      const path = to.replace(/^\//, '');
      return patterns.some(
        (pattern) => pattern === path || (pattern.endsWith('/*') && path === pattern.slice(0, -2)),
      );
    };
    for (const item of [...navGroups.flatMap((group) => group.items), ...defaultTargets]) {
      expect(reachable(item.to), item.to).toBe(true);
    }
    expect(reachable('/settings')).toBe(true);
  });
});
