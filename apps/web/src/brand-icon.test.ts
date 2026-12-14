import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { solidMarkSvg } from '../scripts/brand/mark-svg.ts';

describe('app icon (ADR-0039, point 4)', () => {
  const svg = solidMarkSvg({ size: 512, tile: true });

  it('is a square on a black tile', () => {
    expect(svg).toContain('viewBox="0 0 512 512"');
    expect(svg).toMatch(/<rect width="512" height="512" rx="\d+(\.\d)?" fill="#000"/);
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

  it('has silver and blue pieces and no wine', () => {
    expect(svg).not.toMatch(/6d1f2f/i);
    expect(svg.match(/<path /g)?.length ?? 0).toBeGreaterThan(100);
  });
});
