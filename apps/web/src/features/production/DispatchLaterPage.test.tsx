import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../app/test-helpers';
import { productionRoutes } from './routes';

describe('«Auslieferung» address (ADR-0037)', () => {
  it.each(['/dispatch', '/dispatch/tours/1'])('shows a calm page on %s', async (route) => {
    await renderApp(<p>Start</p>, { route, path: '/', routes: productionRoutes });
    expect(await screen.findByRole('heading', { level: 1, name: 'Auslieferung' })).toBeTruthy();
    expect(screen.getByText('Kommt in einer späteren Version.')).toBeTruthy();
    expect(screen.queryByText(/Nicht gefunden/)).toBeNull();
    expect(screen.getByRole('link', { name: 'Heute öffnen' }).getAttribute('href')).toBe('/');
  });
});
