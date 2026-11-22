import type { LocalDate, MonthReport } from '@randen/core';
import type { jsPDF } from 'jspdf';
import type { Money } from '../../app/money-format';
import { createPdf } from '../../ui/pdf/create';
import {
  BOTTOM,
  CONTENT_WIDTH,
  footers,
  heading,
  lineHeight,
  measure,
  PAGE,
  paragraph,
  PDF_COLOR,
  room,
  rule,
  startFlow,
  table,
  textHeight,
  titleBlock,
  TOP,
  wrap,
  write,
  type Flow,
  type TableColumn,
  type TextStyle,
} from '../../ui/pdf/kit';
import { numbersMessages } from './messages';
import {
  monthReportFigures,
  type DishLine,
  type MonthReportFigures,
  type Pair,
  type WasteLine,
} from './report-figures';

const t = numbersMessages.report;

/**
 * What the month report prints, from the page's own query (`numbers.monthReport`): the page and
 * the PDF read the same figures (`monthReportFigures`), so they always agree (ADR-0019).
 */
export interface MonthReportPdfInput {
  report: MonthReport;
  money: Money;
  /** The Swiss calendar day of printing (today), not the last day of the month. */
  printedOn: LocalDate;
}

const LABEL: TextStyle = { size: 10, color: PDF_COLOR.ink };
const VALUE: TextStyle = { size: 10, color: PDF_COLOR.ink, bold: true };
const CAPTION: TextStyle = { size: 9, color: PDF_COLOR.ink, bold: true };
const NOTE: TextStyle = { size: 9.5, color: PDF_COLOR.muted };
const TABLE_SIZE = 9.5;
/** Space above and below the text of a line of the account. */
const PAD = 1.8;
/** Space between two sections. */
const SECTION_GAP = 6;
/** A section taller than this may start low on a page; it runs on, row by row. */
const MAX_KEEP = BOTTOM - TOP - 40;

/**
 * The lines of an account: the label on the left, the figure on the right in bold, a hairline
 * below each, as `Pairs` on the page. The kit's table always draws a head row; the page has
 * none here, so the account is drawn here. Returns the height; with `draw: false` it measures.
 */
function pairs(flow: Flow, rows: readonly Pair[], draw = true): number {
  const { doc } = flow;
  let height = 0;
  for (const [label, value] of rows) {
    const valueWidth = Math.min(measure(doc, value, VALUE), CONTENT_WIDTH * 0.45);
    const labels = wrap(doc, label, CONTENT_WIDTH - valueWidth - 4, LABEL);
    const rowHeight = Math.max(1, labels.length) * lineHeight(LABEL) + 2 * PAD;
    height += rowHeight;
    if (!draw) {
      continue;
    }
    room(flow, rowHeight);
    labels.forEach((line, index) => {
      write(doc, line, PAGE.margin, flow.y + PAD + index * lineHeight(LABEL), {
        ...LABEL,
        baseline: 'top',
      });
    });
    write(
      doc,
      value,
      PAGE.width - PAGE.margin,
      flow.y + PAD,
      { ...VALUE, align: 'right', baseline: 'top' },
      CONTENT_WIDTH * 0.45,
    );
    flow.y += rowHeight;
    rule(doc, flow.y);
  }
  return height;
}

/** About how tall a kit table of single-line rows is: its head row and its rows. */
function tableHeight(count: number): number {
  const head = lineHeight({ size: TABLE_SIZE - 1, color: PDF_COLOR.muted }) + 3.2;
  return head + count * (lineHeight({ size: TABLE_SIZE, color: PDF_COLOR.ink }) + 3.2);
}

/**
 * A section of the report: its heading, kept together with its content (`break-inside: avoid`
 * on the printed page) as far as a page holds it.
 */
function section(flow: Flow, title: string, height: number, draw: () => void): void {
  heading(flow, title, Math.min(height, MAX_KEEP) + 1.5);
  draw();
  flow.y += SECTION_GAP;
}

const WASTE_COLUMNS: readonly TableColumn<WasteLine>[] = [
  { header: t.rows.kind, width: 2, text: (row) => row.kind },
  { header: t.rows.weight, width: 2, align: 'right', text: (row) => row.weight },
  { header: t.rows.amount, width: 1.4, align: 'right', text: (row) => row.amount },
];

const DISH_COLUMNS: readonly TableColumn<DishLine>[] = [
  { header: t.rows.dish, width: 3.4, text: (row) => row.name },
  { header: t.rows.portions, width: 1, align: 'right', text: (row) => row.portions },
  {
    header: t.rows.contributionAmount,
    width: 1.4,
    align: 'right',
    text: (row) => row.contribution,
  },
];

/** The best or the weakest dishes: a caption, as on the page, and the table. */
function dishTable(flow: Flow, caption: string, rows: readonly DishLine[]): void {
  room(flow, lineHeight(CAPTION) + 1 + tableHeight(Math.min(rows.length, 2)));
  write(flow.doc, caption, PAGE.margin, flow.y, { ...CAPTION, baseline: 'top' });
  flow.y += lineHeight(CAPTION) + 1;
  table(flow, DISH_COLUMNS, rows, { size: TABLE_SIZE });
}

function dishesHeight(figures: MonthReportFigures): number {
  const { best, weakest } = figures.dishes;
  if (best.length === 0) {
    return lineHeight(LABEL);
  }
  const caption = lineHeight(CAPTION) + 1;
  return (
    caption +
    tableHeight(best.length) +
    (weakest.length === 0 ? 0 : 4 + caption + tableHeight(weakest.length))
  );
}

/** Draws the month report onto `doc`: what the printed report holds, light colours only. */
export function drawMonthReport(doc: jsPDF, input: MonthReportPdfInput): void {
  const { report } = input;
  const figures = monthReportFigures(report, input.money);
  const flow = startFlow(doc);
  titleBlock(flow, { kicker: report.businessName, title: figures.heading });

  const accounts: readonly [string, readonly Pair[]][] = [
    [t.sections.costs, figures.costs],
    [t.sections.budget, figures.budget],
  ];
  for (const [title, rows] of accounts) {
    section(flow, title, pairs(flow, rows, false), () => pairs(flow, rows));
  }

  const totalHeight = 2 + textHeight(doc, figures.waste.total, CONTENT_WIDTH, NOTE);
  section(flow, t.sections.waste, tableHeight(figures.waste.rows.length) + totalHeight, () => {
    table(flow, WASTE_COLUMNS, figures.waste.rows, { size: TABLE_SIZE });
    flow.y += 2;
    paragraph(flow, figures.waste.total, NOTE);
  });

  const more: readonly [string, readonly Pair[]][] = [
    [t.sections.count, figures.count],
    [t.sections.stock, figures.stock],
    [t.sections.breakEven, figures.breakEven],
  ];
  for (const [title, rows] of more) {
    section(flow, title, pairs(flow, rows, false), () => pairs(flow, rows));
  }

  section(flow, t.sections.dishes, dishesHeight(figures), () => {
    const { best, weakest } = figures.dishes;
    if (best.length === 0) {
      paragraph(flow, t.emptyDishes, LABEL);
      return;
    }
    dishTable(flow, t.rows.best, best);
    if (weakest.length > 0) {
      flow.y += 4;
      dishTable(flow, t.rows.weakest, weakest);
    }
  });

  const meals = figures.meals;
  if (meals !== undefined) {
    section(flow, t.sections.meals, pairs(flow, meals, false), () => pairs(flow, meals));
  }

  const gapsHeight = figures.gaps.reduce(
    (sum, gap) => sum + textHeight(doc, gap, CONTENT_WIDTH, LABEL) + 1,
    0,
  );
  section(flow, t.sections.gaps, gapsHeight, () => {
    for (const gap of figures.gaps) {
      paragraph(flow, gap, LABEL, { after: 1 });
    }
  });

  footers(doc, {
    label: `${figures.heading} · ${report.businessName}`,
    printedOn: input.printedOn,
  });
}

/** The month report as a PDF file, built on the device; jsPDF loads on the first call. */
export async function buildMonthReportPdf(input: MonthReportPdfInput): Promise<Blob> {
  const doc = await createPdf({
    title: `${monthReportFigures(input.report, input.money).heading} · ${input.report.businessName}`,
  });
  drawMonthReport(doc, input);
  return doc.output('blob');
}
