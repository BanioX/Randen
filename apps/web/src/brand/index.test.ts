import { describe, expect, it } from 'vitest';
import { BRAND, BRAND_COLORS, brandFileName, brandHtml } from './index';

describe('brand', () => {
  it('names the app «Onestrand Kitchen» and keeps the short name for the Home Screen', () => {
    expect(BRAND.name).toBe('Onestrand Kitchen');
    expect(BRAND.shortName).toBe('Kitchen');
    expect(BRAND.shortName.length).toBeLessThanOrEqual(12);
    expect(BRAND.wordmark).toBe(BRAND.name.toUpperCase());
    expect(BRAND.house).toBe('ONESTRAND');
  });

  it('holds the colours of ONESTRAND as six-digit hex values', () => {
    for (const value of Object.values(BRAND_COLORS)) {
      expect(value).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(BRAND_COLORS.blueAction).toBe('#0a6cff');
    expect(BRAND_COLORS.blueOnDark).toBe('#5aa2ff');
    expect(BRAND_COLORS.blueOnLight).toBe('#0647b8');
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
