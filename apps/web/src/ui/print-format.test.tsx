import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePrintFormat, type PrintFormat } from './print-format';

function Page({ format }: { format: PrintFormat }) {
  usePrintFormat(format);
  return null;
}

describe('usePrintFormat', () => {
  it('turns the paper to landscape while the page is open, and back when it closes', () => {
    const view = render(<Page format="landscape" />);
    expect(document.documentElement.classList.contains('print-landscape')).toBe(true);
    view.unmount();
    expect(document.documentElement.classList.contains('print-landscape')).toBe(false);
  });

  it('leaves the default paper alone for portrait', () => {
    const view = render(<Page format="portrait" />);
    expect(document.documentElement.classList.contains('print-landscape')).toBe(false);
    view.unmount();
  });
});
