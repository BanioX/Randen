import { describe, expect, it, vi } from 'vitest';
import {
  watchForUpdate,
  type WorkerContainer,
  type WorkerRegistration,
} from './service-worker-update';

function setup(options: { controller?: boolean; waiting?: boolean } = {}) {
  const posted: unknown[] = [];
  const worker = {
    state: 'installed',
    postMessage: (message: unknown) => posted.push(message),
    addEventListener: vi.fn((_type: 'statechange', listener: () => void) => {
      listener();
    }),
  };
  let found: () => void = () => undefined;
  const registration: WorkerRegistration = {
    waiting: options.waiting === true ? worker : null,
    installing: worker,
    addEventListener: (_type, listener) => {
      found = listener;
    },
    update: vi.fn(() => Promise.resolve()),
  };
  const listeners: (() => void)[] = [];
  const container: WorkerContainer = {
    controller: options.controller === false ? null : {},
    register: vi.fn(() => Promise.resolve(registration)),
    addEventListener: (_type, listener) => listeners.push(listener),
    removeEventListener: () => undefined,
  };
  const hooks = { onReady: vi.fn(), onWatch: vi.fn(), reload: vi.fn() };
  return {
    container,
    registration,
    worker,
    posted,
    listeners,
    hooks,
    found: () => {
      found();
    },
  };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('watchForUpdate', () => {
  it('reports a new version that waits behind the running one', async () => {
    const s = setup();
    const stop = watchForUpdate(s.container, s.hooks);
    await flush();
    s.found();
    expect(s.hooks.onReady).toHaveBeenCalledTimes(1);
    stop();
  });

  it('reports a version that was already waiting when the app opened', async () => {
    const s = setup({ waiting: true });
    const stop = watchForUpdate(s.container, s.hooks);
    await flush();
    expect(s.hooks.onReady).toHaveBeenCalledTimes(1);
    stop();
  });

  it('does not call the first visit an update', async () => {
    const s = setup({ controller: false });
    const stop = watchForUpdate(s.container, s.hooks);
    await flush();
    s.found();
    expect(s.hooks.onReady).not.toHaveBeenCalled();
    stop();
  });

  it('activates only on request, then reloads once the new worker controls the page', async () => {
    const s = setup();
    const stop = watchForUpdate(s.container, s.hooks);
    await flush();
    s.found();
    expect(s.posted).toEqual([]);
    const watch = s.hooks.onWatch.mock.calls[0]?.[0] as { activate: () => void };
    watch.activate();
    expect(s.posted).toEqual([{ type: 'SKIP_WAITING' }]);
    expect(s.hooks.reload).not.toHaveBeenCalled();
    s.listeners.forEach((listener) => {
      listener();
    });
    expect(s.hooks.reload).toHaveBeenCalledTimes(1);
    stop();
  });

  it('asks for a newer worker at most once an hour when the app returns', async () => {
    const s = setup();
    let time = 0;
    const stop = watchForUpdate(s.container, { ...s.hooks, now: () => time, visible: () => true });
    await flush();
    document.dispatchEvent(new Event('visibilitychange'));
    expect(s.registration.update).not.toHaveBeenCalled();
    time = 61 * 60 * 1000;
    document.dispatchEvent(new Event('visibilitychange'));
    document.dispatchEvent(new Event('visibilitychange'));
    expect(s.registration.update).toHaveBeenCalledTimes(1);
    stop();
  });
});
