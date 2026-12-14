import {
  formatDecimal,
  formatPercent,
  rappen,
  type DishMargin,
  type SalesMargins,
} from '@randen/core';
import { ChartColumn } from 'lucide-react';
import { Link } from 'react-router';
import { errorText, useMoney, useQueryResult, useToday } from '../../app/hooks';
import { paths } from '../../app/paths';
import { useDetailed } from '../../app/view';
import { ButtonLink } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { DataTable, type DataTableColumn } from '../../ui/DataTable';
import { EmptyState } from '../../ui/EmptyState';
import { Notice } from '../../ui/Notice';
import { PageHeader } from '../../ui/PageHeader';
import { PeriodSwitch, usePeriod } from './PeriodSwitch';
import { salesMessages as t } from './messages';
import { periodRange } from './shared';

type Money = ReturnType<typeof useMoney>;

const LINK =
  'inline-flex min-h-11 items-center rounded-lg font-semibold text-accent-700 hover:underline';

/**
 * «Margen»: the contribution margin («Deckungsbeitrag») per dish from the costing and the sales
 * of a period. A dish whose cost is incomplete shows its revenue and what is missing («Ohne
 * Preis für …»), never a margin (ADR-0008).
 */
export function MarginsPage() {
  const today = useToday();
  const detailed = useDetailed();
  const [period, setPeriod] = usePeriod();
  const result = useQueryResult('sales.margins', periodRange(period, today));
  const money = useMoney();
  return (
    <>
      <PageHeader title={t.margins.title} back={{ to: paths.numbers(), label: t.back }} />
      <div className="space-y-6">
        <PeriodSwitch period={period} onChange={setPeriod} />
        {result.status === 'error' ? (
          <Notice tone="danger">{`${t.errorTitle} ${errorText(result.error)}`}</Notice>
        ) : result.data === undefined ? null : result.data.dishes.length === 0 &&
          result.data.withoutDish.count === 0 ? (
          <EmptyState
            icon={ChartColumn}
            title={t.margins.empty.title}
            text={t.margins.empty.text}
            action={
              <ButtonLink to={paths.sales()} variant="primary">
                {t.margins.empty.action}
              </ButtonLink>
            }
          />
        ) : (
          <MarginsView margins={result.data} money={money} detailed={detailed} />
        )}
      </div>
    </>
  );
}

/** What the cost of a dish lacks, in words: «Ohne Preis für Rösti-Mischung». */
function lack(dish: DishMargin): string | undefined {
  if (dish.missingPrices.length > 0) {
    return t.margins.noPrice(dish.missingPrices.map((missing) => missing.name).join(', '));
  }
  return dish.noIngredients ? t.margins.noIngredients : undefined;
}

function columns(money: Money): DataTableColumn<DishMargin>[] {
  const amount = (value: number | undefined) =>
    value === undefined ? '–' : money.format(rappen(value));
  return [
    {
      key: 'dish',
      header: t.margins.dish,
      render: (row) => (
        <>
          <span className="block">{row.name === '' ? t.margins.unknownDish : row.name}</span>
          {lack(row) === undefined ? null : (
            <span className="block text-sm text-ink-muted">{lack(row)}</span>
          )}
        </>
      ),
    },
    {
      key: 'portions',
      header: t.margins.portions,
      align: 'right',
      hideBelow: 'md',
      render: (row) => formatDecimal(row.portions, { digits: 3 }),
    },
    {
      key: 'revenue',
      header: t.margins.revenue,
      align: 'right',
      render: (row) => money.format(row.netRevenueRappen),
    },
    {
      key: 'cost',
      header: t.margins.cost,
      align: 'right',
      hideBelow: 'md',
      render: (row) => amount(row.costRappen),
    },
    {
      key: 'margin',
      header: t.margins.margin,
      align: 'right',
      render: (row) => amount(row.marginRappen),
    },
    {
      key: 'share',
      header: t.margins.share,
      align: 'right',
      hideBelow: 'lg',
      render: (row) =>
        row.foodCostBps === undefined ? '–' : formatPercent(row.foodCostBps, { digits: 0 }),
    },
  ];
}

function MarginsView({
  margins,
  money,
  detailed,
}: {
  margins: SalesMargins;
  money: Money;
  detailed: boolean;
}) {
  const { totals, withoutDish } = margins;
  return (
    <div className="space-y-6">
      <p className="text-2xl leading-snug font-semibold text-ink">
        {t.margins.lead(money.format(totals.netRevenueRappen))}
      </p>
      {totals.incompleteDishes > 0 ? (
        <Notice
          tone="soon"
          variant="row"
          action={
            <Link to={paths.articles()} className={LINK}>
              {t.margins.incompleteAction}
            </Link>
          }
        >
          {t.margins.incomplete(totals.incompleteDishes)}
        </Notice>
      ) : null}
      <Card padding="compact">
        <DataTable
          caption={t.margins.table}
          hideCaption
          listBelow="md"
          columns={columns(money)}
          rows={margins.dishes}
          getRowKey={(row) => row.recipeId}
          footer={{
            dish: t.margins.totals,
            revenue: money.format(totals.complete.netRevenueRappen),
            cost: money.format(totals.complete.costRappen),
            margin: money.format(totals.complete.marginRappen),
          }}
        />
      </Card>
      {withoutDish.count > 0 ? (
        <p className="text-ink-muted">
          {t.margins.withoutDish(withoutDish.count, money.format(withoutDish.netRevenueRappen))}
        </p>
      ) : null}
      {detailed ? (
        <p>
          <Link to={paths.menuEngineering()} className={LINK}>
            {t.margins.engineering}
          </Link>
        </p>
      ) : null}
    </div>
  );
}
