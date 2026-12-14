// «pnpm bundle:check»: the budget of the built app (after Rettich TD-18, built for Randen).
// Run after `pnpm build`. Three promises are checked on `apps/web/dist`:
// 1. What index.html loads or preloads stays lean (JavaScript and CSS, gzip), so the app opens
//    fast on an old iPhone in the cellar.
// 2. The service worker precaches every file of the app, so it works without reception
//    (ADR-0006). Workbox silently skips files over its size limit; the check does not.
// 3. The precache stays bounded, so installing the app stays light.
// Prints one line per figure; exit 1 when a promise is broken.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = new URL('../apps/web/dist/', import.meta.url).pathname;
/** Budgets with room of about a fifth over the size on 14.12.2026 (ADR-0038). */
const MAX_INITIAL_GZIP = 360 * 1024;
const MAX_PRECACHE_RAW = Math.round(2.6 * 1024 * 1024);
/** Workbox's default `maximumFileSizeToCacheInBytes`: a bigger file is not precached. */
const MAX_PRECACHED_FILE = 2 * 1024 * 1024;

const kib = (bytes) => `${(bytes / 1024).toFixed(1)} KiB`;
const mib = (bytes) => `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;

function fail(message) {
  console.error(`bundle:check: ${message}`);
  process.exit(1);
}

const indexPath = join(DIST, 'index.html');
const swPath = join(DIST, 'sw.js');
if (!existsSync(indexPath) || !existsSync(swPath)) {
  fail(`missing ${indexPath} or ${swPath}; run «pnpm build» first`);
}

const html = readFileSync(indexPath, 'utf8');
const initial = [
  ...new Set([...html.matchAll(/(?:src|href)="\/([^"]+\.(?:js|css))"/g)].map((match) => match[1])),
];
if (!initial.some((file) => file.endsWith('.js'))) {
  fail('index.html loads no JavaScript; the pattern of the build changed');
}
const initialGzip = initial.reduce(
  (sum, file) => sum + gzipSync(readFileSync(join(DIST, file))).length,
  0,
);

const sw = readFileSync(swPath, 'utf8');
const precached = new Set([...sw.matchAll(/url:"([^"]+)"/g)].map((match) => match[1]));
if (precached.size === 0) {
  fail('sw.js precaches nothing; the pattern of the build changed');
}
const precacheRaw = [...precached].reduce((sum, url) => sum + statSync(join(DIST, url)).size, 0);

const problems = [];
// Every script and style of the app must be in the precache, or a page breaks offline.
for (const file of readdirSync(join(DIST, 'assets'))) {
  const path = `assets/${file}`;
  const size = statSync(join(DIST, path)).size;
  if (/\.(?:js|css)$/.test(file) && !precached.has(path)) {
    problems.push(
      size > MAX_PRECACHED_FILE
        ? `${path} is ${mib(size)}, over the ${mib(MAX_PRECACHED_FILE)} Workbox precaches; split it`
        : `${path} is not precached; the page that needs it breaks offline`,
    );
  }
}
if (initialGzip > MAX_INITIAL_GZIP) {
  problems.push(`first load is ${kib(initialGzip)} gzip, over ${kib(MAX_INITIAL_GZIP)}`);
}
if (precacheRaw > MAX_PRECACHE_RAW) {
  problems.push(`precache is ${mib(precacheRaw)}, over ${mib(MAX_PRECACHE_RAW)}`);
}

process.stdout.write(
  `first load ${kib(initialGzip)} gzip in ${String(initial.length)} files (<= ${kib(MAX_INITIAL_GZIP)})\n` +
    `precache ${mib(precacheRaw)} in ${String(precached.size)} files (<= ${mib(MAX_PRECACHE_RAW)})\n`,
);
if (problems.length > 0) {
  fail(`budget broken:\n${problems.join('\n')}`);
}
process.stdout.write('bundle budget OK\n');
