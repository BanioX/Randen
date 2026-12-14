import { localDate } from '@randen/core';
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp, type AppView } from '../../app/test-helpers';
import { SalesPage } from './SalesPage';
import { salesMessages as t } from './messages';

/** The button that opens the sheet: the one in the header, which comes first. */
function firstAddButton(): HTMLElement {
  const [button] = screen.getAllByRole('button', { name: t.day.add });
  if (button === undefined) {
    throw new Error('No add button');
  }
  return button;
}

/** The last button of this name: the dialog is the last thing in the page. */
function lastButton(name: string): HTMLElement {
  const button = screen.getAllByRole('button', { name }).at(-1);
  if (button === undefined) {
    throw new Error(`No button ${name}`);
  }
  return button;
}

async function sell(view: AppView, portions = 3, price = 3400) {
  await view.t.useCases['sales.record']({
    commandId: view.t.cmd(),
    businessId: view.t.businessId,
    soldOn: localDate('2026-11-14'),
    recipeId: view.kitchen.recipes.salmonDish.id,
    portions,
    unitPriceRappen: price,
  });
}

describe('SalesPage', () => {
  it('says so when nothing was sold on the day, and offers to record', async () => {
    await renderApp(<SalesPage />, { route: '/numbers/sales' });
    expect(await screen.findByText(t.day.empty.title)).toBeTruthy();
    // One place per action: the empty day carries it, the header does not repeat it.
    expect(screen.getAllByRole('button', { name: t.day.add })).toHaveLength(1);
    expect(within(screen.getByRole('banner')).queryByRole('button')).toBeNull();
  });

  it('moves the add action into the header once the day has a sale', async () => {
    const view = await renderApp(<SalesPage />, { route: '/numbers/sales' });
    await sell(view);
    await screen.findByRole('list', { name: t.day.list });
    const buttons = screen.getAllByRole('button', { name: t.day.add });
    expect(buttons).toHaveLength(1);
    expect(screen.queryByText(t.day.empty.title)).toBeNull();
  });

  it('records the sale of a dish with its menu price and lists it with the total', async () => {
    const view = await renderApp(<SalesPage />, { route: '/numbers/sales' });
    await screen.findByText(t.day.empty.title);
    await view.user.click(firstAddButton());
    const dish = await screen.findByRole('combobox', { name: t.sheet.recipe });
    await view.user.click(dish);
    await view.user.type(dish, 'Lachs');
    await view.user.click(await screen.findByRole('option', { name: /Lachs mit Rahmsauce/ }));
    const portions = screen.getByLabelText(t.sheet.portions);
    await view.user.clear(portions);
    await view.user.type(portions, '3');
    // The menu price of the dish is the proposal.
    expect(screen.getByLabelText<HTMLInputElement>(t.sheet.price).value).toBe('34.00');
    await view.user.click(screen.getByRole('button', { name: t.sheet.save }));
    const list = await screen.findByRole('list', { name: t.day.list });
    expect(within(list).getByText('Lachs mit Rahmsauce')).toBeTruthy();
    expect(within(list).getByText('3 Portionen à CHF 34.00')).toBeTruthy();
    expect(screen.getByText(/1 Eintrag, CHF 102\.00 inklusive Mehrwertsteuer/)).toBeTruthy();
    const rows = await view.t.storage.sales.ofBusiness(view.t.businessId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ grossRappen: 10_200, bookedStock: false });
  });

  it('records revenue without a dish under a label', async () => {
    const view = await renderApp(<SalesPage />, { route: '/numbers/sales' });
    await screen.findByText(t.day.empty.title);
    await view.user.click(firstAddButton());
    await view.user.click(await screen.findByRole('radio', { name: t.sheet.noDish }));
    await view.user.type(screen.getByLabelText(t.sheet.label), 'Getränke');
    await view.user.type(screen.getByLabelText(t.sheet.price), '250');
    await view.user.click(screen.getByRole('button', { name: t.sheet.save }));
    expect(await screen.findByText('Getränke')).toBeTruthy();
    expect(screen.getAllByText('CHF 250.00').length).toBeGreaterThan(0);
  });

  it('asks for what is missing instead of saving', async () => {
    const view = await renderApp(<SalesPage />, { route: '/numbers/sales' });
    await screen.findByText(t.day.empty.title);
    await view.user.click(firstAddButton());
    await view.user.click(await screen.findByRole('button', { name: t.sheet.save }));
    expect(await screen.findByText(t.sheet.dishMissing)).toBeTruthy();
    expect(await view.t.storage.sales.ofBusiness(view.t.businessId)).toHaveLength(0);
  });

  it('changes a sale and removes it after asking', async () => {
    const view = await renderApp(<SalesPage />, { route: '/numbers/sales' });
    await screen.findByText(t.day.empty.title);
    await sell(view);
    await view.user.click(await screen.findByRole('button', { name: /Lachs mit Rahmsauce/ }));
    const portions = await screen.findByLabelText(t.sheet.portions);
    await view.user.clear(portions);
    await view.user.type(portions, '5');
    await view.user.click(screen.getByRole('button', { name: t.sheet.save }));
    await screen.findByText('5 Portionen à CHF 34.00');

    await view.user.click(screen.getByRole('button', { name: /Lachs mit Rahmsauce/ }));
    await view.user.click(await screen.findByRole('button', { name: t.sheet.remove }));
    // The dialog asks first; its button carries the same words as the one in the sheet.
    await screen.findByText(t.sheet.removeTitle);
    await view.user.click(lastButton(t.sheet.remove));
    await waitFor(async () => {
      const rows = await view.t.storage.sales.ofBusiness(view.t.businessId);
      expect(rows[0]?.deletedAt).toBeDefined();
    });
    expect(await screen.findByText(t.day.empty.title)).toBeTruthy();
  }, 20_000);

  it('steps to the day before and does not go past today', async () => {
    const view = await renderApp(<SalesPage />, { route: '/numbers/sales' });
    await screen.findByText(t.day.empty.title);
    expect(screen.getByText('Sa, 14.11.2026')).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: t.day.next }).disabled).toBe(true);
    await view.user.click(screen.getByRole('button', { name: t.day.previous }));
    expect(await screen.findByText('Fr, 13.11.2026')).toBeTruthy();
    await view.user.click(screen.getByRole('button', { name: t.day.today }));
    expect(await screen.findByText('Sa, 14.11.2026')).toBeTruthy();
  });

  it('saves a sale of 2.5 portions that was not touched with the same portions and amount', async () => {
    const view = await renderApp(<SalesPage />, { route: '/numbers/sales' });
    await screen.findByText(t.day.empty.title);
    // CHF 85.01 for 2.5 portions: the price of one portion (34.004) does not divide evenly.
    await view.t.useCases['sales.record']({
      commandId: view.t.cmd(),
      businessId: view.t.businessId,
      soldOn: localDate('2026-11-14'),
      recipeId: view.kitchen.recipes.salmonDish.id,
      portions: 2.5,
      grossRappen: 8501,
    });
    await view.user.click(await screen.findByRole('button', { name: /Lachs mit Rahmsauce/ }));
    await screen.findByRole('button', { name: t.sheet.save });
    await view.user.click(screen.getByRole('button', { name: t.sheet.save }));
    await waitFor(async () => {
      const rows = await view.t.storage.sales.ofBusiness(view.t.businessId);
      expect(rows.map((row) => [row.portions, row.grossRappen])).toEqual([[2.5, 8501]]);
    });
  }, 20_000);

  it('leads back to today from a day to come in the address', async () => {
    await renderApp(<SalesPage />, { route: '/numbers/sales?day=2026-12-24' });
    expect(await screen.findByText('Sa, 14.11.2026')).toBeTruthy();
  });

  it('says calmly that the dish is gone and offers only to remove the sale', async () => {
    const view = await renderApp(<SalesPage />, { route: '/numbers/sales' });
    await screen.findByText(t.day.empty.title);
    await sell(view);
    const dish = view.kitchen.recipes.salmonDish;
    await view.t.storage.recipes.put({
      ...dish,
      deletedAt: view.t.clock.now(),
      updatedAt: view.t.clock.now(),
    });
    await view.user.click(await screen.findByRole('button', { name: /Lachs mit Rahmsauce/ }));
    expect(await screen.findByText(t.sheet.dishGone)).toBeTruthy();
    expect(screen.queryByRole('button', { name: t.sheet.save })).toBeNull();
    expect(screen.getByRole('button', { name: t.sheet.remove })).toBeTruthy();
  }, 20_000);
});
