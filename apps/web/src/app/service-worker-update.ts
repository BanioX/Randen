/** The part of `navigator.serviceWorker` the update watch uses. */
export interface WorkerContainer {
  controller: unknown;
  register: (url: string) => Promise<WorkerRegistration>;
  addEventListener: (type: 'controllerchange', listener: () => void) => void;
  removeEventListener: (type: 'controllerchange', listener: () => void) => void;
}

interface Worker {
  state: string;
  postMessage: (message: unknown) => void;
  addEventListener: (type: 'statechange', listener: () => void) => void;
}

export interface WorkerRegistration {
  waiting: Worker | null;
  installing: Worker | null;
  addEventListener: (type: 'updatefound', listener: () => void) => void;
  update: () => Promise<unknown>;
}

export interface UpdateWatch {
  /** Tells the waiting worker to take over; the page reloads when it has. */
  activate: () => void;
}

/** Where `vite-plugin-pwa` writes the worker, in the root scope. */
export const WORKER_URL = '/sw.js';

/** The app asks for a newer worker file at most this often when it comes back to the front. */
export const CHECK_EVERY_MS = 60 * 60 * 1000;

/**
 * Registers the worker and reports a new version that waits behind the running one. A first
 * visit (no controller yet) is not an update: nothing is reported. `activate` sends
 * `SKIP_WAITING`, the message the generated worker listens for in `prompt` mode, and reloads
 * once the new worker controls the page. Coming back to the foreground asks the own server for
 * a newer worker file, at most once an hour; no data goes with it (SE-04). Returns the cleanup.
 */
export function watchForUpdate(
  container: WorkerContainer,
  hooks: {
    onReady: () => void;
    onWatch: (watch: UpdateWatch) => void;
    reload: () => void;
    now?: () => number;
    visible?: () => boolean;
  },
): () => void {
  const now = hooks.now ?? Date.now;
  const visible = hooks.visible ?? (() => document.visibilityState === 'visible');
  let waiting: Worker | null = null;
  let cancelled = false;
  let last = now();
  let registration: WorkerRegistration | undefined;

  const onChange = () => {
    hooks.reload();
  };
  const found = (worker: Worker | null) => {
    if (worker !== null && container.controller !== null && container.controller !== undefined) {
      waiting = worker;
      hooks.onReady();
    }
  };
  const check = () => {
    if (registration !== undefined && visible() && now() - last > CHECK_EVERY_MS) {
      last = now();
      registration.update().catch(() => undefined);
    }
  };

  hooks.onWatch({
    activate: () => {
      container.addEventListener('controllerchange', onChange);
      waiting?.postMessage({ type: 'SKIP_WAITING' });
    },
  });
  container
    .register(WORKER_URL)
    .then((registered) => {
      if (cancelled) {
        return;
      }
      registration = registered;
      found(registered.waiting);
      registered.addEventListener('updatefound', () => {
        const worker = registered.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed') {
            found(worker);
          }
        });
      });
    })
    .catch(() => undefined);
  document.addEventListener('visibilitychange', check);
  return () => {
    cancelled = true;
    document.removeEventListener('visibilitychange', check);
    container.removeEventListener('controllerchange', onChange);
  };
}
