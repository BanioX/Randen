import {
  formatQuantity,
  formatSwissDate,
  movementTypeLabel,
  type LocalDate,
  type MovementType,
  type MovementView,
  type OperationOutput,
} from '@randen/core';
import type { jsPDF } from 'jspdf';
import type { Money } from '../../app/money-format';
import { createPdf } from '../../ui/pdf/create';
import {
  card,
  CONTENT_WIDTH,
  footers,
  heading,
  measure,
  PAGE,
  paragraph,
  PDF_COLOR,
  room,
  startFlow,
  table,
  titleBlock,
  write,
  type Flow,
  type TableColumn,
  type TextStyle,
} from '../../ui/pdf/kit';
import { movementText } from './labels';
import { stockMessages } from './messages';

const t = stockMessages.journal;
const m = stockMessages.movements;

/**
 * What the journal prints, from the page's own query (`stock.journal`) and its period and type:
 * so the page and the PDF always agree (ADR-0019).
 */
export interface JournalPdfInput {
  businessName: string;
  from: LocalDate;
  to: LocalDate;
  /** The type the lines are narrowed to; the sums stay those of every type. */
  type: MovementType | undefined;
  journal: OperationOutput<'stock.journal'>;
  money: Money;
  /** The Swiss calendar day of printing, for the footer. */
  printedOn: LocalDate;
}

const TEXT: TextStyle = { size: 10.5, color: PDF_COLOR.ink };
const MUTED: TextStyle = { size: 10, color: PDF_COLOR.muted };
const SMALL: TextStyle = { size: 9, color: PDF_COLOR.muted };

const TILE = { gap: 3, padding: 3, height: 19, perRow: 5 } as const;

/** The largest size from `size` down to 7 pt at which `value` fits `width`. */
function fittingSize(doc: jsPDF, value: string, width: number, style: TextStyle): number {
  let size = style.size;
  while (size > 7 && measure(doc, value, { ...style, size }) > width) {
    size -= 0.5;
  }
  return size;
}

/**
 * The sums per type as quiet tiles, like the page: the type, the amount, the bookings. An amount
 * never shortens: its size gives way first.
 */
function sumTiles(flow: Flow, sums: JournalPdfInput['journal']['sums'], money: Money): void {
  const { doc } = flow;
  const perRow = Math.max(1, Math.min(TILE.perRow, sums.length));
  const width = (CONTENT_WIDTH - (perRow - 1) * TILE.gap) / perRow;
  const inner = width - 2 * TILE.padding;
  const label: TextStyle = { size: 8.5, color: PDF_COLOR.muted, baseline: 'top' };
  const hint: TextStyle = { size: 8, color: PDF_COLOR.muted, baseline: 'top' };
  for (let start = 0; start < sums.length; start += perRow) {
    room(flow, TILE.height);
    sums.slice(start, start + perRow).forEach((sum, index) => {
      const x = PAGE.margin + index * (width + TILE.gap);
      card(doc, { x, y: flow.y, width, height: TILE.height }, PDF_COLOR.ground, 2.5);
      const amount = money.format(sum.valueRappen);
      const value: TextStyle = { size: 12, color: PDF_COLOR.ink, bold: true, baseline: 'top' };
      const size = fittingSize(doc, amount, inner, value);
      const left = x + TILE.padding;
      write(doc, movementTypeLabel(sum.type), left, flow.y + 2.6, label, inner);
      write(doc, amount, left, flow.y + 7, { ...value, size });
      write(doc, stockMessages.bookings(sum.count), left, flow.y + 13.2, hint, inner);
    });
    flow.y += TILE.height + TILE.gap;
  }
}

/**
 * The columns of the table the page prints (`MovementList`, `printable`). The type gets more room
 * than on the page, so «Abschreiber · Verdorben» stays on one line.
 */
function movementColumns(money: Money): TableColumn<MovementView>[] {
  return [
    { header: m.day, width: 10.5, text: (row) => formatSwissDate(row.on) },
    { header: m.article, width: 19, bold: true, text: (row) => row.articleName },
    { header: m.type, width: 21.5, text: (row) => movementText(row) },
    {
      header: m.quantity,
      width: 10,
      align: 'right',
      text: (row) => formatQuantity(row.quantity, row.unit),
    },
    { header: m.value, width: 13.5, align: 'right', text: (row) => money.format(row.valueRappen) },
    { header: m.who, width: 11.5, text: (row) => (row.who === '' ? m.unknown : row.who) },
    { header: m.note, width: 14, text: (row) => row.note ?? '' },
  ];
}

/** Draws the journal onto `doc`: what the printed page holds, light colours only. */
export function drawJournal(doc: jsPDF, input: JournalPdfInput): void {
  const { journal, money } = input;
  const from = formatSwissDate(input.from);
  const to = formatSwissDate(input.to);
  const flow = startFlow(doc);
  titleBlock(flow, {
    kicker: stockMessages.title,
    title: t.title,
    subtitle: t.printMeta(input.businessName, from, to),
  });
  paragraph(flow, t.subtitle, MUTED, { after: 1 });
  paragraph(flow, t.answer(journal.total, from, to), TEXT, { after: 6 });

  if (journal.sums.length > 0) {
    heading(flow, t.sums, TILE.height + 2);
    sumTiles(flow, journal.sums, money);
    flow.y += 4;
  }
  heading(flow, m.caption, 22);
  if (input.type !== undefined) {
    paragraph(flow, t.onlyType(movementTypeLabel(input.type)), SMALL, { after: 1.5 });
  }
  if (journal.movements.length === 0) {
    paragraph(flow, t.empty, MUTED);
  } else {
    if (journal.total > journal.movements.length) {
      paragraph(flow, t.limited(journal.movements.length, journal.total), SMALL, { after: 1.5 });
    }
    table(flow, movementColumns(money), journal.movements, { size: 8.5 });
  }

  footers(doc, { label: `${t.title} · ${input.businessName}`, printedOn: input.printedOn });
}

/** The journal as a PDF file, built on the device; jsPDF loads on the first call. */
export async function buildJournalPdf(input: JournalPdfInput): Promise<Blob> {
  const doc = await createPdf({ title: `${t.title} · ${input.businessName}` });
  drawJournal(doc, input);
  return doc.output('blob');
}
