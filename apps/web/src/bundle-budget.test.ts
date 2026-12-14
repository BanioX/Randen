import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { initialScripts, measure, overBudget } from '../scripts/bundle-budget.ts';

const HTML = `<!doctype html><html><head>
<script type="module" crossorigin src="/assets/index-A.js"></script>
<link rel="modulepreload" crossorigin href="/assets/react-B.js">
<link rel="modulepreload" crossorigin href="/assets/data-C.js">
<link rel="stylesheet" crossorigin href="/assets/index-D.css">
</head><body></body></html>`;

describe('bundle budget', () => {
  it('takes the entry script and the preloaded chunks, not the style sheet', () => {
    expect(initialScripts(HTML)).toEqual([
      '/assets/index-A.js',
      '/assets/react-B.js',
      '/assets/data-C.js',
    ]);
  });

  it('fails loudly when the app is not built', () => {
    expect(() => initialScripts('<html></html>')).toThrow(/is the app built/);
  });

  it('reads the attributes in any order', () => {
    const html = `<script src="/assets/index-A.js" type="module"></script>
<link href="/assets/react-B.js" crossorigin rel="modulepreload">`;
    expect(initialScripts(html)).toEqual(['/assets/index-A.js', '/assets/react-B.js']);
  });

  it('says to build first when dist is missing', () => {
    const empty = mkdtempSync(join(tmpdir(), 'randen-dist-'));
    expect(() => measure(pathToFileURL(`${empty}/`))).toThrow(/run pnpm build/);
  });

  it('gzips every file of the first screen', () => {
    const dist = mkdtempSync(join(tmpdir(), 'randen-dist-'));
    mkdirSync(join(dist, 'assets'));
    writeFileSync(join(dist, 'index.html'), HTML);
    for (const name of ['index-A', 'react-B', 'data-C']) {
      writeFileSync(join(dist, 'assets', `${name}.js`), 'const a = 1;\n'.repeat(2000));
    }
    const measured = measure(pathToFileURL(`${dist}/`));
    expect(measured.files).toHaveLength(3);
    // Repeated text gzips very small; the point is that it is the compressed size.
    expect(measured.entryBytes).toBeGreaterThan(0);
    expect(measured.entryBytes).toBeLessThan(500);
    expect(measured.initialBytes).toBe(measured.entryBytes * 3);
  });

  it('accepts up to 10 % over the baseline and fails beyond', () => {
    const budget = { baseline: { entryBytes: 1000, initialBytes: 10_000 }, tolerance: 0.1 };
    const at = (entryBytes: number, initialBytes: number) =>
      overBudget({ entryBytes, initialBytes, files: [] }, budget);
    expect(at(1000, 10_000)).toEqual([]);
    expect(at(1100, 11_000)).toEqual([]);
    expect(at(1100, 11_001)).toEqual([expect.stringContaining('first-screen JS')]);
    expect(at(1101, 11_000)).toEqual([expect.stringContaining('entry chunk')]);
    expect(at(2000, 20_000)).toHaveLength(2);
  });
});
