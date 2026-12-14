import { readdirSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The visible name is «Onestrand Kitchen», read from `src/brand` (ADR-0039). This test scans the
 * text that ships (source without comments and tests, `index.html`, `vite.config.ts`) for the old
 * name «Randen» and fails unless it is on the explicit allow-list below: a technical name or a
 * vegetable. A new place that names the app must read `BRAND`, not write the name.
 */
const repoRoot = resolve(import.meta.dirname, '..', '..', '..', '..');

interface Allowed {
  /** The file, relative to the repository root. */
  file: string;
  /** What may stay in it. */
  pattern: RegExp;
  why: string;
}

const ALLOWED_EVERYWHERE: { pattern: RegExp; why: string }[] = [
  { pattern: /\bRandenDb\b/g, why: 'class of the database `randen` (ADR-0020, point 4)' },
];

const ALLOWED: Allowed[] = [
  {
    file: 'packages/core/src/modules/settings/contract.ts',
    pattern: /'Randen'/g,
    why: 'marker `app` of the format `randen-backup`',
  },
  {
    file: 'packages/core/src/modules/settings/use-cases.ts',
    pattern: /'Randen'/g,
    why: 'marker `app` written into a backup',
  },
  {
    file: 'packages/core/src/modules/demo/catalogue.ts',
    pattern: /Randen/g,
    why: 'the vegetable and the dish of the demo («Randen, roh», «Randen-Carpaccio»)',
  },
  {
    file: 'apps/web/src/features/styleguide/DisplaySection.tsx',
    pattern: /Randenrisotto/g,
    why: 'a dish for the photo samples',
  },
];

/** Source without the comments (they are not shipped). Strings keep their `//` (no space before). */
function withoutComments(code: string): string {
  return code
    .replaceAll(/\/\*[\s\S]*?\*\//g, '')
    .replaceAll(/<!--[\s\S]*?-->/g, '')
    .replaceAll(/(^|\s)\/\/.*$/gm, '$1');
}

function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      return files(path);
    }
    const shipped = /\.(ts|tsx|css|html|json|svg|webmanifest)$/.test(entry.name);
    const test = /\.test\.(ts|tsx)$/.test(entry.name) || entry.name === 'test-helpers.ts';
    return shipped && !test ? [path] : [];
  });
}

describe('the old name «Randen»', () => {
  const scanned = [
    ...files(resolve(repoRoot, 'apps/web/src')),
    ...files(resolve(repoRoot, 'packages/core/src')),
    ...files(resolve(repoRoot, 'apps/web/public')),
    resolve(repoRoot, 'apps/web/index.html'),
    resolve(repoRoot, 'apps/web/vite.config.ts'),
  ];

  it('scans the shipped text', () => {
    expect(scanned.length).toBeGreaterThan(200);
  });

  it('stands only where it is a technical name or a vegetable', () => {
    const found: string[] = [];
    for (const path of scanned) {
      const file = relative(repoRoot, path).replaceAll('\\', '/');
      let text = withoutComments(readFileSync(path, 'utf8'));
      for (const { pattern } of ALLOWED_EVERYWHERE) {
        text = text.replaceAll(pattern, '');
      }
      for (const { pattern } of ALLOWED.filter((entry) => entry.file === file)) {
        text = text.replaceAll(pattern, '');
      }
      for (const [index, line] of text.split('\n').entries()) {
        if (line.includes('Randen')) {
          found.push(`${file}:${index + 1}: ${line.trim().slice(0, 100)}`);
        }
      }
    }
    expect(found).toEqual([]);
  });

  it('keeps the allow-list small and every entry in use', () => {
    expect(ALLOWED.length).toBeLessThanOrEqual(5);
    for (const { file, pattern } of ALLOWED) {
      expect(readFileSync(resolve(repoRoot, file), 'utf8'), file).toMatch(
        new RegExp(pattern.source),
      );
    }
  });
});
