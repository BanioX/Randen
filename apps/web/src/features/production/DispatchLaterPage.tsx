import { Link } from 'react-router';
import { messages } from '../../app/messages';
import { paths } from '../../app/paths';

/** «Auslieferung» is hidden in 1.0 (ADR-0037): the address stays, the page says so calmly. */
export function DispatchLaterPage() {
  return (
    <div className="space-y-3">
      <h1 className="large-title">{messages.nav.dispatch}</h1>
      <p className="text-ink-muted">{messages.dispatchLater.text}</p>
      <Link
        to={paths.cockpit()}
        className="inline-flex min-h-12 items-center rounded-xl font-semibold text-accent-700"
      >
        {messages.errors.home}
      </Link>
    </div>
  );
}
