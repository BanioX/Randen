import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingsMessages } from './features/settings/messages';

const root = resolve(import.meta.dirname, '..', '..', '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

/** ADR-0040: one licence everywhere, the same as Rettich. */
describe('licence', () => {
  it('is AGPL-3.0-only in every package', () => {
    for (const path of ['package.json', 'apps/web/package.json', 'packages/core/package.json']) {
      expect((JSON.parse(read(path)) as { license?: string }).license, path).toBe('AGPL-3.0-only');
    }
  });

  it('ships the licence text and the notice with the author and the docs/intern exception', () => {
    expect(read('LICENSE')).toMatch(/GNU AFFERO GENERAL PUBLIC LICENSE\s+Version 3/);
    const notice = read('NOTICE');
    expect(notice).toContain('Copyright (C) 2026 Alban Hyseni');
    expect(notice).toContain('AGPL-3.0-only');
    expect(notice).toContain('docs/intern/');
  });

  it('names the licence under «Über»', () => {
    expect(settingsMessages.about.licence).toContain('AGPL-3.0-only');
  });
});
