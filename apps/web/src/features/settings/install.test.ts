import { describe, expect, it } from 'vitest';
import { isInstalledApp } from './install';

const media = (matches: boolean) => () => ({ matches });

describe('isInstalledApp', () => {
  it('is true for the standalone flag of iPhone and iPad', () => {
    expect(isInstalledApp({ navigator: { standalone: true }, matchMedia: media(false) })).toBe(
      true,
    );
  });

  it('is true when the display mode is standalone or fullscreen', () => {
    expect(isInstalledApp({ navigator: {}, matchMedia: media(true) })).toBe(true);
  });

  it('is false in a browser tab', () => {
    expect(isInstalledApp({ navigator: { standalone: false }, matchMedia: media(false) })).toBe(
      false,
    );
    expect(isInstalledApp({ navigator: {} })).toBe(false);
  });

  it('is false when the browser cannot answer', () => {
    const broken = () => {
      throw new Error('no media queries');
    };
    expect(isInstalledApp({ navigator: {}, matchMedia: broken })).toBe(false);
  });
});
