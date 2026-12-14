import { MODULE_IDS } from '../../domain/business-profiles';
import { DEFAULT_TARGET_FOOD_COST_BPS, DEFAULT_VAT_BPS } from '../../domain/vat';
import type { Business, PreDemo } from '../../model/business';
import type { IsoDateTime } from '../../model/primitives';
import { DEFAULT_BUSINESS_NAMES, DEMO_BUSINESS_NAME } from './contract';

/**
 * What the demo makes of the business (ADR-0015: a visitor sees every function, the setup counts
 * as done). Loading overwrites exactly these fields; clearing gives them back.
 */
export const DEMO_KIND = 'bistro';
export const DEMO_TARGET_FOOD_COST_BPS = 3000;
export const DEMO_VAT_BPS = 810;

/** How far apart the demo's `setupAt` and its event may be: both come from one command. */
const SAME_COMMAND_MS = 60_000;

/** The values the business had before the demo, for `demo.clear` to give back. */
export function preDemoOf(row: Business): PreDemo {
  return {
    name: row.name,
    kind: row.kind,
    targetFoodCostBps: row.targetFoodCostBps,
    defaultVatBps: row.defaultVatBps,
    ...(row.modules === undefined ? {} : { modules: row.modules }),
    ...(row.setupAt === undefined ? {} : { setupAt: row.setupAt }),
  };
}

function sameModules(a: readonly string[] | undefined, b: readonly string[]): boolean {
  return a?.length === b.length && b.every((id) => a.includes(id));
}

function near(a: IsoDateTime, b: IsoDateTime): boolean {
  return Math.abs(Date.parse(a) - Date.parse(b)) <= SAME_COMMAND_MS;
}

/**
 * The business once the demo is gone. A field that still has the value the demo gave it goes
 * back to what it was before the demo; a field the person changed meanwhile stays as it is.
 * Without a snapshot (a demo loaded by an older version) the new-business values stand in for
 * «before», and the setup instant counts as the demo's when it lies within a minute of the
 * `demo.loaded` event (`loadedAt`).
 */
export function withoutDemo(row: Business, loadedAt?: IsoDateTime): Business {
  const {
    modules,
    setupAt,
    preDemo,
    demo: _demo, // eslint-disable-line @typescript-eslint/no-unused-vars
    ...rest
  } = row;
  const before = preDemo;
  // The setup instant is the demo's when it lies at the load; without an event of the load, a
  // snapshot is trusted (the demo set it) and a legacy business keeps its own.
  const demoSetup =
    setupAt !== undefined &&
    (loadedAt === undefined ? before !== undefined : near(setupAt, loadedAt));
  const nextSetup = demoSetup ? before?.setupAt : setupAt;
  const nextModules = sameModules(modules, MODULE_IDS) ? before?.modules : modules;
  return {
    ...rest,
    name:
      row.name === DEMO_BUSINESS_NAME
        ? (before?.name ?? DEFAULT_BUSINESS_NAMES[0] ?? row.name)
        : row.name,
    kind: row.kind === DEMO_KIND ? (before?.kind ?? 'restaurant') : row.kind,
    targetFoodCostBps:
      row.targetFoodCostBps === DEMO_TARGET_FOOD_COST_BPS
        ? (before?.targetFoodCostBps ?? DEFAULT_TARGET_FOOD_COST_BPS)
        : row.targetFoodCostBps,
    defaultVatBps:
      row.defaultVatBps === DEMO_VAT_BPS
        ? (before?.defaultVatBps ?? DEFAULT_VAT_BPS)
        : row.defaultVatBps,
    ...(nextModules === undefined ? {} : { modules: nextModules }),
    ...(nextSetup === undefined ? {} : { setupAt: nextSetup }),
  };
}
