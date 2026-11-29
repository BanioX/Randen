import {
  BookOpen,
  CalendarDays,
  ChartColumn,
  CircleEllipsis,
  ClipboardList,
  CookingPot,
  LayoutDashboard,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Tags,
  Truck,
  type LucideIcon,
} from 'lucide-react';
import type { ModuleId } from '@randen/core';
import { messages } from './messages';
import { paths } from './paths';

const within = (path: string, base: string) =>
  base === '/' ? path === '/' : path === base || path.startsWith(`${base}/`);

/** Every place the navigation can lead to; a role template names its two slots by these ids. */
export type NavTargetId =
  | 'today'
  | 'stock'
  | 'add'
  | 'recipes'
  | 'production'
  | 'plan'
  | 'dispatch'
  | 'menu'
  | 'purchasing'
  | 'areas'
  | 'articles'
  | 'numbers'
  | 'haccp'
  | 'more';

export interface NavItem {
  id: NavTargetId;
  to: string;
  label: string;
  icon: LucideIcon;
  /** Further paths that belong to this entry, so it stays highlighted on its subpages. */
  also?: readonly string[];
  /** «Erfassen» is the main action: in every frame it is the middle target, filled. */
  primary?: boolean;
  /**
   * The functions this entry belongs to (ADR-0015): shown while the business uses at least one
   * of them. Without: the core, always there.
   */
  modules?: readonly ModuleId[];
}

export interface NavGroup {
  id: string;
  label: string;
  items: readonly NavItem[];
}

/**
 * The five targets of every frame (ADR-0036): Heute, a slot, «＋ Erfassen», a slot, «Mehr». As a
 * tuple, a sixth target does not compile.
 */
export type PrimaryTargets = readonly [NavItem, NavItem, NavItem, NavItem, NavItem];

/** The ids that fill the two slots, in this order; a role template later passes its own. */
export type SlotOrder = readonly NavTargetId[];

const t = messages.nav;

const todayItem: NavItem = {
  id: 'today',
  to: paths.cockpit(),
  label: t.today,
  icon: LayoutDashboard,
};
const addItem: NavItem = { id: 'add', to: paths.add(), label: t.add, icon: Plus, primary: true };

/**
 * Every area of the app in groups, without «Heute» and «Erfassen». Two of them are slots among
 * the five targets, all others are listed on «Mehr» (ADR-0036).
 */
export const navGroups: readonly NavGroup[] = [
  {
    id: 'kitchen',
    label: t.groups.kitchen,
    items: [
      { id: 'recipes', to: paths.recipes(), label: t.recipes, icon: BookOpen },
      {
        id: 'production',
        to: paths.production(),
        label: t.production,
        icon: CookingPot,
        modules: ['production'],
      },
      // The meal counts live in the plan: they are reached from there, so the entry stays with them.
      {
        id: 'plan',
        to: paths.plan(),
        label: t.plan,
        icon: CalendarDays,
        modules: ['planning', 'meals'],
      },
      {
        id: 'dispatch',
        to: paths.dispatch(),
        label: t.dispatch,
        icon: Truck,
        modules: ['dispatch'],
      },
      { id: 'menu', to: paths.menu(), label: t.menu, icon: ClipboardList, modules: ['menu_card'] },
    ],
  },
  {
    id: 'stock',
    label: t.groups.stock,
    items: [
      { id: 'stock', to: paths.stock(), label: t.stock, icon: Package },
      {
        id: 'purchasing',
        to: paths.purchasing(),
        label: t.purchasing,
        icon: ShoppingCart,
        modules: ['ordering', 'market'],
      },
      { id: 'areas', to: paths.areas(), label: t.areas, icon: MapPin, modules: ['places'] },
      // Suppliers are master data next to the articles: reached from there, not an area of their own.
      {
        id: 'articles',
        to: paths.articles(),
        label: t.articles,
        icon: Tags,
        also: [paths.suppliers()],
      },
    ],
  },
  {
    id: 'control',
    label: t.groups.control,
    items: [
      {
        id: 'numbers',
        to: paths.numbers(),
        label: t.numbers,
        icon: ChartColumn,
        modules: ['numbers', 'sales', 'meals'],
      },
      { id: 'haccp', to: paths.haccp(), label: t.haccp, icon: ShieldCheck },
    ],
  },
];

/**
 * The slots of a kitchen: the stock first, then the recipes. A kitchen that fetches its goods
 * itself and orders nothing ahead (ADR-0015) gets its shopping list instead: it is open in the
 * hand while walking through the halls, and the recipes move to «Mehr».
 */
export function defaultSlotOrder(modules: ReadonlySet<ModuleId>): SlotOrder {
  return modules.has('market') && !modules.has('ordering')
    ? ['stock', 'purchasing', 'recipes']
    : ['stock', 'recipes'];
}

const FIXED: ReadonlySet<NavTargetId> = new Set(['today', 'add', 'more']);

/**
 * The five targets, the same on the iPhone, the iPad and the web (ADR-0036): where you are, a
 * slot, the one main action in the middle, a slot, and everything else. A slot takes the next
 * visible id of `order`; when the ids run out, the next visible area in the order of
 * `navGroups` moves up (ADR-0034).
 */
export function primaryTargets(
  modules: ReadonlySet<ModuleId>,
  order: SlotOrder = defaultSlotOrder(modules),
): PrimaryTargets {
  const visible = visibleNavGroups(modules).flatMap((group) => group.items);
  const byId = new Map(visible.map((item) => [item.id, item]));
  const slots: NavItem[] = [];
  const take = (item: NavItem | undefined) => {
    if (item !== undefined && slots.length < 2 && !slots.includes(item) && !FIXED.has(item.id)) {
      slots.push(item);
    }
  };
  order.forEach((id) => {
    take(byId.get(id));
  });
  visible.forEach(take);
  const [first, second] = slots;
  if (first === undefined || second === undefined) {
    throw new Error('The core always has more than two areas');
  }
  const inTargets = new Set([first.to, second.to]);
  const more: NavItem = {
    id: 'more',
    to: paths.more(),
    label: t.more,
    icon: CircleEllipsis,
    also: visible
      .filter((item) => !inTargets.has(item.to))
      .flatMap((item) => [item.to, ...(item.also ?? [])]),
  };
  return [todayItem, first, addItem, second, more];
}

/** The targets of a kitchen without any function switched on: the usual five. */
export const defaultTargets: PrimaryTargets = primaryTargets(new Set());

/** «Mehr»: the groups with every visible area that is not one of the targets. */
export function moreGroups(modules: ReadonlySet<ModuleId>, targets: PrimaryTargets): NavGroup[] {
  const inTargets = new Set(targets.map((item) => item.to));
  return visibleNavGroups(modules)
    .map((group) => ({ ...group, items: group.items.filter((item) => !inTargets.has(item.to)) }))
    .filter((group) => group.items.length > 0);
}

const trimSlash = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

/** The gear shows on the phone only on «Heute» and «Mehr»; from 768 px on every page. */
export function showsSettingsOnPhone(path: string): boolean {
  const trimmed = trimSlash(path);
  return trimmed === paths.cockpit() || trimmed === paths.more();
}

/** The pages behind the gear: «Einstellungen» with its subpages, and the setup. */
export function isSettingsPath(path: string): boolean {
  return within(path, paths.settings()) || within(path, paths.setup());
}

/** The groups of the navigation with the functions in use (ADR-0015); empty groups drop out. */
export function visibleNavGroups(modules: ReadonlySet<ModuleId>): NavGroup[] {
  return navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => item.modules === undefined || item.modules.some((id) => modules.has(id)),
      ),
    }))
    .filter((group) => group.items.length > 0);
}

/** The entry a page belongs to: the longest matching path wins. */
export function activeItem(path: string, items: readonly NavItem[]): string | undefined {
  const matches = items.flatMap(({ to, also = [] }) =>
    [to, ...also].filter((base) => within(path, base)).map((base) => ({ to, base })),
  );
  return matches.sort((a, b) => b.base.length - a.base.length)[0]?.to;
}
