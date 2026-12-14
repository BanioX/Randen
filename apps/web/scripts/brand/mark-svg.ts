/**
 * The ONESTRAND mark as a solid SVG ribbon in Kork and Rotwein, ported from `markSvg({ solid: true })` in
 * `BanioX/onestrand` (tools/build-assets.mjs). The geometry is the copy in `strand-core.js`;
 * nothing here draws by hand. Pure: no file, no browser (tested in `src/brand-icon.test.ts`).
 */
import * as C from './strand-core.js';

export interface MarkOptions {
  /** Edge of the square view box. */
  size?: number;
  /** Traube rounded tile behind the band (the favicon); without it the SVG has no background. */
  tile?: boolean;
  /** Breathing room around the band, as in `MARK.pad`; larger is smaller. */
  pad?: number;
  /** Half width of the band; the small mark is wider so it holds at few pixels. */
  band?: number;
}

/** The generator's choice of pad and band: the band reads at 180 px and keeps clear of the edge (looked at, 14.12.2026). */
export const MARK = { band: C.MARK.band, pad: 1.1 } as const;

/**
 * The colours of the band (ADR-0039, point 5): Kork where the ONESTRAND mark is silver, Rotwein
 * where it is blue. `strand-core.js` keeps its silver and blue; this only swaps the two ends of
 * the same blend (`share` and `lit` come from the geometry). The wine ends are lighter than
 * Rotwein #6d1f2f itself, because the band sits on Traube and must read at 180 px.
 */
const KORK = { shade: [0.5, 0.42, 0.36], lit: [0.96, 0.91, 0.82] } as const;
const WINE = { shade: [0.6, 0.2, 0.28], lit: [0.9, 0.46, 0.53] } as const;
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export function bandTone(share: number, lit: number): number[] {
  const light = 0.2 + 0.8 * Math.pow(lit, 0.8);
  const t = Math.pow(C.clamp(share), 1.5);
  const end = (ends: { shade: readonly number[]; lit: readonly number[] }, i: number): number =>
    mix(ends.shade[i] ?? 0, ends.lit[i] ?? 0, light);
  return [0, 1, 2].map((i) => mix(end(KORK, i), end(WINE, i), t));
}

const f1 = (value: number): string => (Math.round(value * 10) / 10).toString();
const hex = (colour: readonly number[]): string =>
  '#' +
  colour
    .map((part) =>
      Math.round(C.clamp(part) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

export function solidMarkSvg(options: MarkOptions = {}): string {
  const { size = 100, tile = false, pad = MARK.pad, band = MARK.band } = options;
  const tilt = C.TILT;
  const shape = { ...C.SHAPE, band, rungs: 0, tube: 0, glyph: 0 };
  const state: C.StrandState = { m: 1, k: 1, cross: tilt };
  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(size)} ${String(size)}" role="img" aria-label="ONESTRAND" stroke-width="0.5" stroke-linejoin="round">`,
  ];
  if (tile) {
    out.push(
      `<rect width="${String(size)}" height="${String(size)}" rx="${f1(size * 0.22)}" fill="#3f0f1c" stroke="none"/>`,
    );
  }
  for (const piece of C.ribbon(state, 1, { shape, tilt, pad, pieces: 110 })) {
    const colour = hex(bandTone(piece.share, piece.lit));
    const corners = piece.x
      .map((x, i) => `${f1((x * 0.5 + 0.5) * size)} ${f1((0.5 - (piece.y[i] ?? 0) * 0.5) * size)}`)
      .join('L');
    out.push(`<path d="M${corners}Z" fill="${colour}" stroke="${colour}"/>`);
  }
  out.push('</svg>');
  return out.join('\n') + '\n';
}
