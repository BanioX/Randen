import { House } from 'lucide-react';
import { ButtonLink } from '../ui/Button';
import { PageHeader } from '../ui/PageHeader';
import { messages } from './messages';
import { paths } from './paths';

/**
 * An address that leads nowhere, or a row that was deleted (docs/regeln.md H2): the page header
 * names it, one sentence says what happened, and one action leads back to «Heute».
 */
export function NotFoundPage({ text = messages.errors.notFoundText }: { text?: string }) {
  return (
    <>
      <PageHeader title={messages.errors.notFoundTitle} subtitle={text} />
      <ButtonLink to={paths.cockpit()} icon={House}>
        {messages.errors.home}
      </ButtonLink>
    </>
  );
}
