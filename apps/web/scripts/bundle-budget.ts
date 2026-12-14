// «pnpm bundle:budget»: the JavaScript the first screen needs must not grow unnoticed. Reads
// `dist/index.html`, takes the entry script and every `modulepreload` chunk (what the browser
// fetches before it shows anything), gzips each file and compares the sum with the budget in
// `bundle-budget.json`: the size when the budget was set, plus 10 %. Lazy page chunks (loaded on
// navigation) and the PDF library are not part of the first screen.
//
//   node scripts/bundle-budget.ts           check; exit code 1 when over budget
//   node scripts/bundle-budget.ts --update  write the current size as the new baseline
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

export interface Measured {
  /** The entry script (`index-*.js`) alone, gzip bytes. */
  entryBytes: number;
  /** Entry plus every preloaded chunk, gzip bytes. */
  initialBytes: number;
  files: { file: string; bytes: number }[];
}

export interface Budget {
  baseline: { entryBytes: number; initialBytes: number };
  /** How far above the baseline is still fine: 0.1 is 10 %. */
  tolerance: number;
}

const here = new URL('./', import.meta.url);

/** The value of one attribute of a tag, wherever it stands in the tag. */
function attribute(tag: string, name: string): string | undefined {
  return new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
}

/** The scripts the first screen loads: the entry first, then the preloaded chunks. */
export function initialScripts(html: string): string[] {
  const entry = [...html.matchAll(/<script\b[^>]*>/g)]
    .map(([tag]) => tag)
    .find((tag) => attribute(tag, 'type') === 'module' && attribute(tag, 'src') !== undefined);
  if (entry === undefined) {
    throw new Error('dist/index.html has no module script: is the app built?');
  }
  const preloads = [...html.matchAll(/<link\b[^>]*>/g)]
    .map(([tag]) => tag)
    .filter((tag) => attribute(tag, 'rel') === 'modulepreload')
    .map((tag) => attribute(tag, 'href') ?? '');
  return [attribute(entry, 'src') ?? '', ...preloads];
}

/** Gzip size of every script of the first screen in `dist`. */
export function measure(dist: URL = new URL('../dist/', import.meta.url)): Measured {
  const index = new URL('index.html', dist);
  if (!existsSync(index)) {
    throw new Error('dist/index.html is missing: run pnpm build first');
  }
  const html = readFileSync(index, 'utf8');
  const files = initialScripts(html).map((src) => {
    const file = src.replace(/^\//, '');
    return { file, bytes: gzipSync(readFileSync(new URL(file, dist)), { level: 9 }).length };
  });
  const [entry] = files;
  return {
    entryBytes: entry?.bytes ?? 0,
    initialBytes: files.reduce((sum, { bytes }) => sum + bytes, 0),
    files,
  };
}

/** The problems of a measurement against the budget; empty when it is within. */
export function overBudget(measured: Measured, budget: Budget): string[] {
  const problems: string[] = [];
  const limit = (bytes: number) => Math.round(bytes * (1 + budget.tolerance));
  if (measured.initialBytes > limit(budget.baseline.initialBytes)) {
    problems.push(
      `first-screen JS is ${String(measured.initialBytes)} B gzip, budget ${String(limit(budget.baseline.initialBytes))} B`,
    );
  }
  if (measured.entryBytes > limit(budget.baseline.entryBytes)) {
    problems.push(
      `entry chunk is ${String(measured.entryBytes)} B gzip, budget ${String(limit(budget.baseline.entryBytes))} B`,
    );
  }
  return problems;
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href
) {
  const budgetFile = new URL('bundle-budget.json', here);
  const measured = measure();
  const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} kB`;
  console.warn(
    `first screen: ${kb(measured.initialBytes)} gzip in ${String(measured.files.length)} files, entry ${kb(measured.entryBytes)}`,
  );
  if (process.argv.includes('--update')) {
    const budget: Budget = {
      baseline: { entryBytes: measured.entryBytes, initialBytes: measured.initialBytes },
      tolerance: 0.1,
    };
    writeFileSync(budgetFile, `${JSON.stringify(budget, null, 2)}\n`, 'utf8');
    console.warn('bundle budget updated');
  } else {
    const problems = overBudget(measured, JSON.parse(readFileSync(budgetFile, 'utf8')) as Budget);
    for (const problem of problems) {
      console.error(`bundle budget: ${problem}`);
    }
    process.exit(problems.length === 0 ? 0 : 1);
  }
}
