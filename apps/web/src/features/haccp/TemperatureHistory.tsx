import { addDays, type LocalDate } from '@randen/core';
import { useDetailed } from '../../app/view';
import { Card } from '../../ui/Card';
import { RangeChart } from '../../ui/charts';
import { DataTable, type DataTableColumn } from '../../ui/DataTable';
import { StatusChip } from '../../ui/StatusChip';
import { haccpMessages as t } from './messages';
import { areaName, clockText, dayText, degrees, kindText, rangeText, resultText } from './shared';
import type { LogRow, ListView, SeriesRow } from './types';

interface TemperatureHistoryProps {
  list: ListView;
  /** The address of a reading, to open it. */
  hrefOf: (logId: string) => string;
}

/**
 * «Verlauf» of the period: the chart of each area (only in «Erweitert», the detailed view), then
 * the log, newest first. A row opens the reading; out of range is said in words.
 */
export function TemperatureHistory({ list, hrefOf }: TemperatureHistoryProps) {
  const detailed = useDetailed();
  if (list.logs.length === 0) {
    return <p className="text-ink-muted">{t.temperatures.empty}</p>;
  }
  return (
    <div className="space-y-6">
      {detailed
        ? list.series.map((series) => (
            <Card key={series.areaId}>
              <h3 className="text-lg font-semibold">
                {t.temperatures.chart.title(areaName(series))}
              </h3>
              <div className="mt-3">
                <SeriesChart series={series} from={list.from} to={list.to} />
              </div>
            </Card>
          ))
        : null}
      <DataTable<LogRow>
        caption={t.temperatures.table.caption}
        hideCaption
        listBelow="md"
        rows={list.logs}
        getRowKey={(row) => row.id}
        rowLink={(row) => hrefOf(row.id)}
        columns={columnsOf()}
      />
    </div>
  );
}

function columnsOf(): DataTableColumn<LogRow>[] {
  const f = t.temperatures.table;
  return [
    {
      key: 'when',
      header: f.when,
      render: (row) => `${dayText(row.on)} ${clockText(row.measuredAt)}`,
    },
    {
      key: 'what',
      header: f.what,
      render: (row) => row.areaName ?? row.label ?? kindText(row.kind),
    },
    {
      key: 'value',
      header: f.value,
      align: 'right',
      render: (row) => degrees(row.deciC),
    },
    {
      key: 'result',
      header: f.result,
      render: (row) => (
        <StatusChip tone={row.ok ? 'ok' : 'danger'} size="sm">
          {resultText(row.ok)}
        </StatusChip>
      ),
    },
    {
      key: 'range',
      header: f.range,
      hideBelow: 'md',
      render: (row) => rangeText(row.minDeciC, row.maxDeciC) ?? t.results.noLimit,
    },
    {
      key: 'action',
      header: f.action,
      hideBelow: 'lg',
      render: (row) => row.action ?? '',
    },
    {
      key: 'who',
      header: f.who,
      hideBelow: 'md',
      render: (row) => row.measuredByName,
    },
  ];
}

/**
 * One chart per area: the warmest and the coolest reading of each day of the period against the
 * range of the area (TD-46). A day without a reading stays a gap, a freezer goes below zero.
 */
function SeriesChart({ series, from, to }: { series: SeriesRow; from: LocalDate; to: LocalDate }) {
  const range = rangeText(series.minDeciC, series.maxDeciC) ?? t.temperatures.chart.noRange;
  const byDay = new Map(series.points.map((point) => [point.on, point] as const));
  const days: LocalDate[] = [];
  for (let on = from; on <= to; on = addDays(on, 1)) {
    days.push(on);
  }
  return (
    <RangeChart
      summary={t.temperatures.chart.summary(areaName(series), range)}
      categoryLabel={t.temperatures.chart.day}
      valueLabel={t.temperatures.chart.warmest}
      lowLabel={t.temperatures.chart.coolest}
      bandMin={series.minDeciC}
      bandMax={series.maxDeciC}
      bandLabel={t.temperatures.chart.band}
      missingText={t.temperatures.chart.missing}
      data={days.map((on) => ({
        label: `${on.slice(8, 10)}.${on.slice(5, 7)}.`,
        high: byDay.get(on)?.highestDeciC,
        low: byDay.get(on)?.lowestDeciC,
      }))}
      formatValue={degrees}
    />
  );
}
