import { describe, expect, it } from 'vitest';
import { primaryTargets } from './nav';
import {
  goAreas,
  goTable,
  isLeftAlone,
  resolveShortcut,
  shortcutRows,
  type KeyPress,
} from './shortcuts';

const press = (key: string, extra: Partial<KeyPress> = {}): KeyPress => ({
  key,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...extra,
});

const go = goTable(new Set());

describe('resolveShortcut', () => {
  it('goes to an area with «G» and a letter', () => {
    const first = resolveShortcut(press('g'), false, go);
    expect(first).toEqual({ action: null, pending: true });
    expect(resolveShortcut(press('l'), first.pending, go).action).toEqual({
      type: 'go',
      to: '/stock',
    });
    expect(resolveShortcut(press('h'), true, go).action).toEqual({ type: 'go', to: '/' });
    expect(resolveShortcut(press('r'), true, go).action).toEqual({ type: 'go', to: '/recipes' });
  });

  it('ends the wait on a key that is no area, and does not act on it', () => {
    expect(resolveShortcut(press('q'), true, go)).toEqual({ action: null, pending: false });
    // «N» after «G» is no «Erfassen»: it ends the wait.
    expect(resolveShortcut(press('n'), true, go)).toEqual({ action: null, pending: false });
  });

  it('opens «Erfassen» with N or E, the search with «/» and the list with «?»', () => {
    expect(resolveShortcut(press('n'), false, go).action).toEqual({ type: 'go', to: '/add' });
    expect(resolveShortcut(press('e'), false, go).action).toEqual({ type: 'go', to: '/add' });
    // «/» and «?» need Shift on a Swiss keyboard.
    expect(resolveShortcut(press('/', { shiftKey: true }), false, go).action).toEqual({
      type: 'search',
    });
    expect(resolveShortcut(press('?', { shiftKey: true }), false, go).action).toEqual({
      type: 'help',
    });
  });

  it('does nothing for other keys and for shifted letters', () => {
    expect(resolveShortcut(press('x'), false, go).action).toBeNull();
    expect(resolveShortcut(press('N', { shiftKey: true }), false, go).action).toBeNull();
    expect(resolveShortcut(press('G', { shiftKey: true }), false, go).pending).toBe(false);
  });

  it('has no letter for an area of a function that is switched off', () => {
    // Without functions: no production, no plan, no menu.
    expect(go.has('p')).toBe(false);
    expect(go.has('m')).toBe(false);
    expect(resolveShortcut(press('p'), true, go).action).toBeNull();
    const on = goTable(new Set(['production', 'planning', 'menu_card']));
    expect(on.get('p')).toBe('/production');
    expect(on.get('m')).toBe('/plan');
    expect(on.get('s')).toBe('/menu');
  });
});

describe('isLeftAlone', () => {
  it('leaves Ctrl, Meta and Alt to the browser', () => {
    expect(isLeftAlone(press('l', { ctrlKey: true }), document.body)).toBe(true);
    expect(isLeftAlone(press('l', { metaKey: true }), document.body)).toBe(true);
    expect(isLeftAlone(press('l', { altKey: true }), document.body)).toBe(true);
    expect(isLeftAlone(press('l'), document.body)).toBe(false);
  });

  it('leaves fields to the person who types', () => {
    for (const tag of ['input', 'textarea', 'select']) {
      expect(isLeftAlone(press('l'), document.createElement(tag))).toBe(true);
    }
    const editable = document.createElement('div');
    editable.contentEditable = 'true';
    // jsdom does not compute isContentEditable.
    Object.defineProperty(editable, 'isContentEditable', { value: true });
    expect(isLeftAlone(press('l'), editable)).toBe(true);
    expect(isLeftAlone(press('l'), document.createElement('button'))).toBe(false);
  });

  it('ignores held keys and text composition', () => {
    expect(isLeftAlone(press('l', { repeat: true }), document.body)).toBe(true);
    expect(isLeftAlone(press('l', { isComposing: true }), document.body)).toBe(true);
  });
});

describe('the list', () => {
  it('names every area with a letter, and the letters are unique', () => {
    const modules = new Set([
      'production',
      'planning',
      'dispatch',
      'menu_card',
      'ordering',
    ] as const);
    const letters = goAreas(modules).map(({ key }) => key);
    expect(new Set(letters).size).toBe(letters.length);
    expect(shortcutRows(modules).goTo.length).toBe(letters.length);
  });

  it('covers the five targets of the frame', () => {
    const targets = primaryTargets(new Set());
    const rows = shortcutRows(new Set()).goTo.map((row) => row.label);
    for (const target of targets.filter((item) => item.id !== 'add')) {
      expect(rows).toContain(target.label);
    }
  });
});
