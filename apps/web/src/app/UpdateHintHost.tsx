import { useRegisterSW } from 'virtual:pwa-register/react';
import { UpdateHint } from './UpdateHint';

/** The app asks for a new version at most this often when it comes back to the foreground. */
const CHECK_EVERY_MS = 60 * 60 * 1000;

/**
 * Registers the service worker (`registerType: 'prompt'`) and shows the hint once a new version
 * is waiting. An app that stays open for days, especially on the Home Screen, would never
 * notice a release, so coming back to the foreground asks the own server for a newer worker
 * file, at most once an hour. The file is the app's own; no data goes with it.
 */
export function UpdateHintHost() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (registration === undefined) {
        return;
      }
      let last = Date.now();
      const check = () => {
        if (document.visibilityState === 'visible' && Date.now() - last > CHECK_EVERY_MS) {
          last = Date.now();
          registration.update().catch(() => undefined);
        }
      };
      document.addEventListener('visibilitychange', check);
    },
  });
  return (
    <UpdateHint
      ready={needRefresh}
      onReload={() => {
        void updateServiceWorker(true);
      }}
      onDismiss={() => {
        setNeedRefresh(false);
      }}
    />
  );
}
