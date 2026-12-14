import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { alive, TABLE_NAMES } from '../src';
import { checkBackup } from '../src/modules/settings/backup';
import { createTestContext } from '../src/testing';

/**
 * «Eine Sicherung von heute muss sich in 1.0 zurückholen lassen.» The file is a backup of the test
 * kitchen as the app wrote it on 14.12.2026 (before the revision field existed). It is never
 * regenerated: when a later change breaks this test, the change needs a migration, not a new file.
 * It holds no personal data (test kitchen).
 */
const file = resolve(import.meta.dirname, 'fixtures', 'backup-2026-12-14.json');
const bytes = readFileSync(file);
const data: unknown = JSON.parse(bytes.toString('utf8'));

describe('backup of 14.12.2026', () => {
  it('is the file as written that day, never regenerated', () => {
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(
      'd5d4509c7a847dc6774a8b5a6880f49ccaa0e9ba714c56e8d736d6e3132ba226',
    );
  });

  it('is accepted as it is', () => {
    const { preview } = checkBackup(data);
    expect(preview.problems).toEqual([]);
    expect(preview.importable).toBe(true);
    expect(preview.businessName).toBe('Testküche');
    expect(preview.rows).toBe(41);
  });

  it('comes back on an empty device with every row and field', async () => {
    const t = await createTestContext();
    const result = await t.useCases['settings.import']({
      commandId: t.cmd(),
      businessId: t.businessId,
      data,
      confirm: true,
    });
    const doc = data as {
      counts: Record<string, number>;
      tables: Record<string, { id: string }[]>;
    };
    expect(result.businessId).toBe(t.businessId);
    for (const name of TABLE_NAMES) {
      const rows = await t.storage[name].ofBusiness(t.businessId);
      expect(rows.length, name).toBe(doc.counts[name]);
      expect(
        [...rows].sort((a, b) => a.id.localeCompare(b.id)),
        name,
      ).toEqual([...(doc.tables[name] ?? [])].sort((a, b) => a.id.localeCompare(b.id)));
    }
    const articles = alive(await t.storage.articles.ofBusiness(t.businessId));
    expect(articles.find((article) => article.name === 'Rindsentrecôte')).toMatchObject({
      pricePer1000: 6200,
      yieldBps: 9000,
      dateKind: 'use_by',
      originCountry: 'CH',
    });
    expect(await t.storage.businesses.get(t.businessId)).toMatchObject({
      name: 'Testküche',
      currency: 'CHF',
    });
  });
});
