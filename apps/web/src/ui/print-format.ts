import { useEffect } from 'react';

/** The paper a page prints on. A4 portrait is the default and needs no call. */
export type PrintFormat = 'portrait' | 'landscape';

const CLASS: Record<PrintFormat, string | undefined> = {
  portrait: undefined,
  landscape: 'print-landscape',
};

/**
 * Sets the paper of a page while it is open: `usePrintFormat('landscape')` for a wide table (the
 * weekly plan, the allergen list). `index.css` turns the class on <html> into `@page` rules. The
 * class goes when the page closes, so the next page prints on the default paper again.
 */
export function usePrintFormat(format: PrintFormat): void {
  useEffect(() => {
    const name = CLASS[format];
    if (name === undefined) {
      return;
    }
    const root = document.documentElement;
    root.classList.add(name);
    return () => {
      root.classList.remove(name);
    };
  }, [format]);
}
