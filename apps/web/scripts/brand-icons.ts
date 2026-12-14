/**
 * Generates the app icons from the ONESTRAND mark (ADR-0039, point 4). Nothing is drawn by hand:
 * the geometry is the copy in `scripts/brand/strand-core.js`, `scripts/brand/mark-svg.ts` turns it
 * into an SVG, this script writes the files.
 *
 *   cd apps/web && PW_CHROMIUM_EXECUTABLE=/opt/pw-browsers/chromium node scripts/brand-icons.ts
 *
 * - public/icon.svg: the solid mark on a Traube rounded tile (as favicon.svg of ONESTRAND).
 * - icon-192.png, icon-512.png: the same tile, transparent corners.
 * - apple-touch-icon.png (180 px): full bleed Traube, no transparency (iOS rounds it itself).
 * - icon-maskable-512.png: full bleed Traube, the mark inside the 80 % safe zone.
 * The mark is always on Traube #3f0f1c. The files are committed; run this again when strand-core.js is
 * copied anew or MARK in mark-svg.ts changes.
 */
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { solidMarkSvg } from './brand/mark-svg.ts';

/** Share of the icon the mark may fill so that every mask keeps it whole. */
const SAFE_ZONE = 0.8;

const publicDir = resolve(import.meta.dirname, '..', 'public');
const tile = solidMarkSvg({ size: 512, tile: true });
const bare = solidMarkSvg({ size: 512 });
await writeFile(resolve(publicDir, 'icon.svg'), tile);
process.stdout.write('icon.svg\n');

const dataUri = (svg: string): string =>
  `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

interface Icon {
  file: string;
  size: number;
  /** Fill the whole square with Traube (no transparent corners); then the bare mark is placed on it. */
  fullBleed: boolean;
  /** Size of the mark as a share of the icon. */
  scale: number;
}

const icons: Icon[] = [
  { file: 'icon-192.png', size: 192, fullBleed: false, scale: 1 },
  { file: 'icon-512.png', size: 512, fullBleed: false, scale: 1 },
  { file: 'apple-touch-icon.png', size: 180, fullBleed: true, scale: 1 },
  { file: 'icon-maskable-512.png', size: 512, fullBleed: true, scale: SAFE_ZONE },
];

const executablePath = process.env.PW_CHROMIUM_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
try {
  for (const { file, size, fullBleed, scale } of icons) {
    const page = await browser.newPage({
      viewport: { width: size, height: size },
      deviceScaleFactor: 1,
    });
    const drawn = String(Math.round(size * scale));
    await page.setContent(
      `<body style="margin:0;width:${String(size)}px;height:${String(size)}px;display:grid;place-items:center;background:${fullBleed ? '#3f0f1c' : 'transparent'}">` +
        `<img src="${dataUri(fullBleed ? bare : tile)}" width="${drawn}" height="${drawn}" style="display:block"></body>`,
    );
    await page.locator('img').evaluate((image: HTMLImageElement) => image.decode());
    await writeFile(
      resolve(publicDir, file),
      await page.screenshot({ type: 'png', omitBackground: !fullBleed }),
    );
    await page.close();
    process.stdout.write(`${file} (${String(size)} px${fullBleed ? ', full bleed' : ''})\n`);
  }
} finally {
  await browser.close();
}
