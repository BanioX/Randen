import { messages } from './messages';

const t = messages.update;

interface UpdateHintProps {
  /** A new version waits in the background. */
  ready: boolean;
  /** Reloads into the new version. */
  onReload: () => void;
  /** Hides the hint until the next visit. */
  onDismiss: () => void;
}

/**
 * One calm line that never covers the tab bar: a new version is ready, with «Neu laden». It
 * stays until the person decides; «Später» hides it for this visit. Nothing reloads by itself,
 * so a half-filled form is never lost to an update (ADR-0041).
 */
export function UpdateHint({ ready, onReload, onDismiss }: UpdateHintProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(8.25rem+env(safe-area-inset-bottom))] z-30 flex justify-center md:bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:inset-x-auto lg:right-8 lg:bottom-24 lg:justify-end print:hidden"
    >
      {ready ? (
        <div className="pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-2xl bg-onyx py-1.5 pr-1.5 pl-4 text-[0.9375rem] text-white shadow-float lg:w-auto lg:min-w-80">
          <p className="min-w-0 flex-1 py-2">{t.text}</p>
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-11 shrink-0 rounded-xl px-3 text-white/80 hover:text-white focus-visible:outline-white"
          >
            {t.dismiss}
          </button>
          <button
            type="button"
            onClick={onReload}
            className="min-h-11 shrink-0 rounded-xl bg-white/15 px-3.5 font-semibold text-white hover:bg-white/25 focus-visible:outline-white"
          >
            {t.action}
          </button>
        </div>
      ) : null}
    </div>
  );
}
