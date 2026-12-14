import {
  formatDecimal,
  menuClassAdvice,
  menuClassLabel,
  type MenuEngineering,
  type MenuEngineeringItem,
} from '@randen/core';
import { ChartColumn } from 'lucide-react';
import { errorText, useMoney, useQueryResult, useToday } from '../../app/hooks';
import { paths } from '../../app/paths';
import { useDetailed } from '../../app/view';
import { ButtonLink } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { DataTable, type DataTableColumn } from '../../ui/DataTable';
import { EmptyState } from '../../ui/EmptyState';
import { Notice } from '../../ui/Notice';
import { PageHeader } from '../../ui/PageHeader';
import { StatusChip } from '../../ui/StatusChip';
import type { Tone } from '../../ui/tones';
import { PeriodSwitch, usePeriod } from './PeriodSwitch';
import { salesMessages as t } from './messages';
import { periodRange } from './shared';

const TONES: Record<MenuEngineeringItem['menuClass'], Tone> = {
  star: 'ok',
  plowhorse: 'soon',
  puzzle: 'accent',
  dog: 'neutral',
};

const percent = (bps: number) => `${formatDecimal(bps / 100, { digits: 1 })} %`;

/**
 * «Menu-Engineering»: every dish sold, placed by how often it sells and what one portion earns.
 * An evaluation, so only the view «Erweitert» shows it (ADR-0015); without it the page says so
 * calmly. Dishes whose cost is incomplete are named, not placed (ADR-0008).
 */
export function MenuEngineeringPage() {
  const detailed = useDetailed();
  const today = useToday();
  const [period, setPeriod] = usePeriod();
  const result = useQueryResult('sales.menuEngineering', periodRange(period, today), {
    enabled: detailed,
  });
  return (
    <>
      <PageHeader title={t.engineering.title} back={{ to: paths.numbers(), label: t.back }} />
      {detailed ? (
        <div className="space-y-6">
          <PeriodSwitch period={period} onChange={setPeriod} />
          {result.status === 'error' ? (
            <Notice tone="danger">{`${t.errorTitle} ${errorText(result.error)}`}</Notice>
          ) : result.data === undefined ? null : result.data.items.length === 0 ? (
            <EmptyState
              icon={ChartColumn}
              title={t.engineering.empty.title}
              text={
                result.data.withoutCost.length > 0
                  ? `${t.engineering.empty.text} ${t.engineering.without(withoutNames(result.data))}`
                  : t.engineering.empty.text
              }
              action={
                <ButtonLink to={paths.sales()} variant="primary">
                  {t.engineering.empty.action}
                </ButtonLink>
              }
            />
          ) : (
            <EngineeringView data={result.data} />
          )}
        </div>
      ) : (
        <Notice
          tone="info"
          title={t.engineering.detailedOnly.title}
          action={
            <ButtonLink to={paths.settings()} variant="secondary" size="sm">
              {t.engineering.detailedOnly.action}
            </ButtonLink>
          }
        >
          {t.engineering.detailedOnly.text}
        </Notice>
      )}
    </>
  );
}

const withoutNames = (data: MenuEngineering) =>
  data.withoutCost.map((dish) => (dish.name === '' ? t.margins.unknownDish : dish.name)).join(', ');

function EngineeringView({ data }: { data: MenuEngineering }) {
  const money = useMoney();
  const columns: DataTableColumn<MenuEngineeringItem>[] = [
    { key: 'dish', header: t.engineering.dish, render: (row) => row.name },
    {
      key: 'kind',
      header: t.engineering.kind,
      render: (row) => (
        <StatusChip tone={TONES[row.menuClass]}>{menuClassLabel(row.menuClass)}</StatusChip>
      ),
    },
    {
      key: 'portions',
      header: t.engineering.portions,
      align: 'right',
      hideBelow: 'md',
      render: (row) => formatDecimal(row.portions, { digits: 3 }),
    },
    {
      key: 'share',
      header: t.engineering.share,
      align: 'right',
      hideBelow: 'md',
      render: (row) => percent(row.shareBps),
    },
    {
      key: 'margin',
      header: t.engineering.margin,
      align: 'right',
      render: (row) => money.format(row.marginRappen),
    },
    {
      key: 'advice',
      header: t.engineering.advice,
      hideBelow: 'lg',
      render: (row) => menuClassAdvice(row.menuClass),
    },
  ];
  return (
    <div className="space-y-6">
      <p className="text-2xl leading-snug font-semibold text-ink">
        {t.engineering.lead(data.items.length, formatDecimal(data.totalSold, { digits: 3 }))}
      </p>
      <p className="text-ink-muted">
        {t.engineering.rule(
          percent(data.popularityThresholdBps),
          money.format(data.averageMarginRappen),
        )}
      </p>
      <Card padding="compact">
        <DataTable
          caption={t.engineering.table}
          hideCaption
          listBelow="md"
          columns={columns}
          rows={data.items}
          getRowKey={(row) => row.recipeId}
        />
      </Card>
      {data.withoutCost.length > 0 ? (
        <Notice tone="soon" variant="row">
          {t.engineering.without(withoutNames(data))}
        </Notice>
      ) : null}
    </div>
  );
}
