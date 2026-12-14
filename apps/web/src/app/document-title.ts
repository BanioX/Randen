import { useEffect } from 'react';
import { BRAND } from '../brand';

/** The title of the window or tab: «Lager · Onestrand Kitchen»; without a page, the name alone. */
export function windowTitle(page?: string | null): string {
  const name = page?.trim() ?? '';
  return name === '' ? BRAND.name : `${name} · ${BRAND.name}`;
}

/**
 * Sets the title of the window or tab while the page is shown (`PageHeader` calls it for every
 * page). When the page goes away the title falls back to the app name, so a page without a
 * title of its own never keeps the one before it. `null` or an empty text means: the name alone;
 * `false` leaves the title alone (a second header on a page).
 */
export function useDocumentTitle(page?: string | null | false): void {
  useEffect(() => {
    if (page === false) {
      return;
    }
    document.title = windowTitle(page);
    return () => {
      document.title = BRAND.name;
    };
  }, [page]);
}
