import { useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { ToastProvider } from '../ui/Toast';
import { useBusiness } from './hooks';
import { useEdgeSwipeBack } from './use-edge-swipe-back';
import { messages } from './messages';
import { useModules } from './modules';
import {
  activeItem,
  isSettingsPath,
  primaryTargets,
  showsSettingsOnPhone,
  type NavItem,
} from './nav';
import { SettingsLink } from './SettingsLink';
import { ShortcutsProvider } from './Shortcuts';

/**
 * One target of the side navigation. From 1024 px it is a row with icon and label; between 768
 * and 1024 px (iPad upright) the same link is a tile of the rail: icon above a small label.
 * «＋ Erfassen» (`primary`) is filled in silver, as the filled middle tab on the phone.
 */
function SideLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  const primary = item.primary === true;
  const tone = primary
    ? `font-semibold text-night ${active ? 'bg-white' : 'bg-silver hover:bg-white'}`
    : active
      ? 'bg-accent-500 font-semibold text-white'
      : 'font-medium text-mist hover:bg-white/8 hover:text-white';
  return (
    <Link
      to={item.to}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-center text-[0.6875rem] leading-tight transition-colors select-none [-webkit-touch-callout:none] lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-left lg:text-[0.9375rem] ${tone}`}
    >
      <Icon
        size={20}
        strokeWidth={primary ? 2.25 : active ? 2 : 1.75}
        aria-hidden="true"
        className="shrink-0"
      />
      <span className="hyphens-calm">{item.label}</span>
    </Link>
  );
}

/**
 * The content column: the gear row and `main` share it, so the gear ends where the page ends.
 * It grows with the screen so tables and grids (the seven days of the menu plan) get room on a
 * large desktop: 72 rem from 1536 px, 90 rem from 1920 px, 100 rem from 2400 px of window. Text
 * stays readable because forms and prose carry their own `max-w-*`; only tables and grids fill it.
 */
const column =
  'mx-auto max-w-xl px-4 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] md:max-w-3xl md:px-6 lg:max-w-6xl lg:px-8 2xl:max-w-7xl min-[1920px]:max-w-[90rem]! min-[2400px]:max-w-[100rem]!';

/**
 * The frame of the app on its three devices (ADR-0013, ADR-0036). Every frame shows the same five
 * targets: Heute, Lager, ＋ Erfassen, Rezepte, Mehr; every other area hangs off «Mehr».
 * - iPhone (below 768 px): the five as tabs at the bottom.
 * - iPad upright (768 to 1023 px): the five as a narrow rail in black, so the content keeps its
 *   width for tables.
 * - iPad on its side and the web (from 1024 px): the five as a sidebar.
 * The gear «Einstellungen» sits at the top right of the content column: on the phone on «Heute»
 * and «Mehr», from 768 px on every page. No brand bar over the content: the large title leads
 * each page. Safe areas of the device (notch, home indicator, rounded corners) are padded.
 */
export function AppShell() {
  const { pathname } = useLocation();
  const business = useBusiness();
  const modules = useModules();
  const targets = primaryTargets(modules);
  const inSettings = isSettingsPath(pathname);
  // One marked place: a target, or the gear on the settings pages.
  const active = inSettings ? undefined : activeItem(pathname, targets);
  const gearOnPhone = showsSettingsOnPhone(pathname);
  const page = useRef<HTMLElement>(null);
  useEdgeSwipeBack(page);

  return (
    <ShortcutsProvider>
      <div className="min-h-dvh md:pl-24 lg:pl-64 print:pl-0">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-surface focus:px-4 focus:py-3 focus:shadow-float"
        >
          {messages.skipToContent}
        </a>

        <nav
          aria-label={messages.navLabel}
          className="fixed inset-y-0 left-0 z-20 hidden w-24 flex-col bg-night [view-transition-name:side-nav] px-2 pt-[calc(0.875rem+env(safe-area-inset-top))] pb-[calc(0.5rem+env(safe-area-inset-bottom))] pl-[calc(0.5rem+env(safe-area-inset-left))] md:flex lg:w-64 lg:px-3 print:hidden"
        >
          {/* The brand keeps the business in sight; it is no link, «Heute» is the first target. */}
          <div className="mb-4 flex items-center justify-center gap-3 py-1 lg:justify-start lg:px-3">
            <img src="/icon.svg" alt="" className="h-10 w-10 rounded-[0.65rem] lg:h-9 lg:w-9" />
            {/* In the narrow rail only the icon shows; its name is the visible text from 1024 px. */}
            <span className="sr-only lg:hidden">{messages.appName}</span>
            <span className="hidden min-w-0 lg:block">
              <span className="block text-lg leading-tight font-semibold text-white">
                {messages.appName}
              </span>
              <span className="block truncate text-xs text-silver">{business.name}</span>
            </span>
          </div>

          <ul className="space-y-1.5">
            {targets.map((item) => (
              <li key={item.to}>
                <SideLink item={item} active={item.to === active} />
              </li>
            ))}
          </ul>
        </nav>

        {/* Content scrolls under a frosted strip behind the status bar of the phone. */}
        <div
          aria-hidden="true"
          className="sticky top-0 z-10 h-[env(safe-area-inset-top)] bg-ground/80 backdrop-blur [view-transition-name:status-strip] print:hidden"
        />

        {/*
        The gear, top right above the large title, like a navigation bar on iOS. A header (the
        banner landmark), so no content stands outside a landmark; no third navigation.
      */}
        <header
          className={`${column} ${gearOnPhone ? 'flex' : 'hidden md:flex'} min-h-11 justify-end pt-2 lg:pt-5 print:hidden [view-transition-name:settings-link]`}
        >
          <SettingsLink current={inSettings} />
        </header>

        <main
          ref={page}
          id="content"
          className={`${column} ${gearOnPhone ? 'pt-1' : 'pt-5'} pb-32 md:pt-1 md:pb-16 print:max-w-none print:p-0`}
        >
          {/* One calm line of feedback for the whole app: pages call useToast(). */}
          <ToastProvider>
            <Outlet />
          </ToastProvider>
        </main>

        <nav
          aria-label={messages.navLabel}
          className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur [view-transition-name:tab-bar] md:hidden print:hidden"
        >
          <ul className="mx-auto flex max-w-xl">
            {targets.map(({ to, label, icon: Icon, primary = false }) => {
              const isActive = to === active;
              return (
                <li key={to} className="flex-1">
                  <Link
                    to={to}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl text-xs transition-colors select-none [-webkit-touch-callout:none] ${
                      isActive ? 'font-semibold text-accent-700' : 'font-medium text-ink-muted'
                    }`}
                  >
                    <span
                      className={`flex h-8 items-center justify-center rounded-full transition-colors ${
                        primary
                          ? 'w-12 bg-accent-500 text-white'
                          : `w-14 ${isActive ? 'bg-accent-100' : ''}`
                      }`}
                    >
                      <Icon
                        size={22}
                        strokeWidth={primary ? 2.5 : isActive ? 2 : 1.75}
                        aria-hidden="true"
                      />
                    </span>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </ShortcutsProvider>
  );
}
