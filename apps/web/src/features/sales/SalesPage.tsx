import { addDays, rappen } from '@randen/core';
import { ChartColumn, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { errorText, useMoney, useQueryResult, useToday } from '../../app/hooks';
import { paths } from '../../app/paths';
import { Button, ButtonLink } from '../../ui/Button';
import { EmptyState } from '../../ui/EmptyState';
import { GroupedList, ListRow } from '../../ui/GroupedList';
import { Notice } from '../../ui/Notice';
import { PageHeader } from '../../ui/PageHeader';
import { Section } from '../../ui/Section';
import { SaleSheet } from './SaleSheet';
import { salesMessages as t } from './messages';
import { dayText, parseDay } from './shared';
import type { SaleView } from '@randen/core';

const ARROW =
  'inline-flex size-11 items-center justify-center rounded-xl text-accent-700 hover:bg-accent-50 disabled:text-ink-muted disabled:hover:bg-transparent';

/**
 * «Verkäufe erfassen»: the sales of one day, newest day first in mind but one at a time. The day
 * is kept in the address, «‹» and «›» step through the days, a row opens the sale in a sheet. A
 * sale is revenue, never a consumption: the stock does not change (ADR-0037).
 */
export function SalesPage() {
  const today = useToday();
  const money = useMoney();
  const [params, setParams] = useSearchParams();
  const day = parseDay(params.get('day'), today);
  const result = useQueryResult('sales.day', { day });
  const [editing, setEditing] = useState<SaleView | 'new' | null>(null);

  const go = (next: string) => {
    setParams(
      (current) => {
        const following = new URLSearchParams(current);
        following.set('day', next);
        return following;
      },
      { replace: true },
    );
  };

  // The empty day carries the one «add» action itself; the header takes it over with the first sale.
  const emptyDay = result.data !== undefined && result.data.sales.length === 0;
  const header = (
    <PageHeader
      title={t.title}
      back={{ to: paths.numbers(), label: t.back }}
      actions={
        emptyDay ? undefined : (
          <Button
            icon={Plus}
            onClick={() => {
              setEditing('new');
            }}
          >
            {t.day.add}
          </Button>
        )
      }
    />
  );
  const sheet =
    editing === null ? null : (
      <SaleSheet
        key={editing === 'new' ? 'new' : editing.id}
        sale={editing === 'new' ? undefined : editing}
        day={day}
        onClose={() => {
          setEditing(null);
        }}
      />
    );

  return (
    <>
      {header}
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            className={ARROW}
            aria-label={t.day.previous}
            onClick={() => {
              go(addDays(day, -1));
            }}
          >
            <ChevronLeft aria-hidden className="size-6" />
          </button>
          <div className="text-center">
            <p className="text-lg font-semibold" aria-live="polite">
              {dayText(day)}
            </p>
            {day === today ? null : (
              <button
                type="button"
                className="inline-flex min-h-11 items-center rounded-lg px-2 font-semibold text-accent-700"
                onClick={() => {
                  go(today);
                }}
              >
                {t.day.today}
              </button>
            )}
          </div>
          <button
            type="button"
            className={ARROW}
            aria-label={t.day.next}
            disabled={day >= today}
            onClick={() => {
              go(addDays(day, 1));
            }}
          >
            <ChevronRight aria-hidden className="size-6" />
          </button>
        </div>
        {result.status === 'error' ? (
          <Notice tone="danger">{`${t.errorTitle} ${errorText(result.error)}`}</Notice>
        ) : result.data === undefined ? null : result.data.sales.length === 0 ? (
          <EmptyState
            icon={ChartColumn}
            title={t.day.empty.title}
            text={t.day.empty.text}
            action={
              <Button
                onClick={() => {
                  setEditing('new');
                }}
              >
                {t.day.add}
              </Button>
            }
          />
        ) : (
          <>
            <Section title={t.day.total} titleStyle="group">
              <p className="px-4 text-2xl leading-snug font-semibold text-ink">
                {t.day.totalText(
                  result.data.totals.count,
                  money.format(rappen(result.data.totals.grossRappen)),
                )}
              </p>
            </Section>
            <Section title={t.day.list} titleStyle="group">
              <GroupedList label={t.day.list}>
                {result.data.sales.map((sale) => (
                  <ListRow
                    key={sale.id}
                    title={sale.name === '' ? t.margins.unknownDish : sale.name}
                    subtitle={t.day.line(sale.portions, money.format(sale.unitPriceRappen))}
                    trailing={money.format(sale.grossRappen)}
                    onClick={() => {
                      setEditing(sale);
                    }}
                  />
                ))}
              </GroupedList>
            </Section>
            <p>
              <ButtonLink to={paths.margins()} variant="secondary">
                {t.day.margins}
              </ButtonLink>
            </p>
          </>
        )}
      </div>
      {sheet}
    </>
  );
}
