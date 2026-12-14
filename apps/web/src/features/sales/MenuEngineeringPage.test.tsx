import { localDate } from '@randen/core';
import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderApp } from '../../app/test-helpers';
import { writeDetailed } from '../../app/view';
import { MenuEngineeringPage } from './MenuEngineeringPage';
import { salesMessages as t } from './messages';

afterEach(() => {
  window.localStorage.clear();
});

describe('MenuEngineeringPage', () => {
  it('says calmly that it belongs to the view «Erweitert» when that is off', async () => {
    writeDetailed(false);
    await renderApp(<MenuEngineeringPage />, { route: '/numbers/menu-engineering' });
    expect(await screen.findByText(t.engineering.detailedOnly.title)).toBeTruthy();
    expect(screen.getByRole('link', { name: t.engineering.detailedOnly.action })).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('classifies the dishes sold in the view «Erweitert»', async () => {
    writeDetailed(true);
    const view = await renderApp(<MenuEngineeringPage />, {
      route: '/numbers/menu-engineering',
    });
    await screen.findByText(t.engineering.empty.title);
    const sell = (recipeId: string, portions: number, price: number) =>
      view.t.useCases['sales.record']({
        commandId: view.t.cmd(),
        businessId: view.t.businessId,
        soldOn: localDate('2026-11-14'),
        recipeId: recipeId,
        portions,
        unitPriceRappen: price,
      });
    await sell(view.kitchen.recipes.salmonDish.id, 30, 3400);
    await screen.findByRole('table', { name: t.engineering.table });
    await sell(view.kitchen.recipes.entrecoteDish.id, 2, 4200);
    expect(screen.getByText('Lachs mit Rahmsauce')).toBeTruthy();
    expect(
      await screen.findByText(/2 Gerichte mit 32 verkauft/, {}, { timeout: 3000 }),
    ).toBeTruthy();
    // 30 of 32 portions sell, but a portion earns less than the average: a «Renner».
    expect(screen.getByText('Renner')).toBeTruthy();
    expect(screen.getByText('Schläfer')).toBeTruthy();
  });
});
