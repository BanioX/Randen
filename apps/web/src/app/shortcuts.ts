import type { ModuleId } from '@randen/core';
import { messages } from './messages';
import { moreGroups, primaryTargets, type NavTargetId } from './nav';
import { paths } from './paths';

/**
 * Keyboard shortcuts for the desktop: a small, calm set. Pure logic here; `Shortcuts.tsx` listens
 * and navigates. Letters are read from `event.key`, so they follow the layout of the keyboard.
 */

/** «G», then one letter, goes to an area. A letter for every area of the navigation. */
export const GO_KEYS: Readonly<Partial<Record<NavTargetId, string>>> = {
  today: 'h',
  stock: 'l',
  recipes: 'r',
  purchasing: 'e',
  production: 'p',
  plan: 'm',
  dispatch: 'd',
  menu: 's',
  areas: 'w',
  articles: 'a',
  numbers: 'z',
  haccp: 'k',
  more: 'o',
};

/** The key that starts the two-key shortcuts, and how long the second key may take. */
export const CHORD_KEY = 'g';
export const CHORD_MS = 1500;

/** Keys that open «Erfassen» (the main action of every frame). */
export const ADD_KEYS: readonly string[] = ['n', 'e'];

export type ShortcutAction = { type: 'search' } | { type: 'help' } | { type: 'go'; to: string };

/** What the shortcuts need to know about a key press. */
export interface KeyPress {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  isComposing?: boolean | undefined;
  repeat?: boolean | undefined;
}

/** Where a shortcut goes: area letter to path, for the areas the business uses. */
export type GoTable = ReadonlyMap<string, string>;

/** The areas of the navigation that have a letter, in the order of the navigation. */
export function goAreas(modules: ReadonlySet<ModuleId>) {
  const targets = primaryTargets(modules);
  return [...targets, ...moreGroups(modules, targets).flatMap((group) => group.items)]
    .map((item) => ({ item, key: GO_KEYS[item.id] }))
    .filter((entry): entry is { item: typeof entry.item; key: string } => entry.key !== undefined);
}

/** The letters of the areas the business uses (ADR-0015): a switched-off function has none. */
export function goTable(modules: ReadonlySet<ModuleId>): GoTable {
  return new Map(goAreas(modules).map(({ item, key }) => [key, item.to]));
}

/**
 * Whether a key press belongs to the page, not to a shortcut: while a person types into a field,
 * with Ctrl, Meta or Alt (browser shortcuts stay untouched), while composing text and for held
 * keys. Shift is allowed: «/» and «?» need it on a Swiss keyboard.
 */
export function isLeftAlone(press: KeyPress, target: EventTarget | null): boolean {
  if (press.ctrlKey || press.metaKey || press.altKey || press.isComposing === true) {
    return true;
  }
  if (press.repeat === true) {
    return true;
  }
  return isTyping(target);
}

/** A field that takes text, or anything editable. */
export function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  if (target.isContentEditable) {
    return true;
  }
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export interface Resolved {
  action: ShortcutAction | null;
  /** True after «G»: the next key picks an area. */
  pending: boolean;
}

/**
 * The action of one key press. `pending` says that «G» was pressed a moment ago; any key that is
 * not an area letter ends the wait and does nothing.
 */
export function resolveShortcut(
  press: KeyPress,
  pending: boolean,
  go: GoTable,
  addTo: string = paths.add(),
): Resolved {
  const none: Resolved = { action: null, pending: false };
  const key = press.key;
  if (pending) {
    const to = press.shiftKey ? undefined : go.get(key.toLowerCase());
    return to === undefined ? none : { action: { type: 'go', to }, pending: false };
  }
  if (key === '/') {
    return { action: { type: 'search' }, pending: false };
  }
  if (key === '?') {
    return { action: { type: 'help' }, pending: false };
  }
  if (press.shiftKey) {
    return none;
  }
  const letter = key.toLowerCase();
  if (letter === CHORD_KEY) {
    return { action: null, pending: true };
  }
  if (ADD_KEYS.includes(letter)) {
    return { action: { type: 'go', to: addTo }, pending: false };
  }
  return none;
}

export interface ShortcutRow {
  label: string;
  /** The keys in order; «dann» between them is written by the dialog. */
  keys: readonly string[];
  /** Another way to the same: «N oder E». */
  or?: readonly string[];
}

/** The rows of the dialog: the general ones, and one per area the business uses. */
export function shortcutRows(modules: ReadonlySet<ModuleId>): {
  general: ShortcutRow[];
  goTo: ShortcutRow[];
} {
  const t = messages.shortcuts;
  return {
    general: [
      { label: t.search, keys: ['/'] },
      { label: t.add, keys: ['N'], or: ['E'] },
      { label: t.help, keys: ['?'] },
    ],
    goTo: goAreas(modules).map(({ item, key }) => ({
      label: item.label,
      keys: [CHORD_KEY.toUpperCase(), key.toUpperCase()],
    })),
  };
}
