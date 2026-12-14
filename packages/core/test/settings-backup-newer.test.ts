import { describe, expect, it } from 'vitest';
import { checkBackup } from '../src/modules/settings/backup';
import { SCHEMA_REVISION } from '../src/modules/settings/contract';
import { createTestContext, seedKitchen } from '../src/testing';

/** F-33: an app never silently drops what it does not know. */
interface Doc {
  version?: unknown;
  schemaRevision?: unknown;
  business: Record<string, unknown>;
  tables: Record<string, Record<string, unknown>[] | undefined>;
  [key: string]: unknown;
}

async function backup(): Promise<{ doc: Doc; run: Awaited<ReturnType<typeof setup>>['run'] }> {
  const s = await setup();
  return { doc: await s.run['settings.export']({ businessId: s.businessId }), run: s.run };
}
async function setup() {
  const t = await createTestContext();
  await seedKitchen(t);
  return { t, run: t.useCases, businessId: t.businessId };
}
const kinds = (data: unknown) => checkBackup(data).preview.problems.map((problem) => problem.kind);

describe('backup revision', () => {
  it('records the schema revision it was written with', async () => {
    const { doc } = await backup();
    expect(doc.schemaRevision).toBe(SCHEMA_REVISION);
    expect(checkBackup(doc).preview.importable).toBe(true);
  });

  it('refuses a newer revision as a whole, however the rest looks', async () => {
    const { doc } = await backup();
    doc.schemaRevision = SCHEMA_REVISION + 1;
    doc.tables.staff = [{ ...(doc.tables.staff?.[0] ?? {}), later: 'x' }];
    const check = checkBackup(doc);
    expect(check.backup).toBeUndefined();
    expect(check.preview.importable).toBe(false);
    expect(check.preview.problems).toEqual([
      { kind: 'newer', version: String(SCHEMA_REVISION + 1) },
    ]);
  });

  it('refuses a newer format version as «newer», not as an unknown version', async () => {
    const { doc } = await backup();
    doc.version = 2;
    expect(checkBackup(doc).preview.problems).toEqual([{ kind: 'newer', version: '2' }]);
  });

  it('reads a file from before the revision existed as revision 1', async () => {
    const { doc } = await backup();
    delete doc.schemaRevision;
    expect(checkBackup(doc).preview.importable).toBe(true);
  });

  it('refuses a revision that is not a positive whole number', async () => {
    const { doc } = await backup();
    for (const bad of [0, 1.5, '2', null, -1]) {
      doc.schemaRevision = bad;
      expect(kinds(doc), String(bad)).toEqual(['version']);
    }
  });
});

describe('backup without a declared newer revision', () => {
  it('reports a field it does not know instead of stripping it', async () => {
    const { doc, run } = await backup();
    const article = doc.tables.articles?.[0] ?? {};
    doc.tables.articles = [
      { ...article, shelfNote: 'neu' },
      ...(doc.tables.articles ?? []).slice(1),
    ];
    const check = checkBackup(doc);
    expect(check.backup).toBeUndefined();
    expect(check.preview.problems).toEqual([
      { kind: 'field', table: 'articles', id: article.id, field: 'shelfNote' },
    ]);
    await expect(
      run['settings.import']({
        commandId: crypto.randomUUID(),
        businessId: 'x',
        data: doc,
        confirm: true,
      }),
    ).rejects.toThrow();
  });

  it('reports an unknown field inside a nested row and on the business', async () => {
    const { doc } = await backup();
    doc.business = { ...doc.business, plan: 'x' };
    expect(checkBackup(doc).preview.problems).toContainEqual({
      kind: 'field',
      table: 'business',
      field: 'plan',
    });
  });

  it('reports a table it does not know', async () => {
    const { doc } = await backup();
    doc.tables.guests = [];
    expect(checkBackup(doc).preview.problems).toEqual([{ kind: 'unknownTable', table: 'guests' }]);
  });

  it('reports a value of a choice it does not know as a row that does not fit', async () => {
    const { doc } = await backup();
    const area = doc.tables.areas?.[0] ?? {};
    doc.tables.areas = [{ ...area, kind: 'wine-cellar' }, ...(doc.tables.areas ?? []).slice(1)];
    expect(kinds(doc)).toEqual(['row']);
  });

  it('keeps every field of the rows it accepts', async () => {
    const { doc } = await backup();
    const check = checkBackup(doc);
    expect(check.backup?.rows.articles).toEqual(doc.tables.articles);
    expect(check.backup?.business).toEqual(doc.business);
  });
});
