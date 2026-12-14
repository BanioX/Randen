import type { RouteObject } from 'react-router';

/**
 * Pages of «Verkäufe» inside the app frame, each loaded when it is first opened: the sales of a
 * day, the margins per dish and the menu engineering (ADR-0037). The path patterns are those of
 * `app/paths.ts`; the pages hang under «Zahlen».
 */
export const salesRoutes: RouteObject[] = [
  {
    path: 'numbers/sales',
    lazy: async () => ({ Component: (await import('./SalesPage')).SalesPage }),
  },
  {
    path: 'numbers/margins',
    lazy: async () => ({ Component: (await import('./MarginsPage')).MarginsPage }),
  },
  {
    path: 'numbers/menu-engineering',
    lazy: async () => ({
      Component: (await import('./MenuEngineeringPage')).MenuEngineeringPage,
    }),
  },
];
