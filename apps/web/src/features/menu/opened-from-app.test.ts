import { describe, expect, it } from 'vitest';
import { openedFromApp } from './opened-from-app';

describe('openedFromApp', () => {
  it('is false for the first page of a visit', () => {
    expect(openedFromApp('default')).toBe(false);
  });

  it('is true after a navigation inside the app', () => {
    expect(openedFromApp('k3j2h1')).toBe(true);
  });
});
