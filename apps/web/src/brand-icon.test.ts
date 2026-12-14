import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { solidMarkSvg } from '../scripts/brand/mark-svg.ts';

describe('app icon (ADR-0039, point 4)', () => {
  const svg = solidMarkSvg({ size: 512, tile: true });

  it('is a square on a Traube tile', () => {
    expect(svg).toContain('viewBox="0 0 512 512"');
    expect(svg).toMatch(/<rect width="512" height="512" rx="\d+(\.\d)?" fill="#3f0f1c"/);
  });

  it('is deterministic', () => {
    expect(solidMarkSvg({ size: 512, tile: true })).toBe(svg);
    const hash = createHash('sha256').update(svg).digest('hex');
    expect(hash).toBe(
      createHash('sha256')
        .update(solidMarkSvg({ size: 512, tile: true }))
        .digest('hex'),
    );
  });

  it('matches the committed public/icon.svg', () => {
    const committed = readFileSync(
      resolve(import.meta.dirname, '..', 'public', 'icon.svg'),
      'utf8',
    );
    expect(committed).toBe(svg);
  });

  it('has Kork and Rotwein pieces and no blue', () => {
    const fills = [...svg.matchAll(/<path [^>]*fill="#([0-9a-f]{6})"/g)].map((m) => m[1] ?? '');
    expect(fills.length).toBeGreaterThan(100);
    for (const fill of fills) {
      const [r, , b] = [0, 2, 4].map((i) => Number.parseInt(fill.slice(i, i + 2), 16));
      expect(r).toBeGreaterThanOrEqual(b ?? 0);
    }
    expect(svg).not.toMatch(/0a6cff|5aa2ff|fill="#000"/i);
  });
});
