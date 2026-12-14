import { describe, expect, it } from 'vitest';
import {
  canStart,
  COMMIT_DISTANCE,
  EDGE,
  historyIndex,
  modalOpen,
  onRelease,
  whileMoving,
} from './edge-swipe';
import { isTabRoot } from './page-transition';

describe('edge swipe back', () => {
  it('starts only at the left edge of the installed app, with a page to go back to', () => {
    expect(canStart(EDGE, true, 2)).toBe(true);
    expect(canStart(EDGE + 1, true, 2)).toBe(false);
    expect(canStart(4, false, 2)).toBe(false);
    expect(canStart(4, true, 0)).toBe(false);
  });

  it('gives way to a vertical scroll, and goes back when far enough or flicked', () => {
    expect(whileMoving(30, 4)).toBe('track');
    expect(whileMoving(5, 30)).toBe('scroll');
    expect(onRelease(COMMIT_DISTANCE, 0)).toBe('back');
    expect(onRelease(40, 0.8)).toBe('back');
    expect(onRelease(40, 0.1)).toBe('cancel');
    expect(onRelease(10, 2)).toBe('cancel');
  });

  it('reads the history position React Router keeps, and knows the tab roots', () => {
    expect(historyIndex({ idx: 3, key: 'a' })).toBe(3);
    expect(historyIndex(null)).toBe(0);
    expect(isTabRoot('/more/')).toBe(true);
    expect(isTabRoot('/settings')).toBe(true);
    expect(isTabRoot('/settings/features')).toBe(false);
  });
});

describe('modalOpen (U-07)', () => {
  function page(html: string): ParentNode {
    const root = document.createElement('div');
    root.innerHTML = html;
    return root;
  }

  it('sees an open sheet: a native dialog without aria-modal, also as alert', () => {
    expect(modalOpen(page('<dialog open role="dialog"></dialog>'))).toBe(true);
    expect(modalOpen(page('<dialog open role="alertdialog"></dialog>'))).toBe(true);
  });

  it('sees the photo viewer, a layer with aria-modal', () => {
    expect(modalOpen(page('<div role="dialog" aria-modal="true"></div>'))).toBe(true);
  });

  it('lets the page swipe when the sheet is closed', () => {
    expect(modalOpen(page('<dialog role="dialog"></dialog><main></main>'))).toBe(false);
  });
});
