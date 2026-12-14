import {
  formatQuantity,
  formatSwissDate,
  type CountSheetLot,
  type LocalDate,
  type OperationOutput,
} from '@randen/core';
import type { jsPDF } from 'jspdf';
import { createPdf } from '../../ui/pdf/create';
import {
  footers,
  heading,
  measure,
  PAGE,
  paragraph,
  PDF_COLOR,
  room,
  rule,
  startFlow,
  table,
  titleBlock,
  TOP,
  write,
  type Flow,
  type TableColumn,
  type TextStyle,
} from '../../ui/pdf/kit';
import { lotDetail } from './labels';
import { stockMessages } from './messages';

const t = stockMessages.count;

/**
 * What the count sheet prints, from the page's own query (`stock.countSheet`) and its area: so
 * the page and the PDF always agree (ADR-0019).
 */
export interface CountSheetPdfInput {
  businessName: string;
  /** The day of the count, as the page shows it («Gezählt am»). */
  day: LocalDate;
  sheet: OperationOutput<'stock.countSheet'>;
  /** The Swiss calendar day of printing, for the footer. */
  printedOn: LocalDate;
}

const MUTED: TextStyle = { size: 10, color: PDF_COLOR.muted };
const SIGNATURE: TextStyle = { size: 10.5, color: PDF_COLOR.ink };
const CONTINUED: TextStyle = { size: 8.5, color: PDF_COLOR.accent, bold: true, spacing: 0.4 };

/**
 * The columns of the printed sheet; «Gezählt» stays empty for the pen. The spot gets more room
 * than on the page: names like «Regal 2, Milchprodukte und Fonds» are long.
 */
const COLUMNS: TableColumn<CountSheetLot>[] = [
  { header: t.sheet.article, width: 27, bold: true, text: (lot) => lot.articleName },
  { header: t.sheet.date, width: 21, text: (lot) => lotDetail(lot) },
  { header: t.sheet.spot, width: 24, text: (lot) => lot.spotName ?? '' },
  {
    header: t.sheet.expected,
    width: 12,
    align: 'right',
    text: (lot) => formatQuantity(lot.expected, lot.unit),
  },
  { header: t.sheet.counted, width: 16, text: () => '' },
];

/**
 * The lots of one area. The kit repeats the head row on a new page but not the heading above
 * the table, so a page where the area goes on names it in its top margin.
 */
function areaTable(flow: Flow, name: string, lots: readonly CountSheetLot[]): void {
  const { doc } = flow;
  // The heading keeps the head row and a first lot of two lines with it.
  heading(flow, name, 24);
  const first = doc.getNumberOfPages();
  table(flow, COLUMNS, lots, { size: 10 });
  const last = doc.getNumberOfPages();
  for (let page = first + 1; page <= last; page += 1) {
    doc.setPage(page);
    write(doc, t.sheet.continued(name).toLocaleUpperCase('de-CH'), PAGE.margin, TOP - 3, CONTINUED);
  }
  doc.setPage(last);
}

/** «Gezählt von:» and a line to sign on, kept together on one page. */
function signature(flow: Flow): void {
  const { doc } = flow;
  room(flow, 18);
  flow.y += 10;
  const label = `${t.sheet.signature}:`;
  write(doc, label, PAGE.margin, flow.y, SIGNATURE);
  const from = PAGE.margin + measure(doc, label, SIGNATURE) + 3;
  rule(doc, flow.y + 0.8, { color: PDF_COLOR.lineStrong, width: 0.3, from, to: from + 85 });
  flow.y += 4;
}

/** Draws the count sheet onto `doc`: what the printed sheet holds, light colours only. */
export function drawCountSheet(doc: jsPDF, input: CountSheetPdfInput): void {
  const { sheet } = input;
  const flow = startFlow(doc);
  titleBlock(flow, {
    kicker: t.title,
    title: t.sheet.title,
    subtitle: t.sheet.meta(input.businessName, formatSwissDate(input.day)),
  });
  if (sheet.lotCount === 0) {
    paragraph(flow, t.emptyTitle, MUTED, { after: 2 });
  }
  sheet.areas.forEach((group, index) => {
    if (group.lots.length === 0) {
      return;
    }
    if (index > 0) {
      flow.y += 6;
    }
    areaTable(flow, group.area.name, group.lots);
  });
  signature(flow);

  footers(doc, { label: `${t.sheet.title} · ${input.businessName}`, printedOn: input.printedOn });
}

/** The count sheet as a PDF file, built on the device; jsPDF loads on the first call. */
export async function buildCountSheetPdf(input: CountSheetPdfInput): Promise<Blob> {
  const doc = await createPdf({ title: `${t.sheet.title} · ${input.businessName}` });
  drawCountSheet(doc, input);
  return doc.output('blob');
}
