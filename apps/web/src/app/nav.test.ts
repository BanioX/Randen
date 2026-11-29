import { MODULE_IDS, type ModuleId } from '@randen/core';
import { describe, expect, it } from 'vitest';
import {
  activeItem,
  defaultTargets,
  isSettingsPath,
  moreGroups,
  navGroups,
  primaryTargets,
  showsSettingsOnPhone,
  visibleNavGroups,
} from './nav';
import { paths } from './paths';

/** Every subset of the functions: 2048 kitchens, from none to all (ADR-0015). */
const everyKitchen: ReadonlySet<ModuleId>[] = Array.from(
  { length: 2 ** MODULE_IDS.length },
  (_, mask) => new Set(MODULE_IDS.filter((_id, bit) => (mask & (1 << bit)) !== 0)),
);

const labels = (modules: Iterable<ModuleId>, order?: Parameters<typeof primaryTargets>[1]) =>
  primaryTargets(new Set(modules), order).map((item) => item.label);

describe('the five targets (ADR-0036)', () => {
  it('has exactly five in every kitchen: Heute first, Erfassen in the middle, Mehr last', () => {
    expect(everyKitchen).toHaveLength(2048);
    for (const modules of everyKitchen) {
      const targets = primaryTargets(modules);
      expect(targets).toHaveLength(5);
      expect(targets[0].to).toBe('/');
      expect(targets[2]).toMatchObject({ to: '/add', primary: true });
      expect(targets[4].to).toBe('/more');
      expect(new Set(targets.map((item) => item.to)).size).toBe(5);
    }
  });

  it('puts every visible area once into the targets or onto «Mehr», never a hidden one', () => {
    const all = navGroups.flatMap((group) => group.items);
    for (const modules of everyKitchen) {
      const targets = primaryTargets(modules);
      const visible = new Set(
        visibleNavGroups(modules).flatMap((group) => group.items.map((item) => item.to)),
      );
      const shown = [
        ...targets.map((item) => item.to),
        ...moreGroups(modules, targets).flatMap((group) => group.items.map((item) => item.to)),
      ];
      for (const item of all) {
        const count = shown.filter((to) => to === item.to).length;
        expect(count, `${item.to} with ${[...modules].join(',')}`).toBe(
          visible.has(item.to) ? 1 : 0,
        );
      }
      expect(moreGroups(modules, targets).every((group) => group.items.length > 0)).toBe(true);
    }
  });

  it('starts with Heute, Lager, Erfassen, Rezepte, Mehr', () => {
    expect(defaultTargets.map((item) => item.label)).toEqual([
      'Heute',
      'Lager',
      'Erfassen',
      'Rezepte',
      'Mehr',
    ]);
    expect(labels(['ordering', 'market'])).toEqual([
      'Heute',
      'Lager',
      'Erfassen',
      'Rezepte',
      'Mehr',
    ]);
  });

  it('gives a market kitchen without ordering its shopping list as the fourth target', () => {
    expect(labels(['market', 'menu_card'])).toEqual([
      'Heute',
      'Lager',
      'Erfassen',
      'Einkauf',
      'Mehr',
    ]);
  });

  it('fills the slots from an order', () => {
    expect(labels(MODULE_IDS, ['numbers', 'haccp'])).toEqual([
      'Heute',
      'Zahlen',
      'Erfassen',
      'Selbstkontrolle',
      'Mehr',
    ]);
  });

  it('lets the next one move up for a hidden id, and ignores the fixed targets', () => {
    // «Zahlen» is off: «Selbstkontrolle» moves up, the first visible area fills the second slot.
    expect(labels([], ['numbers', 'haccp'])).toEqual([
      'Heute',
      'Selbstkontrolle',
      'Erfassen',
      'Rezepte',
      'Mehr',
    ]);
    expect(labels([], ['today', 'add', 'more', 'stock', 'articles'])).toEqual([
      'Heute',
      'Lager',
      'Erfassen',
      'Artikel',
      'Mehr',
    ]);
  });
});

describe('the marked place', () => {
  it('counts pages without a target of their own to «Mehr»', () => {
    expect(activeItem('/numbers/sales', primaryTargets(new Set(MODULE_IDS)))).toBe('/more');
    // A switched-off area belongs to no target.
    expect(activeItem('/numbers/sales', defaultTargets)).toBeUndefined();
    expect(activeItem('/suppliers/x', defaultTargets)).toBe('/more');
    expect(activeItem('/recipes/abc', defaultTargets)).toBe('/recipes');
    expect(activeItem('/', defaultTargets)).toBe('/');
    expect(activeItem('/unknown', defaultTargets)).toBeUndefined();
  });

  it('marks no target on the settings', () => {
    expect(activeItem('/settings', defaultTargets)).toBeUndefined();
    expect(activeItem('/settings/data', defaultTargets)).toBeUndefined();
    expect(activeItem('/setup', defaultTargets)).toBeUndefined();
  });

  it('knows where the gear shows on the phone and which pages it leads to', () => {
    expect(showsSettingsOnPhone('/')).toBe(true);
    expect(showsSettingsOnPhone('/more')).toBe(true);
    expect(showsSettingsOnPhone('/more/')).toBe(true);
    expect(showsSettingsOnPhone('/stock')).toBe(false);
    expect(showsSettingsOnPhone('/settings')).toBe(false);
    expect(isSettingsPath(paths.settings())).toBe(true);
    expect(isSettingsPath(paths.data())).toBe(true);
    expect(isSettingsPath(paths.setup())).toBe(true);
    expect(isSettingsPath('/settingsx')).toBe(false);
    expect(isSettingsPath('/more')).toBe(false);
  });

  it('shows the menu plan with the planning or with the meal counts, which live in it', () => {
    const inNav = (modules: ModuleId[]) =>
      visibleNavGroups(new Set(modules))
        .flatMap((group) => group.items)
        .some((item) => item.to === paths.plan());
    expect(inNav(['planning'])).toBe(true);
    expect(inNav(['meals'])).toBe(true);
    expect(inNav(['production', 'numbers'])).toBe(false);
  });
});
