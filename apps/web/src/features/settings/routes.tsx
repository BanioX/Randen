import { useEffect } from 'react';
import { useLocation, useNavigate, useParams, type RouteObject } from 'react-router';
import { messages } from '../../app/messages';
import { paths } from '../../app/paths';
import { PlaceholderPage } from '../placeholder/PlaceholderPage';

/**
 * The settings lived under /more until 28.11.2026 (ADR-0036). A saved link still works: it lands
 * on the same page under /settings, with its query and hash, and replaces the old address. The
 * step has no view transition of its own, so only the navigation to it moves.
 */
function MovedToSettings() {
  const rest = useParams()['*'] ?? '';
  const { search, hash } = useLocation();
  const navigate = useNavigate();
  const to = `${rest === '' ? paths.settings() : `${paths.settings()}/${rest}`}${search}${hash}`;
  useEffect(() => {
    void navigate(to, { replace: true, viewTransition: false });
  }, [navigate, to]);
  return null;
}

/** «Einstellungen» behind the gear: business, functions, team, data, about (ADR-0036). */
export const settingsRoutes: RouteObject[] = [
  {
    path: 'settings',
    lazy: async () => ({ Component: (await import('./SettingsPage')).SettingsPage }),
  },
  {
    path: 'setup',
    lazy: async () => ({ Component: (await import('./SetupPage')).SetupPage }),
  },
  {
    path: 'settings/features',
    lazy: async () => ({ Component: (await import('./FeaturesPage')).FeaturesPage }),
  },
  {
    path: 'settings/business',
    lazy: async () => ({ Component: (await import('./BusinessPage')).BusinessPage }),
  },
  {
    path: 'settings/team',
    lazy: async () => ({ Component: (await import('./TeamPage')).TeamPage }),
  },
  {
    path: 'settings/data',
    lazy: async () => ({ Component: (await import('./DataPage')).DataPage }),
  },
  {
    path: 'settings/about',
    lazy: async () => ({ Component: (await import('./AboutPage')).AboutPage }),
  },
  { path: 'settings/*', element: <PlaceholderPage title={messages.nav.settings} /> },
  { path: 'more/*', element: <MovedToSettings /> },
];
