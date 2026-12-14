import { useEffect, useState } from 'react';
import { UpdateHint } from './UpdateHint';
import { watchForUpdate, type UpdateWatch } from './service-worker-update';

/**
 * Registers the service worker (`registerType: 'prompt'`, ADR-0041) and shows the hint once a
 * new version is waiting. Registering by hand keeps `workbox-window` out of the app: the
 * browser's own API is all it takes.
 */
export function UpdateHintHost() {
  const [ready, setReady] = useState(false);
  const [watch, setWatch] = useState<UpdateWatch | null>(null);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
      return;
    }
    return watchForUpdate(navigator.serviceWorker, {
      onReady: () => {
        setReady(true);
      },
      onWatch: setWatch,
      reload: () => {
        window.location.reload();
      },
    });
  }, []);

  return (
    <UpdateHint
      ready={ready}
      onReload={() => {
        watch?.activate();
      }}
      onDismiss={() => {
        setReady(false);
      }}
    />
  );
}
