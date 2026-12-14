import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageHeader } from './PageHeader';

describe('PageHeader', () => {
  it('keeps its actions off paper: one action or several', () => {
    const { rerender } = render(
      <PageHeader title="Menüplan" actions={<button type="button">Gericht einplanen</button>} />,
    );
    expect(screen.getByRole('button').parentElement?.className).toContain('print:hidden');
    rerender(
      <PageHeader
        title="Rezepte"
        actions={
          <>
            <button type="button">Preisänderung</button>
            <button type="button">Rezept erfassen</button>
          </>
        }
      />,
    );
    expect(screen.getAllByRole('button')[0]?.parentElement?.className).toContain('print:hidden');
  });
});
