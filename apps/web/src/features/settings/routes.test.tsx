import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { settingsRoutes } from './routes';

function Address() {
  const { pathname, search, hash } = useLocation();
  return <p>{`Adresse: ${pathname}${search}${hash}`}</p>;
}

/** The old settings addresses under /more, with stand-ins for the pages they lead to. */
const open = (address: string) => {
  const moved = settingsRoutes.filter((route) => route.path === 'more/*');
  const router = createMemoryRouter(
    [
      ...moved,
      { path: 'more', element: <h1>Mehr</h1> },
      { path: 'settings/*', element: <Address /> },
      { path: 'settings', element: <Address /> },
    ],
    { initialEntries: [address] },
  );
  render(<RouterProvider router={router} />);
  return router;
};

describe('old settings addresses (ADR-0036)', () => {
  it('lead to /settings and keep the query and the hash', async () => {
    const router = open('/more/data?x=1#y');
    expect(await screen.findByText('Adresse: /settings/data?x=1#y')).toBeTruthy();
    // The old address is replaced, so a step back does not land on it again.
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('keep the demo link that loads at once', async () => {
    open('/more/demo?load=1');
    expect(await screen.findByText('Adresse: /settings/demo?load=1')).toBeTruthy();
  });

  it('leave «Mehr» itself alone', async () => {
    open('/more');
    expect(await screen.findByRole('heading', { level: 1, name: 'Mehr' })).toBeTruthy();
  });
});
