import { formatSwissDate, type LocalDate, type OperationOutput } from '@randen/core';
import type { jsPDF } from 'jspdf';
import { createPdf } from '../../ui/pdf/create';
import {
  footers,
  heading,
  paragraph,
  PDF_COLOR,
  startFlow,
  table,
  titleBlock,
  type TableColumn,
  type TextStyle,
} from '../../ui/pdf/kit';
import { purchasingMessages } from './messages';
import { dayLabel, quantityLabel } from './shared';

const t = purchasingMessages.order;

type Detail = OperationOutput<'orders.get'>;
type Line = Detail['lines'][number];

/**
 * What the sheet of an order prints, from the page's own query (`orders.get`): the saved order,
 * never a draft with changes that are not saved yet (ADR-0019). Like the text to send, it has
 * no prices: they are the supplier's to confirm.
 */
export interface OrderPdfInput {
  detail: Detail;
  /** The Swiss calendar day of printing: the date below the title, «morgen», the footer. */
  printedOn: LocalDate;
}

const TEXT: TextStyle = { size: 10.5, color: PDF_COLOR.ink };
const QUIET: TextStyle = { size: 9.5, color: PDF_COLOR.muted };

/** The columns of the printed sheet: quantity with its packs, article, the supplier's number. */
const COLUMNS: readonly TableColumn<Line>[] = [
  {
    header: t.print.columns.quantity,
    width: 1.4,
    bold: true,
    text: (line) => quantityLabel(line.quantity, line.unit, line.packs),
  },
  { header: t.print.columns.article, width: 2.8, text: (line) => line.name },
  {
    header: t.print.columns.number,
    width: 1,
    text: (line) => line.supplierArticleNumber ?? purchasingMessages.none,
  },
];

/** Draws the order onto `doc`: what the printed sheet holds, light colours only. */
export function drawOrder(doc: jsPDF, input: OrderPdfInput): void {
  const { order, supplier, lines, businessName, subject } = input.detail;
  const flow = startFlow(doc);
  titleBlock(flow, {
    kicker: purchasingMessages.title,
    title: t.print.title(supplier.name),
    subtitle: t.print.meta(businessName, formatSwissDate(input.printedOn)),
  });
  if (order.expectedOn !== undefined) {
    paragraph(flow, `${t.details.expectedOn}: ${dayLabel(order.expectedOn, input.printedOn)}`, {
      ...TEXT,
      bold: true,
    });
    flow.y += 5;
  }
  table(flow, COLUMNS, lines, { size: 10 });
  if (order.note !== undefined) {
    flow.y += 7;
    heading(flow, t.details.note, 8);
    paragraph(flow, order.note, TEXT);
  }
  flow.y += 7;
  paragraph(flow, subject, QUIET);
  footers(doc, {
    label: `${t.print.title(supplier.name)} · ${businessName}`,
    printedOn: input.printedOn,
  });
}

/** The order as a PDF file, built on the device; jsPDF loads on the first call. */
export async function buildOrderPdf(input: OrderPdfInput): Promise<Blob> {
  const { supplier, businessName } = input.detail;
  const doc = await createPdf({ title: `${t.print.title(supplier.name)} · ${businessName}` });
  drawOrder(doc, input);
  return doc.output('blob');
}
