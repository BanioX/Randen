import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BACKUP_FORMAT, BackupDocumentSchema } from '@randen/core';
import { describe, expect, it } from 'vitest';
import { RandenDb } from './data/db';
import { ENCRYPTED_FORMAT } from './features/settings/backup-crypto';
import { LAST_BACKUP_KEY } from './features/settings/last-backup';

/**
 * The visible name of the app may change; the technical names never do (ADR-0020, point 4;
 * ADR-0035, point 2). The database, the storage keys, the backup format and the Cloudflare
 * project hang on the origin and on files people keep: a new name would leave every kitchen's
 * data at the old place and make old backups unreadable. A rename of the product must leave
 * this test green without touching it.
 */
const repoRoot = resolve(import.meta.dirname, '..', '..', '..');
const read = (path: string): string => readFileSync(resolve(repoRoot, path), 'utf8');
const packageName = (path: string): unknown => (JSON.parse(read(path)) as { name?: unknown }).name;

describe('technical names stay', () => {
  it('keeps the database name', () => {
    expect(new RandenDb().name).toBe('randen');
  });

  it('keeps the backup format, its app marker and the encrypted wrapper', () => {
    expect(BACKUP_FORMAT).toBe('randen-backup');
    expect(BackupDocumentSchema.shape.app.value).toBe('Randen');
    expect(ENCRYPTED_FORMAT).toBe('randen-encrypted');
  });

  it('keeps the storage keys on the device', () => {
    expect(LAST_BACKUP_KEY).toBe('randen:last-backup');
    expect(read('apps/web/src/app/view.ts')).toContain(`const KEY = 'randen:extras';`);
    expect(read('apps/web/src/app/new-version.ts')).toContain(
      `const KEY = 'randen:reloaded-for-update';`,
    );
  });

  it('keeps the Cloudflare project and the package names', () => {
    expect(read('wrangler.jsonc')).toMatch(/^\s*"name": "randen",$/m);
    expect(packageName('package.json')).toBe('randen');
    expect(packageName('packages/core/package.json')).toBe('@randen/core');
    expect(packageName('apps/web/package.json')).toBe('@randen/web');
  });
});
