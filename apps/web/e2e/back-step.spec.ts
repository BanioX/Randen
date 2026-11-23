import { expect, NAV_LABEL, test, VIEWPORTS, visit } from './test';

/** Counts every view transition the page starts, before Randen's own code runs. */
function countTransitions() {
  const counter = window as unknown as { transitions: number };
  counter.transitions = 0;
  const original = document.startViewTransition.bind(document);
  document.startViewTransition = ((update?: ViewTransitionUpdateCallback) => {
    counter.transitions += 1;
    return original(update);
  }) as typeof document.startViewTransition;
}

const transitions = () => (window as unknown as { transitions: number }).transitions;

test.describe('a step back in the history (390 px)', () => {
  // With motion, unlike the other specs: the transitions themselves are under test.
  test.use({ viewport: VIEWPORTS.phone, hasTouch: true, reducedMotion: 'no-preference' });

  test('changes the page at once, without playing the way there again', async ({
    page,
    errors,
  }) => {
    // On the iPhone the back swipe of the system has moved the page already. A view transition
    // on the step back showed the old page once more after it (L-23, L-25, ADR-0021).
    await page.addInitScript(countTransitions);
    await visit(page, '/');
    const tabs = page.getByRole('navigation', { name: NAV_LABEL }).getByRole('link');
    await tabs.nth(1).click();
    await expect(page).toHaveURL('/stock');
    await expect(page.getByRole('heading', { level: 1, name: 'Lager' })).toBeVisible();
    // Randen's own navigation moves.
    expect(await page.evaluate(transitions)).toBe(1);

    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('Lager');
    // Long enough for a replayed transition to start: the old router started one within a frame.
    await page.waitForTimeout(400);
    expect(await page.evaluate(transitions)).toBe(1);
    errors.expectNone();
  });
});
