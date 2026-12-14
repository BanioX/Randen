import {
  dietLabel,
  formatSwissDate,
  type AllergenSheetRow,
  type AllergenState,
  type LocalDate,
  type OperationOutput,
} from '@randen/core';
import type { jsPDF } from 'jspdf';
import { fileMessages } from '../../ui/messages.files';
import { createPdf } from '../../ui/pdf/create';
import {
  CONTENT_WIDTH,
  fit,
  footers,
  lineHeight,
  measure,
  PAGE,
  paragraph,
  PDF_COLOR,
  pdfText,
  room,
  rule,
  startFlow,
  titleBlock,
  wrap,
  write,
  type Flow,
  type TextStyle,
} from '../../ui/pdf/kit';
import { menuMessages } from './messages';

const t = menuMessages.allergens;

/**
 * What the printed «Liste für das Personal» holds, from the page's own query
 * (`menu.allergenSheet`), so the page and the PDF always agree (ADR-0019): every dish against
 * the fourteen allergens in the order of the ordinance, with the diet, the origin and the legend.
 * On A4 portrait: the names of the allergens stand upright above their columns.
 */
export interface AllergensPdfInput {
  sheet: OperationOutput<'menu.allergenSheet'>;
  /** The Swiss calendar day of printing, for the footer. */
  printedOn: LocalDate;
}

/** The widths of the columns in mm; the fourteen marks share what dish, diet and origin leave. */
const DISH = 45;
const MARK = 5.3;
const DIET = 19;
/** Space between a text and the edge of its column. */
const INSET = 1.5;
/** Space above and below the content of a row. */
const PADDING = 1.6;
/** Radius of a mark: a filled dot for «enthält», a ring for «Spuren möglich». */
const DOT = 1.45;

const HEAD: TextStyle = { size: 8, color: PDF_COLOR.muted, bold: true };
const UPRIGHT: TextStyle = { size: 8, color: PDF_COLOR.ink, bold: true };
const NAME: TextStyle = { size: 9, color: PDF_COLOR.ink, bold: true };
const META: TextStyle = { size: 7.5, color: PDF_COLOR.muted };
const CELL: TextStyle = { size: 8, color: PDF_COLOR.ink };
const NONE: TextStyle = { size: 8, color: PDF_COLOR.muted };
const LEGEND: TextStyle = { size: 8.5, color: PDF_COLOR.muted };

/** Millimetres per typographic point. */
const PT = 25.4 / 72;

interface Columns {
  /** Left edge of the first mark. */
  marks: number;
  diet: number;
  origin: number;
  originWidth: number;
}

function columnsOf(count: number): Columns {
  const marks = PAGE.margin + DISH;
  const diet = marks + count * MARK;
  const origin = diet + DIET;
  return { marks, diet, origin, originWidth: PAGE.width - PAGE.margin - origin };
}

/**
 * Text turned by 90 degrees, read from the bottom up, with its first letter at `y`. The kit
 * writes only level text; jsPDF turns it with `angle`. `x` is the middle of the column.
 */
function upright(doc: jsPDF, value: string, x: number, y: number, style: TextStyle): void {
  doc.setFont('helvetica', style.bold === true ? 'bold' : 'normal');
  doc.setFontSize(style.size);
  doc.setTextColor(...style.color);
  // The letters stand left of their baseline: half a cap height moves them to the middle.
  doc.text(pdfText(value), x + (style.size * PT * 0.72) / 2, y, { angle: 90 });
}

/** A quiet band behind every second allergen column, so the eye keeps its column. */
function bands(doc: jsPDF, columns: Columns, count: number, y: number, height: number): void {
  doc.setFillColor(...PDF_COLOR.ground);
  for (let index = 1; index < count; index += 2) {
    doc.rect(columns.marks + index * MARK, y, MARK, height, 'F');
  }
}

/** The mark of one cell, at its middle: dot, ring or dash, apart also on a black printer. */
function mark(doc: jsPDF, state: AllergenState, x: number, y: number): void {
  if (state === 'contains') {
    doc.setFillColor(...PDF_COLOR.accent);
    doc.circle(x, y, DOT, 'F');
  } else if (state === 'traces') {
    doc.setDrawColor(...PDF_COLOR.accent);
    doc.setLineWidth(0.45);
    doc.circle(x, y, DOT - 0.2, 'S');
  } else {
    write(doc, '–', x, y, { ...NONE, align: 'center', baseline: 'middle' });
  }
}

/** «Hauptgänge · inaktiv · Angaben unvollständig», as below the name on the page. */
function metaOf(row: AllergenSheetRow): string {
  return [
    row.section,
    row.active ? undefined : t.inactive,
    row.incomplete ? t.incomplete : undefined,
  ]
    .filter((part) => part !== undefined && part !== '')
    .join(' · ');
}

function originsOf(row: AllergenSheetRow): string {
  return row.origins
    .map((origin) =>
      origin.countryName === undefined ? t.originMissing : `${origin.name}: ${origin.countryName}`,
    )
    .join('\n');
}

interface RowLayout {
  row: AllergenSheetRow;
  name: string[];
  meta: string[];
  diet: string[];
  origin: string[];
  height: number;
}

function layout(doc: jsPDF, columns: Columns, row: AllergenSheetRow): RowLayout {
  const name = wrap(doc, row.name, DISH - INSET, NAME);
  const metaText = metaOf(row);
  const meta = metaText === '' ? [] : wrap(doc, metaText, DISH - INSET, META);
  const diet = wrap(
    doc,
    row.diet === undefined ? t.dietMissing : dietLabel(row.diet),
    DIET - 2 * INSET,
    CELL,
  );
  const originText = originsOf(row);
  const origin = originText === '' ? [] : wrap(doc, originText, columns.originWidth - INSET, CELL);
  const content = Math.max(
    name.length * lineHeight(NAME) + meta.length * lineHeight(META),
    diet.length * lineHeight(CELL),
    origin.length * lineHeight(CELL),
    2 * DOT + 1,
  );
  return { row, name, meta, diet, origin, height: content + 2 * PADDING };
}

/** The height of the head row, to keep it together with the first dish. */
function headHeight(doc: jsPDF, sheet: AllergensPdfInput['sheet']): number {
  return (
    Math.max(0, ...sheet.allergens.map((item) => measure(doc, item.label, UPRIGHT))) +
    2 * PADDING +
    1
  );
}

/** The head row: the dish, the fourteen allergens upright, the diet and the origin. */
function head(flow: Flow, columns: Columns, sheet: AllergensPdfInput['sheet']): void {
  const { doc } = flow;
  const { allergens } = sheet;
  const height = headHeight(doc, sheet);
  const bottom = flow.y + height;
  bands(doc, columns, allergens.length, flow.y, height);
  allergens.forEach((item, index) => {
    upright(doc, item.label, columns.marks + index * MARK + MARK / 2, bottom - PADDING, UPRIGHT);
  });
  const level = bottom - PADDING - lineHeight(HEAD) + 0.6;
  write(doc, t.dish, PAGE.margin, level, { ...HEAD, baseline: 'top' }, DISH - INSET);
  write(doc, t.diet, columns.diet + INSET, level, { ...HEAD, baseline: 'top' }, DIET - 2 * INSET);
  write(doc, t.origin, columns.origin + INSET, level, { ...HEAD, baseline: 'top' });
  flow.y = bottom;
  rule(doc, flow.y, { color: PDF_COLOR.lineStrong });
}

function drawRow(
  flow: Flow,
  columns: Columns,
  sheet: AllergensPdfInput['sheet'],
  row: RowLayout,
): void {
  const { doc } = flow;
  const top = flow.y;
  bands(doc, columns, sheet.allergens.length, top, row.height);
  let y = top + PADDING;
  for (const line of row.name) {
    write(doc, line, PAGE.margin, y, { ...NAME, baseline: 'top' });
    y += lineHeight(NAME);
  }
  for (const line of row.meta) {
    write(doc, line, PAGE.margin, y, { ...META, baseline: 'top' });
    y += lineHeight(META);
  }
  const middle = top + row.height / 2;
  sheet.allergens.forEach((item, index) => {
    const state = row.row.cells.find((cell) => cell.id === item.id)?.state ?? 'none';
    mark(doc, state, columns.marks + index * MARK + MARK / 2, middle);
  });
  row.diet.forEach((line, index) => {
    write(doc, line, columns.diet + INSET, top + PADDING + index * lineHeight(CELL), {
      ...CELL,
      baseline: 'top',
    });
  });
  row.origin.forEach((line, index) => {
    write(doc, line, columns.origin + INSET, top + PADDING + index * lineHeight(CELL), {
      ...CELL,
      baseline: 'top',
    });
  });
  flow.y = top + row.height;
  rule(doc, flow.y);
}

/** The legend below the table: what dot, ring and dash mean. */
function legend(flow: Flow): void {
  const { doc } = flow;
  const height = lineHeight(LEGEND);
  room(flow, height + 2);
  const middle = flow.y + height / 2;
  let x: number = PAGE.margin + DOT;
  const items: { state: AllergenState; text: string }[] = [
    { state: 'contains', text: t.legendContains },
    { state: 'traces', text: t.legendTraces },
    { state: 'none', text: t.none },
  ];
  for (const item of items) {
    mark(doc, item.state, x, middle);
    write(doc, item.text, x + DOT + 2, middle, { ...LEGEND, baseline: 'middle' });
    x += DOT + 2 + measure(doc, item.text, LEGEND) + 8;
  }
  flow.y += height + 2;
}

/**
 * The paper's name in the footer: the list, the card and the business. The kit shortens the
 * whole line at its end, which would cut the day of printing; a long card name is shortened here.
 */
function footerLabel(doc: jsPDF, sheet: AllergensPdfInput['sheet'], printedOn: LocalDate): string {
  const style: TextStyle = { size: 8, color: PDF_COLOR.muted };
  const before = `${t.title} · `;
  const rest = ` · ${sheet.businessName} · ${fileMessages.pdf.printedOn(formatSwissDate(printedOn))}`;
  const width = Math.max(20, CONTENT_WIDTH * 0.7 - measure(doc, before + rest, style));
  return `${before}${fit(doc, sheet.card.name, width, style)} · ${sheet.businessName}`;
}

/** Draws the staff list onto `doc`: what the printed page holds, light colours only. */
export function drawAllergenSheet(doc: jsPDF, input: AllergensPdfInput): void {
  const { sheet } = input;
  const flow = startFlow(doc);
  titleBlock(flow, { kicker: sheet.businessName, title: t.title, subtitle: sheet.card.name });
  paragraph(flow, t.subtitle, { size: 10, color: PDF_COLOR.muted }, { after: 5 });

  if (sheet.rows.length === 0) {
    paragraph(flow, t.emptyTitle, { size: 11.5, color: PDF_COLOR.ink, bold: true }, { after: 1 });
    paragraph(flow, t.empty, { size: 10, color: PDF_COLOR.muted });
  } else {
    const columns = columnsOf(sheet.allergens.length);
    const rows = sheet.rows.map((row) => layout(doc, columns, row));
    // The head never stands alone at the foot of a page, and it repeats on every new page.
    room(flow, headHeight(doc, sheet) + (rows[0]?.height ?? 0));
    head(flow, columns, sheet);
    for (const row of rows) {
      if (room(flow, row.height)) {
        head(flow, columns, sheet);
      }
      drawRow(flow, columns, sheet, row);
    }
    flow.y += 4;
    legend(flow);
  }

  footers(doc, { label: footerLabel(doc, sheet, input.printedOn), printedOn: input.printedOn });
}

/** The staff list as a PDF file, built on the device; jsPDF loads on the first call. */
export async function buildAllergensPdf(input: AllergensPdfInput): Promise<Blob> {
  const doc = await createPdf({ title: `${t.title} · ${input.sheet.card.name}` });
  drawAllergenSheet(doc, input);
  return doc.output('blob');
}
