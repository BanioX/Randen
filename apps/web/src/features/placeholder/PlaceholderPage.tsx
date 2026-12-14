import { House } from 'lucide-react';
import type { ReactNode } from 'react';
import { messages } from '../../app/messages';
import { paths } from '../../app/paths';
import { ButtonLink } from '../../ui/Button';
import { PageHeader } from '../../ui/PageHeader';

/**
 * Stands in for an area until its module lands, so the whole navigation works from day one:
 * the page header, one calm sentence, and the one way back to «Heute».
 */
export function PlaceholderPage({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <>
      <PageHeader title={title} subtitle={messages.placeholder.text} />
      <div className="space-y-4">
        {children}
        <ButtonLink to={paths.cockpit()} icon={House} variant="secondary">
          {messages.errors.home}
        </ButtonLink>
      </div>
    </>
  );
}
