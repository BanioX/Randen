import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router';
import { Sheet } from '../ui/Sheet';
import { messages } from './messages';
import { useModules } from './modules';
import {
  CHORD_MS,
  goTable,
  isLeftAlone,
  resolveShortcut,
  shortcutRows,
  type ShortcutRow,
} from './shortcuts';

interface ShortcutsHelp {
  /** A device with a mouse or trackpad: only there the list is offered (touch-only: no row). */
  available: boolean;
  /** Opens the list of shortcuts. */
  open: () => void;
}

const ShortcutsContext = createContext<ShortcutsHelp>({ available: false, open: () => undefined });

/** The list of shortcuts and whether to offer it, for the row in the settings. */
export function useShortcutsHelp(): ShortcutsHelp {
  return useContext(ShortcutsContext);
}

const FINE_POINTER = '(hover: hover) and (pointer: fine)';

/** Whether the device has a fine pointer (mouse, trackpad). Without `matchMedia`: yes. */
function useFinePointer(): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (typeof window.matchMedia !== 'function') return () => undefined;
      const list = window.matchMedia(FINE_POINTER);
      list.addEventListener('change', notify);
      return () => {
        list.removeEventListener('change', notify);
      };
    },
    () =>
      typeof window.matchMedia === 'function' ? window.matchMedia(FINE_POINTER).matches : true,
    () => true,
  );
}

const t = messages.shortcuts;

function Keys({ keys }: { keys: readonly string[] }) {
  return (
    <>
      {keys.map((key, index) => (
        <span key={`${key}-${String(index)}`} className="inline-flex items-center gap-1.5">
          {index > 0 ? <span className="text-sm text-ink-muted">{t.then}</span> : null}
          <kbd className="inline-flex min-h-7 min-w-7 items-center justify-center rounded-md border border-line-strong bg-surface-muted px-1.5 font-sans text-sm font-semibold">
            {key}
          </kbd>
        </span>
      ))}
    </>
  );
}

function Rows({
  title,
  hint,
  rows,
}: {
  title: string;
  hint?: string;
  rows: readonly ShortcutRow[];
}) {
  return (
    <section className="mt-5 first:mt-0" aria-label={title}>
      <h3 className="text-sm font-semibold text-ink-muted">{title}</h3>
      {hint === undefined ? null : <p className="text-sm text-ink-muted">{hint}</p>}
      <ul className="mt-1 divide-y divide-line">
        {rows.map((row) => (
          <li key={row.label} className="flex min-h-11 items-center justify-between gap-4 py-2">
            <span className="min-w-0 break-words">{row.label}</span>
            <span className="flex shrink-0 items-center gap-2">
              <Keys keys={row.keys} />
              {row.or === undefined ? null : (
                <>
                  <span className="text-sm text-ink-muted">{t.or}</span>
                  <Keys keys={row.or} />
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The keyboard shortcuts of the app frame: one listener on the window, and the list as a dialog.
 * They never fire in a field, with Ctrl, Meta or Alt, or while a dialog is open; areas of a
 * function that is switched off have no letter.
 */
export function ShortcutsProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const modules = useModules();
  const available = useFinePointer();
  const [listOpen, setListOpen] = useState(false);
  const go = useMemo(() => goTable(modules), [modules]);
  const rows = useMemo(() => shortcutRows(modules), [modules]);
  const pendingSince = useRef<number | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || isLeftAlone(event, event.target)) {
        pendingSince.current = null;
        return;
      }
      // A modal dialog (the list itself, a form sheet, a question) owns the keyboard.
      if (document.querySelector('dialog[open]') !== null) {
        pendingSince.current = null;
        return;
      }
      const pending = pendingSince.current !== null && Date.now() - pendingSince.current < CHORD_MS;
      const { action, pending: next } = resolveShortcut(event, pending, go);
      pendingSince.current = next ? Date.now() : null;
      if (action === null) {
        return;
      }
      if (action.type === 'search') {
        const field = document.querySelector<HTMLInputElement>(
          'main input[type="search"]:not(:disabled)',
        );
        if (field === null) {
          return;
        }
        event.preventDefault();
        field.focus();
        field.select();
      } else if (action.type === 'help') {
        event.preventDefault();
        setListOpen(true);
      } else {
        event.preventDefault();
        void navigate(action.to);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [go, navigate]);

  const value = useMemo(
    () => ({
      available,
      open: () => {
        setListOpen(true);
      },
    }),
    [available],
  );

  return (
    <ShortcutsContext.Provider value={value}>
      {children}
      <Sheet
        open={listOpen}
        onClose={() => {
          setListOpen(false);
        }}
        title={t.title}
      >
        <p className="text-ink-muted">{t.intro}</p>
        <div className="mt-4">
          <Rows title={t.general} rows={rows.general} />
          <Rows title={t.goTo} hint={t.goToHint} rows={rows.goTo} />
        </div>
      </Sheet>
    </ShortcutsContext.Provider>
  );
}
