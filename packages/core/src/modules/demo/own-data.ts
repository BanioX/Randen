import type { Id } from '../../ids';
import { uuidV7Timestamp } from '../../ids';
import { alive, TABLE_NAMES, type Storage, type TableName } from '../../ports/storage';

/**
 * What belongs to the person and what to the demo (F-25). The demo may only load into a
 * business without own data, and clearing it may only remove what the demo made.
 */

/** The instant the demo's counting ids are stamped with (`counterIds` in support.ts). */
const DEMO_ID_TIME = 1_700_000_000_000;

/** Kinds of the three areas every new business is created with (`ensureLocalBusiness`). */
const SETUP_AREA_KINDS: readonly string[] = ['cold', 'frozen', 'dry'];

/**
 * True for an id the demo made for this business: its counting ids carry a fixed instant and the
 * business as their scope, a device never makes such an id. This marks the rows of the demo
 * without a field in any table, so backups from before this rule stay readable.
 */
export function isDemoId(id: string, businessId: Id): boolean {
  return (
    uuidV7Timestamp(id as Id) === DEMO_ID_TIME &&
    id.replaceAll('-', '').slice(18, 26) === businessId.replaceAll('-', '').slice(-8)
  );
}

interface Row {
  id: Id;
  businessId: Id;
  kind?: string;
  deletedAt?: unknown;
}

/**
 * True when the business holds something the person made, in any table (a new table is covered
 * by `TABLE_NAMES`). Only what a new business always has does not count: the business itself, one
 * person of the team and one area each of cold, frozen and dry, without places. Rows the person
 * deleted do not count either.
 */
export async function hasOwnData(storage: Storage, businessId: Id): Promise<boolean> {
  for (const name of TABLE_NAMES) {
    const rows = alive((await storage[name].ofBusiness(businessId)) as Row[]);
    if (
      name === 'staff' ? rows.length > 1 : name === 'areas' ? !isSetupAreas(rows) : rows.length > 0
    ) {
      return true;
    }
  }
  return false;
}

function isSetupAreas(rows: readonly Row[]): boolean {
  const kinds = rows.map((row) => row.kind ?? '');
  return (
    kinds.every((kind) => SETUP_AREA_KINDS.includes(kind)) && new Set(kinds).size === kinds.length
  );
}

/** Every id of a text found anywhere inside a row, for the rows that point at others. */
function mentioned(value: unknown, known: ReadonlyMap<string, unknown>, found: Set<string>): void {
  if (typeof value === 'string') {
    if (known.has(value)) {
      found.add(value);
    }
  } else if (Array.isArray(value)) {
    for (const item of value) {
      mentioned(item, known, found);
    }
  } else if (value !== null && typeof value === 'object') {
    for (const item of Object.values(value)) {
      mentioned(item, known, found);
    }
  }
}

/** The rows of every table, split into what the person owns and what the demo made. */
export async function splitRows(storage: Storage, businessId: Id) {
  const own = new Map<TableName, Row[]>();
  const demo = new Map<string, { table: TableName; row: Row }>();
  for (const name of TABLE_NAMES) {
    const rows = (await storage[name].ofBusiness(businessId)) as Row[];
    own.set(
      name,
      rows.filter((row) => !isDemoId(row.id, businessId)),
    );
    rows
      .filter((row) => isDemoId(row.id, businessId))
      .forEach((row) => demo.set(row.id, { table: name, row }));
  }
  // A row of the person that points at a demo row (a booking on a demo lot, a sale of a demo
  // dish) would dangle without it: that demo row stays, and everything it points at.
  const queue: unknown[] = [...own.values()].flat();
  const kept = new Set<string>();
  while (queue.length > 0) {
    const found = new Set<string>();
    mentioned(queue.pop(), demo, found);
    for (const id of found) {
      if (!kept.has(id)) {
        kept.add(id);
        queue.push(demo.get(id)?.row);
      }
    }
  }
  for (const id of kept) {
    const entry = demo.get(id);
    if (entry !== undefined) {
      own.get(entry.table)?.push(entry.row);
    }
  }
  return { keep: own, removed: demo.size - kept.size, kept: kept.size };
}
