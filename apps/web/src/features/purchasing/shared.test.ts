import { describe, expect, it } from 'vitest';
import { quantityLabel } from './shared';

describe('quantityLabel (F-31)', () => {
  it('adds the size to the name of the pack', () => {
    expect(quantityLabel(20_000, 'g', { count: 2, size: 10_000, label: 'Sack' })).toBe(
      '2 Sack à 10 kg',
    );
    expect(quantityLabel(60, 'pcs', { count: 2, size: 30 })).toBe('2 × 30 Stk.');
  });

  it('does not repeat a size the name already carries', () => {
    expect(quantityLabel(20_000, 'g', { count: 2, size: 10_000, label: 'Sack à 10 kg' })).toBe(
      '2 Sack à 10 kg',
    );
    expect(quantityLabel(20_000, 'g', { count: 2, size: 10_000, label: 'Sack 10 kg' })).toBe(
      '2 Sack 10 kg',
    );
  });
});
