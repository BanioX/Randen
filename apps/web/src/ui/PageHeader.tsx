import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { useDocumentTitle } from '../app/document-title';
import { BackLink } from './BackLink';

/** How many actions the header holds; a fragment of buttons counts its buttons. */
function countActions(actions: ReactNode): number {
  const items = Children.toArray(actions);
  const only = items[0];
  if (
    items.length === 1 &&
    isValidElement<{ children?: ReactNode }>(only) &&
    only.type === Fragment
  ) {
    return countActions(only.props.children);
  }
  return items.length;
}

interface PageHeaderProps {
  title: string;
  /** One quiet line under the title: what the page is for, or where its numbers stand. */
  subtitle?: ReactNode | undefined;
  /** The page this one was opened from: «‹ Lager». */
  back?: { to: string; label: string } | undefined;
  /** Buttons of the page: beside the title from tablet width, under it on the phone. */
  actions?: ReactNode | undefined;
  /** `2` only where a page shows a second header, such as the style guide. */
  level?: 1 | 2 | undefined;
  /**
   * The title of the window or tab, as «<Titel> · <App>». Default: `title`; `null` for the name of
   * the app alone («Heute»). A second header (`level` 2) never sets it.
   */
  windowTitle?: string | null | undefined;
}

/**
 * The top of every page: where you came from, the large title, and what you can do here.
 * No brand bar above it; the title leads.
 */
export function PageHeader({
  title,
  subtitle,
  back,
  actions,
  level = 1,
  windowTitle,
}: PageHeaderProps) {
  useDocumentTitle(level === 1 && (windowTitle === undefined ? title : windowTitle));
  const Heading = level === 1 ? 'h1' : 'h2';
  return (
    <header className="mb-6">
      {back === undefined ? null : <BackLink to={back.to} label={back.label} />}
      <div className="md:flex md:items-end md:justify-between md:gap-6">
        <div className="min-w-0">
          <Heading className="large-title hyphens-calm break-words">{title}</Heading>
          {subtitle === undefined ? null : <p className="mt-1 text-ink-muted">{subtitle}</p>}
        </div>
        {actions === undefined ? null : (
          <div
            className={
              countActions(actions) >= 2
                ? // Buttons never print. Two or more: equal-width cells on the phone, as on the tablet they sit in a row.
                  'mt-4 grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2 print:hidden md:mt-0 md:flex md:shrink-0 md:flex-wrap md:justify-end [&>*]:w-full md:[&>*]:w-auto'
                : 'mt-4 flex flex-wrap gap-2 print:hidden md:mt-0 md:shrink-0 md:justify-end'
            }
          >
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
