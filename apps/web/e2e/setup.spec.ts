import { AxeBuilder, expect, NAV_LABEL, test, VIEWPORTS } from './test';

test.describe('a new business', () => {
  test.use({ newBusiness: true, viewport: VIEWPORTS.desktop });

  test('starts with the essentials and sets itself up as a kebab shop at the cash & carry', async ({
    page,
  }) => {
    // «Mehr» lists the areas of the business (ADR-0036).
    const more = page.getByRole('main');
    await page.goto('/more');
    await expect(more.getByRole('link', { name: 'Artikel' })).toBeVisible();
    await expect(more.getByRole('link', { name: 'Speisekarte' })).toBeVisible();
    for (const hidden of ['Produktion', 'Menüplan', 'Zahlen', 'Wo ist was?']) {
      await expect(more.getByRole('link', { name: hidden })).toHaveCount(0);
    }

    // «Heute» offers the setup; it never blocks.
    await page.goto('/');
    await page.getByRole('link', { name: 'Einrichten' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Onestrand Kitchen einrichten' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Einrichten' }).click();
    await page.getByText('Imbiss und Take-away').click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole('button', { name: 'Weiter' }).click();
    await page.getByRole('button', { name: 'Weiter' }).click();
    await page.getByText('Ich allein oder zu zweit').click();
    await page.getByRole('button', { name: 'Weiter' }).click();
    await page.getByText('Sie nehmen es mit').click();
    await page.getByRole('button', { name: 'Weiter' }).click();
    await page.getByRole('textbox', { name: /Name des Betriebs/ }).fill('Imbiss am Bach');
    await page.getByRole('button', { name: 'Weiter' }).click();
    await expect(page.getByRole('switch', { name: /Einkauf im Markt/ })).toBeChecked();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole('button', { name: 'Fertig' }).click();

    await expect(page.getByText('Die App ist eingerichtet.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Einrichten' })).toHaveCount(0);
    const side = page.locator(`nav[aria-label="${NAV_LABEL}"]`).first();
    // At the market without ordering, the shopping list is a target, the recipes move to «Mehr».
    await expect(side.getByRole('link', { name: 'Einkauf' })).toBeVisible();
    await page.goto('/more');
    await expect(more.getByRole('link', { name: 'Rezepte' })).toBeVisible();
    await expect(more.getByRole('link', { name: 'Zahlen' })).toHaveCount(0);

    // A saved link to the old address still leads to «Funktionen».
    await page.goto('/more/features');
    await expect(page).toHaveURL('/settings/features');
    // «Funktionen» switches a function of the business; it stays after a reload.
    await expect(page.getByText('Imbiss und Take-away')).toBeVisible();
    const numbers = page.getByRole('switch', { name: /Budget und Zahlen/ });
    await expect(numbers).not.toBeChecked();
    await numbers.click();
    await expect(numbers).toBeChecked();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.reload();
    await expect(page.getByRole('switch', { name: /Budget und Zahlen/ })).toBeChecked();
    await page.goto('/more');
    await expect(more.getByRole('link', { name: 'Zahlen' })).toBeVisible();
  });

  test('puts the shopping list into the tab bar of the phone', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.phone);
    await page.goto('/setup');
    await page.getByRole('button', { name: 'Einrichten' }).click();
    const next = page.getByRole('button', { name: 'Weiter' });
    await page.getByText('Imbiss und Take-away').click();
    await next.click();
    // Where the goods come from is proposed by the kind: fetched at the market.
    await next.click();
    await page.getByText('Ich allein oder zu zweit').click();
    await next.click();
    await page.getByText('Hier, an Tischen oder an der Theke').click();
    await next.click();
    // The name stays as it is.
    await next.click();
    await page.getByRole('button', { name: 'Fertig' }).click();
    const tabs = page.locator(`nav[aria-label="${NAV_LABEL}"]`).last();
    await expect(tabs.getByRole('link')).toHaveText([
      'Heute',
      'Lager',
      'Erfassen',
      'Einkauf',
      'Mehr',
    ]);
  });
});

test('a business that exists keeps every function', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.desktop);
  await page.goto('/more');
  const more = page.getByRole('main');
  for (const shown of ['Produktion', 'Menüplan', 'Zahlen', 'Wo ist was?']) {
    await expect(more.getByRole('link', { name: shown })).toBeVisible();
  }
  // «Auslieferung» is hidden in 1.0 (ADR-0037).
  await expect(more.getByRole('link', { name: 'Auslieferung' })).toHaveCount(0);
});
