import type { RouteObject } from 'react-router';

/** The demo business inside the app frame («Einstellungen» › «Demo-Betrieb»), loaded when first opened. */
export const demoRoutes: RouteObject[] = [
  {
    path: 'settings/demo',
    lazy: async () => ({ Component: (await import('./DemoPage')).DemoPage }),
  },
];
