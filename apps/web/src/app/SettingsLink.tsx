import { Settings } from 'lucide-react';
import { Link } from 'react-router';
import { messages } from './messages';
import { paths } from './paths';

/**
 * The gear at the top right of the frame (ADR-0036): «Einstellungen» for the business and this
 * device. The frame places it, never a page. A 44 px circle with the global focus ring; on the
 * settings pages it is the current place and shows the pill.
 */
export function SettingsLink({ current }: { current: boolean }) {
  return (
    <Link
      to={paths.settings()}
      title={messages.nav.settings}
      aria-current={current ? 'page' : undefined}
      className={`relative inline-flex size-11 items-center justify-center rounded-full transition-colors select-none [-webkit-touch-callout:none] ${
        current ? 'bg-accent-100 text-accent-700' : 'text-accent-700 hover:bg-accent-50'
      }`}
    >
      <Settings size={22} strokeWidth={current ? 2 : 1.75} aria-hidden="true" />
      <span className="sr-only">{messages.nav.settings}</span>
    </Link>
  );
}
