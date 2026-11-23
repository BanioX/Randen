import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALLERGENS } from '@randen/core';
import { paths } from '../../app/paths';
import { renderApp } from '../../app/test-helpers';
import { readPdf } from '../../ui/pdf/test-helpers';
import { pretendInstalledIphone } from '../../ui/test-helpers';
import { MenuAllergensPage } from './MenuAllergensPage';
import { menuMessages } from './messages';
import { makeCard, goTo } from './test-helpers';

const t = menuMessages.allergens;
const NOT_A_CARD = '00000000-0000-7000-8000-000000000000';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('MenuAllergensPage', () => {
  it('gives every dish against the fourteen allergens, as a real table', async () => {
    const view = await renderApp(<MenuAllergensPage />, {
      route: `/menu/${NOT_A_CARD}/allergens`,
      path: '/menu/:cardId/allergens',
    });
    const { entrecoteDish, salmonDish } = view.kitchen.recipes;
    const cardId = await makeCard(view, 'Abendkarte', [
      { title: 'Hauptgänge', recipeIds: [entrecoteDish.id, salmonDish.id] },
    ]);
    await goTo(view, paths.menuAllergens(cardId));
    const table = await screen.findByRole('table', { name: t.caption });
    const headers = within(table).getAllByRole('columnheader');
    for (const allergen of ALLERGENS) {
      expect(headers.some((header) => header.textContent.includes(allergen.label))).toBe(true);
    }
    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(3);
    const entrecote = within(table).getByRole('rowheader', { name: /Entrecôte mit Rotweinjus/ });
    expect(entrecote).toBeTruthy();
    expect(
      within(table).getByText('Entrecôte mit Rotweinjus und Kartoffelstock, Milch: enthält'),
    ).toBeTruthy();
    expect(
      within(table).getByText('Entrecôte mit Rotweinjus und Kartoffelstock, Sulfite: enthält'),
    ).toBeTruthy();
    expect(
      within(table).getByText(
        'Entrecôte mit Rotweinjus und Kartoffelstock, Nüsse: nicht enthalten',
      ),
    ).toBeTruthy();
    expect(within(table).getByText('Rindsentrecôte: Schweiz')).toBeTruthy();
    expect(within(table).getByText('Lachs mit Rahmsauce, Fisch: enthält')).toBeTruthy();
    expect(screen.getByRole('button', { name: t.print })).toBeTruthy();
  });

  it('marks traces as possible, not as contained', async () => {
    const view = await renderApp(<MenuAllergensPage />, {
      route: `/menu/${NOT_A_CARD}/allergens`,
      path: '/menu/:cardId/allergens',
    });
    await view.t.storage.recipes.put({ ...view.kitchen.recipes.salmonDish, extraTraces: ['nuts'] });
    const cardId = await makeCard(view, 'Abendkarte', [
      { title: 'Hauptgänge', recipeIds: [view.kitchen.recipes.salmonDish.id] },
    ]);
    await goTo(view, paths.menuAllergens(cardId));
    expect(await screen.findByText('Lachs mit Rahmsauce, Nüsse: Spuren möglich')).toBeTruthy();
  });

  it('in the app installed on an iPhone, shares the list as a PDF instead of the dead dialog', async () => {
    const share = vi.fn((_data: ShareData) => Promise.resolve());
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const undo = pretendInstalledIphone({ share, canShare: () => true });
    try {
      const view = await renderApp(<MenuAllergensPage />, {
        route: `/menu/${NOT_A_CARD}/allergens`,
        path: '/menu/:cardId/allergens',
      });
      const { entrecoteDish, salmonDish } = view.kitchen.recipes;
      const cardId = await makeCard(view, 'Abendkarte', [
        { title: 'Hauptgänge', recipeIds: [entrecoteDish.id, salmonDish.id] },
      ]);
      await goTo(view, paths.menuAllergens(cardId));
      await screen.findByRole('table', { name: t.caption });
      const button = screen.getByRole('button', { name: t.print });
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
      expect(file?.name).toMatch(/^allergene-abendkarte-\d{4}-\d{2}-\d{2}\.pdf$/);
      expect(file?.type).toBe('application/pdf');
      const { lines, text } = await readPdf(file ?? new Blob());
      expect(lines).toContain(t.title);
      expect(lines).toContain('Abendkarte');
      expect(text.replace(/\n/g, ' ')).toContain('Entrecôte mit Rotweinjus und Kartoffelstock');
      expect(lines).toContain('Rindsentrecôte: Schweiz');
      // No notice: the PDF went to the share sheet.
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(print).not.toHaveBeenCalled();
    } finally {
      undo();
    }
  }, 20_000);

  it('says so when the card has no dish yet', async () => {
    const view = await renderApp(<MenuAllergensPage />, {
      route: `/menu/${NOT_A_CARD}/allergens`,
      path: '/menu/:cardId/allergens',
    });
    const cardId = await makeCard(view, 'Leer');
    await goTo(view, paths.menuAllergens(cardId));
    expect(await screen.findByText(t.emptyTitle)).toBeTruthy();
  });

  it('says the card is not there for an address that leads nowhere', async () => {
    await renderApp(<MenuAllergensPage />, {
      route: `/menu/${NOT_A_CARD}/allergens`,
      path: '/menu/:cardId/allergens',
    });
    expect(await screen.findByText(/Diesen Eintrag gibt es nicht mehr\./)).toBeTruthy();
  });
});
