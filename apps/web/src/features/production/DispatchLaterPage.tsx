import { House } from 'lucide-react';
import { messages } from '../../app/messages';
import { paths } from '../../app/paths';
import { ButtonLink } from '../../ui/Button';
import { PageHeader } from '../../ui/PageHeader';

/** «Auslieferung» is hidden in 1.0 (ADR-0037): the address stays, the page says so calmly. */
export function DispatchLaterPage() {
  return (
    <>
      <PageHeader title={messages.nav.dispatch} subtitle={messages.dispatchLater.text} />
      <ButtonLink to={paths.cockpit()} icon={House}>
        {messages.errors.home}
      </ButtonLink>
    </>
  );
}
