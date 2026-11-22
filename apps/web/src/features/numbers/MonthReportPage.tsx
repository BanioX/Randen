import { formatSwissDate, type LocalDate, type MonthReport, type YearMonth } from '@randen/core';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { errorText, useMoney, useQueryResult, useToday } from '../../app/hooks';
import { paths } from '../../app/paths';
import { PrintButton } from '../../ui/PrintButton';
import { DataTable, type DataTableColumn } from '../../ui/DataTable';
import { Notice } from '../../ui/Notice';
import { PageHeader } from '../../ui/PageHeader';
import { Section } from '../../ui/Section';
import { MonthSwitch } from './parts';
import { numbersMessages as t } from './messages';
import {
  monthReportFigures,
  type DishLine,
  type MonthReportFigures,
  type Pair,
} from './report-figures';
import { monthOf, parseMonth, shiftMonth } from './shared';

/**
 * The month report (docs/regeln.md H5, print): business and month, the cost of goods against the
 * revenue, the purchases against the budget, the write-offs in francs and kilograms, the count,
 * the stock, the break-even, the best and the weakest dishes, on white paper with hairlines. The
 * page on the screen has the month and the print button; the print has no navigation (AppShell).
 * In the app installed on an iPhone or iPad the button shares the same report as a PDF
 * (ADR-0019), built from the same figures (`report-figures.ts`).
 */
export function MonthReportPage() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const month = parseMonth(params.get('month'), monthOf(today));
  const result = useQueryResult('numbers.monthReport', { month });
  const money = useMoney();
  const report = result.data;

  // The PDF of the report (ADR-0019), from the same query as the page. Only the app installed on
  // an iPhone or iPad builds it; a browser prints the page itself.
  const buildPdf = useMemo(() => {
    if (report === undefined) {
      return undefined;
    }
    const input = { report, money, printedOn: today };
    return () => import('./report-pdf').then((pdf) => pdf.buildMonthReportPdf(input));
  }, [report, money, today]);
  // Named after the month the data holds, so name and content agree while another month loads.
  const pdfMonth = report?.month ?? month;
  const pdf = useMemo(
    () => ({ buildPdf, fileName: t.report.fileName(pdfMonth), title: t.report.title }),
    [buildPdf, pdfMonth],
  );

  const go = (next: YearMonth) => {
    setParams(
      (current) => {
        const following = new URLSearchParams(current);
        following.set('month', next);
        return following;
      },
      { replace: true },
    );
  };

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          title={t.report.title}
          back={{ to: paths.numbers(), label: t.report.back }}
          actions={<PrintButton variant="secondary" label={t.report.print} pdf={pdf} />}
        />
        <div className="mt-6">
          <MonthSwitch
            month={month}
            previousTo={shiftMonth(month, -1)}
            nextTo={shiftMonth(month, 1)}
            onMonth={go}
          />
        </div>
      </div>
      {result.status === 'error' ? (
        <Notice tone="danger">{`${t.errorTitle} ${errorText(result.error)}`}</Notice>
      ) : report === undefined ? null : (
        <Report report={report} figures={monthReportFigures(report, money)} printedOn={today} />
      )}
    </>
  );
}

/** `printedOn` is the day of printing (today), not the last day of the month the report covers. */
function Report({
  report,
  figures,
  printedOn,
}: {
  report: MonthReport;
  figures: MonthReportFigures;
  printedOn: LocalDate;
}) {
  const { dishes } = figures;
  return (
    <article className="mt-6 space-y-8 print:mt-0 print:space-y-6 print:text-black">
      <header className="hidden space-y-1 border-b border-line pb-3 print:block print:border-black">
        <p className="text-sm text-ink-muted print:text-black">{report.businessName}</p>
        <h2 className="text-2xl font-semibold print:text-black">{figures.heading}</h2>
        <p className="text-sm text-ink-muted print:text-black">
          {t.report.printedOn(formatSwissDate(printedOn))}
        </p>
      </header>

      <Section
        title={t.report.sections.costs}
        titleStyle="group"
        className="print:break-inside-avoid"
      >
        <Pairs rows={figures.costs} />
      </Section>

      <Section
        title={t.report.sections.budget}
        titleStyle="group"
        className="print:break-inside-avoid"
      >
        <Pairs rows={figures.budget} />
      </Section>

      <Section
        title={t.report.sections.waste}
        titleStyle="group"
        className="print:break-inside-avoid"
      >
        <Table
          caption={t.report.sections.waste}
          hideCaption
          rows={figures.waste.rows}
          columns={[
            { key: 'kind', header: t.report.rows.kind, render: (row) => row.kind },
            {
              key: 'weight',
              header: t.report.rows.weight,
              align: 'right',
              render: (row) => row.weight,
            },
            {
              key: 'amount',
              header: t.report.rows.amount,
              align: 'right',
              render: (row) => row.amount,
            },
          ]}
        />
        <p className="mt-2 text-sm text-ink-muted print:text-black">{figures.waste.total}</p>
      </Section>

      <Section
        title={t.report.sections.count}
        titleStyle="group"
        className="print:break-inside-avoid"
      >
        <Pairs rows={figures.count} />
      </Section>

      <Section
        title={t.report.sections.stock}
        titleStyle="group"
        className="print:break-inside-avoid"
      >
        <Pairs rows={figures.stock} />
      </Section>

      <Section
        title={t.report.sections.breakEven}
        titleStyle="group"
        className="print:break-inside-avoid"
      >
        <Pairs rows={figures.breakEven} />
      </Section>

      <Section
        title={t.report.sections.dishes}
        titleStyle="group"
        className="print:break-inside-avoid"
      >
        {dishes.best.length === 0 ? (
          <p className="text-ink-muted print:text-black">{t.report.emptyDishes}</p>
        ) : (
          <div className="space-y-4">
            <DishTable caption={t.report.rows.best} rows={dishes.best} />
            {dishes.weakest.length === 0 ? null : (
              <DishTable caption={t.report.rows.weakest} rows={dishes.weakest} />
            )}
          </div>
        )}
      </Section>

      {figures.meals === undefined ? null : (
        <Section
          title={t.report.sections.meals}
          titleStyle="group"
          className="print:break-inside-avoid"
        >
          <Pairs rows={figures.meals} />
        </Section>
      )}

      <Section
        title={t.report.sections.gaps}
        titleStyle="group"
        className="print:break-inside-avoid"
      >
        <ul className="space-y-1 text-sm print:text-black">
          {figures.gaps.map((gap) => (
            <li key={gap}>{gap}</li>
          ))}
        </ul>
      </Section>
    </article>
  );
}

/** Two columns, label and figure, with hairlines: the look of a printed account. */
function Pairs({ rows }: { rows: readonly Pair[] }) {
  return (
    <table className="w-full border-collapse text-left text-[15px] print:text-black">
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label} className="border-b border-line print:border-black">
            <th scope="row" className="py-2 pr-4 font-normal">
              {label}
            </th>
            <td className="py-2 text-right font-semibold tabular-nums">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Table<Row extends { key: string }>({
  caption,
  rows,
  columns,
  hideCaption = false,
}: {
  caption: string;
  rows: readonly Row[];
  columns: DataTableColumn<Row>[];
  hideCaption?: boolean;
}) {
  return (
    <DataTable
      caption={caption}
      hideCaption={hideCaption}
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.key}
    />
  );
}

function DishTable({ caption, rows }: { caption: string; rows: readonly DishLine[] }) {
  return (
    <Table
      caption={caption}
      rows={rows}
      columns={[
        { key: 'dish', header: t.report.rows.dish, render: (row) => row.name },
        {
          key: 'portions',
          header: t.report.rows.portions,
          align: 'right',
          render: (row) => row.portions,
        },
        {
          key: 'contribution',
          header: t.report.rows.contributionAmount,
          align: 'right',
          render: (row) => row.contribution,
        },
      ]}
    />
  );
}
