import {
  formatQuantity,
  formatSwissDate,
  IdSchema,
  relativeDays,
  daysBetween,
  type Id,
  type OperationOutput,
} from '@randen/core';
import { Printer } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import {
  isNotFound,
  useBusiness,
  useMoney,
  useQuery,
  useQueryResult,
  useToday,
} from '../../app/hooks';
import { NotFoundPage } from '../../app/NotFoundPage';
import { paths } from '../../app/paths';
import { useDetailed } from '../../app/view';
import { Button } from '../../ui/Button';
import { usePrintAction } from '../../ui/print';
import { PrintNoticeSheet } from '../../ui/PrintButton';
import { Card } from '../../ui/Card';
import { DataTable, type DataTableColumn } from '../../ui/DataTable';
import { ExpiryChip } from '../../ui/badges';
import { KpiGrid, StatTile } from '../../ui/StatTile';
import { Notice } from '../../ui/Notice';
import { PageHeader } from '../../ui/PageHeader';
import { Section } from '../../ui/Section';
import { LabelCard } from './LabelCard';
import { productionMessages } from './messages';
import { labelFileName } from './print-text';

const t = productionMessages;
const NO_RUN: Id = IdSchema.parse('01900000-0000-7000-8000-0000000000fe');

type Detail = OperationOutput<'production.get'>;
type TraceIn = Detail['ins'][number];

/**
 * One production run (pattern H2): what went in, lot by lot, what came out, and the label of the
 * output. The label is the only part that prints.
 */
export function ProductionRunPage() {
  const { productionId } = useParams();
  const parsed = IdSchema.safeParse(productionId);
  const enabled = parsed.success;
  const id = parsed.success ? parsed.data : NO_RUN;
  const money = useMoney();
  const today = useToday();
  const detailed = useDetailed();
  const detail = useQueryResult('production.get', { productionId: id }, { enabled });
  const label = useQuery('production.label', { productionId: id }, { enabled });
  const [params, setParams] = useSearchParams();
  const printRequested = params.get('print') === '1';
  const labelReady = label !== undefined && detail.data?.output !== undefined;
  // The run whose label was printed from the address: the page stays mounted when the run changes.
  const printed = useRef<string | undefined>(undefined);
  const businessName = useBusiness().name;
  // The PDF of the label (ADR-0019), from the same query as the card. Only the app installed on
  // an iPhone or iPad builds it; a browser prints the page itself.
  const buildPdf = useMemo(() => {
    if (label === undefined || !labelReady) {
      return undefined;
    }
    const input = { businessName, label, printedOn: today };
    return () => import('./label-pdf').then((pdf) => pdf.buildLabelPdf(input));
  }, [label, labelReady, businessName, today]);
  const printing = usePrintAction({
    buildPdf,
    fileName:
      label === undefined ? t.label.fileName(t.label.fileFallback, today) : labelFileName(label),
    title: label === undefined ? undefined : t.label.pdfTitle(label.name),
  });
  const { printFromAddress } = printing;
  // In the installed iOS app the share sheet needs a tap: a print the address asked for waits
  // for it, and the page says so (the address forgets the request below).
  const [tapToPrint, setTapToPrint] = useState<string | undefined>(undefined);
  if (tapToPrint !== undefined && tapToPrint !== id) {
    // Another run: its page starts without the hint of the last one.
    setTapToPrint(undefined);
  }
  if (printRequested && printing.mode === 'share' && tapToPrint !== id) {
    setTapToPrint(id);
  }

  // «Etikett drucken» on the result of a production: the label prints as soon as it is on the
  // page, once (StrictMode runs effects twice). The address forgets the request, so a reload
  // does not print again.
  useEffect(() => {
    if (!printRequested || !labelReady || printed.current === id) {
      return;
    }
    printed.current = id;
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('print');
        return next;
      },
      { replace: true },
    );
    printFromAddress();
  }, [printRequested, labelReady, id, setParams, printFromAddress]);

  if (!enabled || (detail.status === 'error' && isNotFound(detail.error))) {
    return <NotFoundPage text={t.runPage.notFoundText} />;
  }
  if (detail.status === 'error') {
    return <NotFoundPage text={t.errors.unknown} />;
  }
  const data = detail.data;
  const title = data?.output?.name ?? data?.production.recipeName ?? t.production.title;
  const ins = data?.ins ?? [];
  // The value of a lot is an evaluation: only under «Erweitert» (ADR-0015).
  const columns: DataTableColumn<TraceIn>[] = [
    {
      key: 'name',
      header: t.runPage.columns.ingredient,
      render: (row) => (
        <span className="block break-words">
          <span className="block font-medium">{row.name}</span>
          <span className="block text-sm text-ink-muted">
            {formatQuantity(row.quantity, row.unit)}
          </span>
        </span>
      ),
    },
    {
      key: 'value',
      header: t.runPage.columns.value,
      align: 'right',
      render: (row) => money.format(row.valueRappen),
    },
    {
      key: 'lot',
      header: t.runPage.columns.lot,
      hideBelow: 'md',
      render: (row) => t.runPage.lotCode(row.lotCode),
    },
    {
      key: 'supplier',
      header: t.runPage.columns.supplier,
      hideBelow: 'lg',
      render: (row) => row.supplierName ?? '–',
    },
    {
      key: 'received',
      header: t.runPage.columns.received,
      hideBelow: 'lg',
      render: (row) => formatSwissDate(row.receivedOn),
    },
  ];

  const shownColumns = detailed ? columns : columns.filter((column) => column.key !== 'value');
  const printButton = (
    <Button variant="primary" icon={Printer} busy={printing.busy} onClick={printing.print}>
      {t.runPage.labelAction}
    </Button>
  );

  return (
    <div className="space-y-8">
      <div className="print:hidden space-y-8">
        <PageHeader
          title={title}
          back={{ to: paths.production(), label: t.runPage.back }}
          actions={labelReady ? printButton : undefined}
        />
        {tapToPrint === id && labelReady ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3">
            <p role="status" className="min-w-0 flex-1 text-ink">
              {t.runPage.tapToPrint}
            </p>
            {printButton}
          </div>
        ) : null}
        {data === undefined ? null : (
          <KpiGrid>
            {detailed ? (
              <StatTile
                label={t.runPage.statCost}
                value={money.format(data.production.costRappen, { currency: false })}
                unit={money.symbol}
              />
            ) : null}
            {detailed ? (
              <StatTile
                label={t.runPage.statPerPortion}
                value={money.format(data.production.costPerPortionRappen, { currency: false })}
                unit={money.symbol}
              />
            ) : null}
            <StatTile label={t.runPage.statPortions} value={String(data.production.portions)} />
            <StatTile
              label={t.runPage.shortagesTitle}
              value={String(data.shortages.length)}
              tone={data.shortages.length > 0 ? 'soon' : 'ok'}
            />
          </KpiGrid>
        )}

        {data === undefined || data.shortages.length === 0 ? null : (
          <Notice tone="soon" title={t.runPage.shortagesTitle}>
            <ul className="space-y-1">
              {data.shortages.map((shortage) => (
                <li key={shortage.articleId}>
                  {shortage.name}: {formatQuantity(shortage.missing, shortage.unit)}
                </li>
              ))}
            </ul>
          </Notice>
        )}

        <Section title={t.runPage.insTitle} hint={t.runPage.insCaption}>
          {data === undefined || ins.length === 0 ? (
            <p className="text-ink-muted">{t.runPage.insEmpty}</p>
          ) : (
            <DataTable
              caption={t.runPage.insTitle}
              hideCaption
              columns={shownColumns}
              rows={ins}
              getRowKey={(row) => row.lotId}
            />
          )}
        </Section>

        <Section title={t.runPage.outTitle}>
          {data?.output === undefined ? (
            <p className="text-ink-muted">{t.runPage.outEmpty}</p>
          ) : (
            <Card>
              <p className="text-lg font-semibold">{data.output.name}</p>
              <p className="mt-1 text-ink-muted">
                {formatQuantity(data.output.quantity, data.output.unit)} ·{' '}
                {t.runPage.remaining(formatQuantity(data.output.remaining, data.output.unit))}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <ExpiryChip
                  expiresOn={data.output.expiresOn}
                  dateKind={data.output.dateKind}
                  today={today}
                />
                <span className="text-ink-muted">{t.runPage.lotCode(data.output.lotCode)}</span>
              </div>
              <p className="mt-2 text-[0.9375rem] text-ink-muted">
                {data.output.areaName ?? ''}
                {data.output.expiresOn === undefined
                  ? ''
                  : ` · ${relativeDays(daysBetween(today, data.output.expiresOn))}`}
              </p>
            </Card>
          )}
        </Section>
      </div>

      {label === undefined || !labelReady ? null : <LabelCard label={label} />}
      <PrintNoticeSheet action={printing} />
    </div>
  );
}
