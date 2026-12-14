import type { RouteObject } from 'react-router';
import { DispatchLaterPage } from './DispatchLaterPage';

/** Pages of «Produktion» and «Menüplan» inside the app frame, loaded when first opened. */
export const productionRoutes: RouteObject[] = [
  {
    path: 'production',
    lazy: async () => ({ Component: (await import('./ProductionPage')).ProductionPage }),
  },
  {
    path: 'production/new',
    lazy: async () => ({ Component: (await import('./ProductionNewPage')).ProductionNewPage }),
  },
  {
    path: 'production/:productionId',
    lazy: async () => ({ Component: (await import('./ProductionRunPage')).ProductionRunPage }),
  },
  {
    path: 'plan',
    lazy: async () => ({ Component: (await import('./PlanPage')).PlanPage }),
  },
  // «Auslieferung» is hidden in 1.0 (ADR-0037): its address shows a calm page, never «not found».
  { path: 'dispatch/*', element: <DispatchLaterPage /> },
];
