import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  markSwipeBack,
  takeSwipeArrival,
  targetPath,
  transitionKind,
  withPageTransitions,
} from './page-transition';

describe('transitionKind', () => {
  it('cross-fades between the tabs', () => {
    expect(transitionKind('/', '/stock')).toBe('tab');
    expect(transitionKind('/stock', '/more')).toBe('tab');
    expect(transitionKind('/more/', '/')).toBe('tab');
    // An area of «Mehr» and the settings behind the gear are main areas too (ADR-0036).
    expect(transitionKind('/more', '/numbers')).toBe('tab');
    expect(transitionKind('/stock', '/settings')).toBe('tab');
  });

  it('pushes a deeper page in and goes back to a parent', () => {
    expect(transitionKind('/stock', '/stock/articles/abc')).toBe('forward');
    expect(transitionKind('/', '/stock/receive')).toBe('forward');
    expect(transitionKind('/settings', '/settings/features')).toBe('forward');
    expect(transitionKind('/stock/articles/abc', '/stock')).toBe('back');
    expect(transitionKind('/settings/features', '/settings')).toBe('back');
    expect(transitionKind('/stock/receive', '/')).toBe('back');
  });

  it('follows the history and keeps still on the same page', () => {
    expect(transitionKind('/stock/articles/abc', -1)).toBe('back');
    expect(transitionKind('/stock', 1)).toBe('forward');
    expect(transitionKind('/stock', 0)).toBe('none');
    expect(transitionKind('/stock', '/stock')).toBe('none');
  });

  it('pushes a page of another section in', () => {
    expect(transitionKind('/stock/articles/abc', '/recipes/x')).toBe('forward');
  });
});

describe('targetPath', () => {
  it('resolves strings and path objects', () => {
    expect(targetPath('/stock?view=kind', '/')).toBe('/stock');
    expect(targetPath('reports', '/more/')).toBe('/more/reports');
    expect(targetPath({ pathname: '/stock/receive' }, '/')).toBe('/stock/receive');
    expect(targetPath({ search: '?q=rahm' }, '/stock')).toBe('/stock');
  });
});

describe('withPageTransitions', () => {
  afterEach(() => {
    delete document.documentElement.dataset.transition;
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'startViewTransition');
    window.sessionStorage.clear();
  });

  /** The router's own navigate stays reachable as `spy` after the wrapper replaces it. */
  function fakeRouter() {
    const spy = vi.fn((_to: unknown, _options?: unknown) => Promise.resolve());
    return { spy, navigate: spy, subscribe: vi.fn(() => () => undefined) };
  }

  /** A browser that animates (or not); its transitions run the update at once, like Chromium. */
  function allowMotion(reduce: boolean) {
    const start = vi.fn((update: () => Promise<void> | void) => {
      const updateCallbackDone = Promise.resolve(update());
      return { updateCallbackDone, finished: updateCallbackDone, ready: updateCallbackDone };
    });
    Object.defineProperty(document, 'startViewTransition', { configurable: true, value: start });
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: reduce })),
    );
    return start;
  }

  /**
   * A window of its own for each test: the history listener of an earlier test would otherwise
   * hear the same event and decide too.
   */
  function ownWindow(idx: number) {
    window.history.replaceState({ idx }, '');
    const events = new EventTarget();
    const win = Object.assign(events, {
      document,
      history: window.history,
      location: window.location,
      sessionStorage: window.sessionStorage,
      matchMedia: (query: string) => window.matchMedia(query),
    }) as unknown as Window;
    const step = (to: number) => {
      events.dispatchEvent(new PopStateEvent('popstate', { state: { idx: to } }));
    };
    return { win, step };
  }

  it('starts the transition itself and lets the router render inside it at once', async () => {
    const start = allowMotion(false);
    const inner = fakeRouter();
    const router = withPageTransitions(() => inner);
    await router.navigate('/stock', { replace: false });
    expect(start).toHaveBeenCalledTimes(1);
    expect(inner.spy).toHaveBeenCalledWith('/stock', { replace: false, flushSync: true });
    expect(document.documentElement.dataset.transition).toBe('tab');
  });

  it('never asks the router for a view transition, so it never replays one on a step back', async () => {
    // The router remembers every way it animated and replays it when the history steps back;
    // on the iPhone that showed the old page once more after the back swipe (L-25).
    allowMotion(false);
    const inner = fakeRouter();
    const router = withPageTransitions(() => inner);
    await router.navigate('/stock/receive', { viewTransition: true });
    for (const call of inner.spy.mock.calls) {
      expect(call[1]).not.toHaveProperty('viewTransition');
    }
  });

  it('forgets the movements an older version asked the router to replay', () => {
    window.sessionStorage.setItem('remix-router-transitions', '{"/":["/stock"]}');
    withPageTransitions(() => fakeRouter());
    expect(window.sessionStorage.getItem('remix-router-transitions')).toBeNull();
  });

  it('leaves a step in the history to the router, without a movement', async () => {
    const start = allowMotion(false);
    const { win, step } = ownWindow(3);
    const inner = fakeRouter();
    const router = withPageTransitions(() => inner, win);
    document.documentElement.dataset.transition = 'forward';
    await router.navigate(-1);
    expect(inner.spy).toHaveBeenCalledWith(-1, undefined);
    step(2);
    expect(start).not.toHaveBeenCalled();
    expect(document.documentElement.dataset.transition).toBeUndefined();
  });

  it('leaves the navigation as it is without motion', async () => {
    const start = allowMotion(true);
    const inner = fakeRouter();
    const router = withPageTransitions(() => inner);
    await router.navigate('/stock/receive');
    expect(start).not.toHaveBeenCalled();
    expect(inner.spy).toHaveBeenCalledWith('/stock/receive', undefined);
    expect(document.documentElement.dataset.transition).toBeUndefined();
  });

  it('lets the page behind slide in once after the edge swipe of Randen', () => {
    allowMotion(false);
    const { win, step } = ownWindow(3);
    withPageTransitions(() => fakeRouter(), win);
    markSwipeBack();
    step(2);
    expect(takeSwipeArrival()).toBe(true);
    expect(takeSwipeArrival()).toBe(false);
    // A step the system made: nothing slides.
    step(1);
    expect(takeSwipeArrival()).toBe(false);
  });
});
