import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { PlaceholderPage } from '../features/placeholder/PlaceholderPage';
import { NotFoundPage } from './NotFoundPage';

describe('NotFoundPage', () => {
  it('has one h1, one sentence and one way back to «Heute»', () => {
    render(
      <MemoryRouter>
        <NotFoundPage text="Diesen Artikel gibt es nicht mehr." />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Nicht gefunden' })).toBeTruthy();
    expect(screen.getByText('Diesen Artikel gibt es nicht mehr.')).toBeTruthy();
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute('href')).toBe('/');
  });
});

describe('PlaceholderPage', () => {
  it('names the area, says it is in progress and leads back to «Heute»', () => {
    render(
      <MemoryRouter>
        <PlaceholderPage title="Einstellungen" />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Einstellungen' })).toBeTruthy();
    expect(screen.getByText('Dieser Bereich ist in Arbeit.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Heute öffnen' }).getAttribute('href')).toBe('/');
  });
});
