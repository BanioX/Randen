import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { BusinessSchema, TABLE_NAMES, TABLE_SCHEMAS } from '../src';
import { SCHEMA_REVISION } from '../src/modules/settings/contract';

/**
 * The rule behind the backup revision (F-33): a field, a table or a choice value may only be added
 * together with a new `SCHEMA_REVISION`, otherwise an older app would read a newer file as if it
 * fitted. The fingerprint below is that of the business and every table schema, pinned to the
 * revision. A failing test here is the reminder; it is not to be silenced by editing the hash alone.
 *
 * To change a schema: raise `SCHEMA_REVISION` in `settings/contract.ts`, then set `PINNED` here to
 * the new revision and the fingerprint the failure prints.
 */
const PINNED = {
  revision: 1,
  fingerprint: '821363495cea4347',
};

/** Drops wording that Zod or a rewording may change without the stored format changing. */
function withoutWording(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(withoutWording);
  }
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !['description', 'title', '$comment'].includes(key))
        .map(([key, inner]) => [key, withoutWording(inner)]),
    );
  }
  return value;
}

function fingerprint(): string {
  const toSchema = (schema: z.ZodType): unknown =>
    z.toJSONSchema(schema, { io: 'output', unrepresentable: 'any' });
  const schemas: Record<string, unknown> = { business: toSchema(BusinessSchema) };
  for (const name of TABLE_NAMES) {
    schemas[name] = toSchema(TABLE_SCHEMAS[name]);
  }
  return createHash('sha256')
    .update(JSON.stringify(withoutWording(schemas)))
    .digest('hex')
    .slice(0, 16);
}

describe('backup schema revision', () => {
  it('changes the revision whenever a table schema changes', () => {
    const current = fingerprint();
    expect(
      { revision: SCHEMA_REVISION, fingerprint: current },
      `A table schema changed. Raise SCHEMA_REVISION and pin { revision: <new>, fingerprint: '${current}' }. If only Zod was updated or a description reworded, re-pin the fingerprint only; raise SCHEMA_REVISION only when the stored format changed (field, table, enum value).`,
    ).toEqual(PINNED);
  });
});
