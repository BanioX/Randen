import type { LocalDate, ProductionLabel } from '@randen/core';
import { formatSwissDate } from '@randen/core';
import type { jsPDF } from 'jspdf';
import { fileMessages } from '../../ui/messages.files';
import { createPdf } from '../../ui/pdf/create';
import {
  lineHeight,
  measure,
  PDF_COLOR,
  rule,
  wrap,
  write,
  type TextStyle,
} from '../../ui/pdf/kit';
import { productionMessages } from './messages';
import { labelCode, labelFacts } from './print-text';

const t = productionMessages;

/**
 * What the label prints, from the page's own query (`production.label`): so the card on the
 * page and the PDF always agree (ADR-0019).
 */
export interface LabelPdfInput {
  businessName: string;
  label: ProductionLabel;
  /** The Swiss calendar day of printing, for the foot of the label. */
  printedOn: LocalDate;
}

/**
 * The page is the label: 80 mm wide like the printed card (`print:max-w-[80mm]`), as high as
 * its text needs. A frame like the card's black border sits 2 mm inside the edge.
 */
export const LABEL_WIDTH = 80;
const EDGE = 2;
const FRAME = 0.5;
/** From the edge of the page to the text. */
const INSET = EDGE + FRAME + 3;
const LEFT = INSET;
const RIGHT = LABEL_WIDTH - INSET;
const WIDTH = RIGHT - LEFT;
/** The space above and below the text of a fact, as `py-2.5` on the card. */
const ROW = 1.9;

const NAME: TextStyle = { size: 15, color: PDF_COLOR.ink, bold: true };
const FACT: TextStyle = { size: 8.5, color: PDF_COLOR.muted };
const VALUE: TextStyle = { size: 10, color: PDF_COLOR.ink };
const WARNING: TextStyle = { size: 9, color: PDF_COLOR.ink, bold: true };
const CODE: TextStyle = { size: 12, color: PDF_COLOR.ink, bold: true, spacing: 0.45 };
const FOOT: TextStyle = { size: 7, color: PDF_COLOR.muted };

/**
 * Lays the label out from the top: with `draw` it writes onto `doc`, without it only measures.
 * Returns the height of the label in mm. Each fact is a row as on the card: its word on the
 * left, its value on the right and wrapped there, a hairline between the rows.
 */
function layout(doc: jsPDF, input: LabelPdfInput, draw: boolean): number {
  const { label } = input;
  const text = (value: string, x: number, y: number, style: TextStyle, width?: number) => {
    if (draw) {
      write(doc, value, x, y, style, width);
    }
  };
  const line = (y: number) => {
    if (draw) {
      rule(doc, y, { color: PDF_COLOR.lineStrong, from: LEFT, to: RIGHT });
    }
  };

  let y = INSET;
  for (const part of wrap(doc, label.name, WIDTH, NAME)) {
    text(part, LEFT, y, { ...NAME, baseline: 'top' });
    y += lineHeight(NAME);
  }
  y += 1.5;

  labelFacts(label).forEach((fact, index) => {
    if (index > 0) {
      line(y);
    }
    y += ROW;
    const word = measure(doc, fact.label, FACT);
    const values = wrap(doc, fact.value, WIDTH - word - 3, VALUE);
    // Word and first value share a baseline, as `items-baseline` on the card.
    const baseline = y + lineHeight(VALUE) * 0.74;
    text(fact.label, LEFT, baseline, FACT);
    values.forEach((value, row) => {
      text(value, RIGHT, baseline + row * lineHeight(VALUE), { ...VALUE, align: 'right' });
    });
    y += Math.max(lineHeight(FACT), values.length * lineHeight(VALUE)) + ROW;
  });

  if (label.incomplete) {
    line(y);
    y += ROW + 0.4;
    for (const part of wrap(doc, t.label.incomplete, WIDTH, WARNING)) {
      text(part, LEFT, y, { ...WARNING, baseline: 'top' });
      y += lineHeight(WARNING);
    }
  }

  y += 3;
  text(labelCode(label), LEFT, y, { ...CODE, baseline: 'top' }, WIDTH);
  y += lineHeight(CODE) + 2;

  // Who made it and when the paper came out, small, as the footer of every PDF.
  line(y);
  y += 1.6;
  const foot = `${input.businessName} · ${fileMessages.pdf.printedOn(formatSwissDate(input.printedOn))}`;
  text(foot, LEFT, y, { ...FOOT, baseline: 'top' }, WIDTH);
  y += lineHeight(FOOT);
  return Math.ceil(y + INSET);
}

/** The frame of the label, like the card's border in print. */
function frame(doc: jsPDF, height: number): void {
  doc.setDrawColor(...PDF_COLOR.ink);
  doc.setLineWidth(FRAME);
  doc.rect(
    EDGE + FRAME / 2,
    EDGE + FRAME / 2,
    LABEL_WIDTH - 2 * EDGE - FRAME,
    height - 2 * EDGE - FRAME,
    'S',
  );
}

/**
 * The label as a PDF file, built on the device; jsPDF loads on the first call. The page is the
 * size of the label, so a label printer takes it as it is. The text is measured on a first
 * page, then drawn on a page of exactly its height.
 */
export async function buildLabelPdf(input: LabelPdfInput): Promise<Blob> {
  const title = t.label.pdfTitle(input.label.name);
  const probe = await createPdf({ title, format: [LABEL_WIDTH, LABEL_WIDTH] });
  const height = layout(probe, input, false);
  const doc = await createPdf({ title, format: [LABEL_WIDTH, height] });
  frame(doc, height);
  layout(doc, input, true);
  return doc.output('blob');
}
