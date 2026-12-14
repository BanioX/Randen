import { useSyncExternalStore } from 'react';

/** The widths of Tailwind's `md` and `lg` (rem × 16), the same ones `hideBelow` switches at. */
const WIDTHS = { md: 768, lg: 1024 } as const;

/**
 * Whether the window is at least as wide as `md` or `lg`. Where `matchMedia` does not exist (tests
 * without a browser) the answer is «yes»: the full layout is the default.
 */
export function useMinWidth(width: keyof typeof WIDTHS): boolean {
  const query = `(min-width: ${String(WIDTHS[width])}px)`;
  return useSyncExternalStore(
    (notify) => {
      if (typeof window.matchMedia !== 'function') return () => undefined;
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => {
        list.removeEventListener('change', notify);
      };
    },
    () => (typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : true),
    () => true,
  );
}
