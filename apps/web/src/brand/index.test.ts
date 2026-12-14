import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BRAND, BRAND_COLORS, brandFileName, brandHtml } from './index';

describe('brand', () => {
  it('names the app «Onestrand Kitchen» and keeps the short name for the Home Screen', () => {
    expect(BRAND.name).toBe('Onestrand Kitchen');
    expect(BRAND.shortName).toBe('Kitchen');
    expect(BRAND.shortName.length).toBeLessThanOrEqual(12);
    expect(BRAND.wordmark).toBe(BRAND.name.toUpperCase());
    expect(BRAND.house).toBe('ONESTRAND');
  });

  it('holds the wine palette as six-digit hex values', () => {
    for (const value of Object.values(BRAND_COLORS)) {
      expect(value).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(BRAND_COLORS.night).toBe('#3f0f1c');
    expect(BRAND_COLORS.silver).toBe('#e8d9c0');
    expect(BRAND_COLORS.accent).toBe('#6d1f2f');
    expect(BRAND_COLORS.accentOnDark).toBe('#e79ea6');
    expect(BRAND_COLORS.accentOnLight).toBe('#571825');
  });

  it('keeps the theme colour and the ground tokens on the brand grounds', () => {
    const here = import.meta.dirname;
    const html = readFileSync(resolve(here, '../../index.html'), 'utf8');
    const css = readFileSync(resolve(here, '../index.css'), 'utf8');
    expect(html).toContain(
      `content="${BRAND_COLORS.groundLight}" media="(prefers-color-scheme: light)"`,
    );
    expect(html).toContain(
      `content="${BRAND_COLORS.groundDark}" media="(prefers-color-scheme: dark)"`,
    );
    expect(css).toContain(`--color-ground: ${BRAND_COLORS.groundLight};`);
    expect(css).toContain(`--color-ground: ${BRAND_COLORS.groundDark};`);
  });

  it('builds the name of a new file from the brand', () => {
    expect(brandFileName('sicherung', '2026-12-14', 'json')).toBe(
      'onestrand-kitchen-sicherung-2026-12-14.json',
    );
  });

  it('fills the placeholders of index.html', () => {
    const html = '<title>%BRAND_NAME%</title><meta content="%BRAND_SHORT_NAME%" />';
    expect(brandHtml(html)).toBe('<title>Onestrand Kitchen</title><meta content="Kitchen" />');
  });
});
