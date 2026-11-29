import { expect, test, VIEWPORTS, visit } from './test';

test.describe('rows with a box to tick (390 px)', () => {
  test.use({ viewport: VIEWPORTS.phone, hasTouch: true });

  test('«Aufgaben heute» keeps its boxes inside the group, and a tap on the row ticks', async ({
    page,
  }) => {
    // Alban, 23.11.2026: the boxes sat on the left edge of the group and could not be tapped on
    // the iPhone, where a touch at the edge of the screen belongs to the back swipe of iOS.
    await visit(page, '/settings/demo?load=1');
    await expect(page.getByText(/Demo-Betrieb geladen/).first()).toBeVisible({
      timeout: 15_000,
    });
    await visit(page, '/haccp');
    const list = page.getByRole('list', { name: 'Aufgaben heute' });
    await expect(list.getByRole('checkbox').first()).toBeVisible();
    const group = await list.boundingBox();
    if (group === null) {
      throw new Error('«Aufgaben heute» has no box');
    }
    const rows = list.getByRole('listitem');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index += 1) {
      const row = rows.nth(index);
      const square = await row.locator('span[aria-hidden="true"]').first().boundingBox();
      const hit = await row.getByRole('checkbox').boundingBox();
      if (square === null || hit === null) {
        throw new Error(`row ${String(index)} has no box`);
      }
      // 16 px inside the group, like the hairline above the text, and the whole hit area too.
      expect(square.x - group.x).toBeGreaterThanOrEqual(16);
      expect(hit.x).toBeGreaterThanOrEqual(group.x);
    }

    // A tap on the text of the row, far from the edge, ticks the box.
    const first = rows.first();
    const box = first.getByRole('checkbox');
    const wasChecked = await box.isChecked();
    await first.locator('label').tap();
    await expect(box).toBeChecked({ checked: !wasChecked });
  });
});
