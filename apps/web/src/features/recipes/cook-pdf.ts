import { allergenLabel, dietLabel, formatSwissDate, type LocalDate } from '@randen/core';
import type { jsPDF } from 'jspdf';
import { fileMessages } from '../../ui/messages.files';
import { createPdf } from '../../ui/pdf/create';
import {
  CONTENT_WIDTH,
  fit,
  footers,
  heading,
  lineHeight,
  measure,
  PAGE,
  paragraph,
  PDF_COLOR,
  room,
  startFlow,
  table,
  titleBlock,
  wrap,
  write,
  type Flow,
  type TextStyle,
} from '../../ui/pdf/kit';
import { cookSubtitle, type RecipeCard } from './cook-card';
import { recipesMessages } from './messages';

const t = recipesMessages.cook;

/** Millimetres per typographic point. */
const PT = 25.4 / 72;

/**
 * What the printed cook view holds, from the page's own query (`recipes.card`, scaled to the
 * portions chosen), so the page and the PDF always agree (ADR-0019). No costs: the page prints
 * none. The photo stays out, as on the guest card: the kit draws no pictures, and the demo's
 * are SVG.
 */
export interface CookPdfInput {
  card: RecipeCard;
  /** The Swiss calendar day of printing, for the footer. */
  printedOn: LocalDate;
}

const BODY: TextStyle = { size: 11.5, color: PDF_COLOR.ink };
const MUTED: TextStyle = { size: 10.5, color: PDF_COLOR.muted };
const WARNING: TextStyle = { size: 10.5, color: PDF_COLOR.danger, bold: true };
const TRACES: TextStyle = { size: 11.5, color: PDF_COLOR.muted };
const NUMBER: TextStyle = { size: 10.5, color: PDF_COLOR.ink, bold: true };

/**
 * The allergens large, read from a step away as on the page: pills of 12 pt. The kit's pills
 * have one size (8 pt), for the guest card; these are drawn here. The diet stands in the same
 * row, quiet: filled, without an edge, in normal weight.
 */
const PILL = { size: 12, height: 7.6, padding: 3.2, gap: 2 } as const;

interface BigPill {
  text: string;
  quiet?: boolean;
}

function bigPills(flow: Flow, items: readonly BigPill[]): void {
  if (items.length === 0) {
    return;
  }
  const { doc } = flow;
  const { height, padding, gap } = PILL;
  const styleOf = (item: BigPill): TextStyle => ({
    size: PILL.size,
    color: PDF_COLOR.ink,
    bold: item.quiet !== true,
  });
  // Laid out first, so a row of pills moves to the next page as a whole.
  const rows: { item: BigPill; width: number; x: number }[][] = [[]];
  let x: number = PAGE.margin;
  for (const item of items) {
    const width = Math.min(CONTENT_WIDTH, measure(doc, item.text, styleOf(item)) + 2 * padding);
    if (x > PAGE.margin && x + width > PAGE.width - PAGE.margin) {
      rows.push([]);
      x = PAGE.margin;
    }
    rows.at(-1)?.push({ item, width, x });
    x += width + gap;
  }
  room(flow, rows.length * (height + gap));
  for (const row of rows) {
    for (const { item, width, x: left } of row) {
      const radius = height / 2;
      if (item.quiet === true) {
        doc.setFillColor(...PDF_COLOR.surfaceMuted);
        doc.roundedRect(left, flow.y, width, height, radius, radius, 'F');
      } else {
        doc.setDrawColor(...PDF_COLOR.lineStrong);
        doc.setLineWidth(0.35);
        doc.roundedRect(left, flow.y, width, height, radius, radius, 'S');
      }
      write(
        doc,
        item.text,
        left + padding,
        flow.y + height / 2,
        { ...styleOf(item), baseline: 'middle' },
        width - 2 * padding,
      );
    }
    flow.y += height + gap;
  }
}

/** Allergens first, as on the page: what the dish contains, the diet, its traces, a warning. */
function declaration(flow: Flow, card: RecipeCard): void {
  heading(flow, t.allergens, 14);
  const diet: BigPill[] =
    card.diet === undefined || card.diet === 'omnivore'
      ? []
      : [{ text: dietLabel(card.diet), quiet: true }];
  if (card.allergens.length === 0) {
    paragraph(flow, card.declarationIncomplete ? t.allergensOpen : t.noAllergens, BODY, {
      after: 1.5,
    });
    bigPills(flow, diet);
  } else {
    bigPills(flow, [...card.allergens.map((id) => ({ text: allergenLabel(id) })), ...diet]);
  }
  if (card.traces.length > 0) {
    paragraph(flow, t.traces(card.traces.map((id) => allergenLabel(id)).join(', ')), TRACES, {
      after: 1.5,
    });
  }
  if (card.declarationIncomplete) {
    paragraph(flow, t.incomplete, WARNING, { after: 1.5 });
  }
}

/** The ingredients scaled to the portions: the quantity as the kitchen writes it, then the name. */
function ingredients(flow: Flow, card: RecipeCard): void {
  heading(flow, t.ingredients, 18);
  if (card.ingredients.length === 0) {
    paragraph(flow, recipesMessages.form.noIngredients, MUTED);
    return;
  }
  table(
    flow,
    [
      {
        header: t.pdfQuantity,
        width: 0.75,
        align: 'right',
        bold: true,
        text: (line: RecipeCard['ingredients'][number]) => line.quantityText,
      },
      {
        header: t.pdfIngredient,
        width: 3.4,
        text: (line: RecipeCard['ingredients'][number]) => {
          const name = line.name === '' ? recipesMessages.unknownArticle : line.name;
          return line.note === undefined ? name : `${name}\n${line.note}`;
        },
      },
    ],
    card.ingredients,
    { size: 11.5 },
  );
}

/** The steps, numbered in a quiet circle; a step never splits across two pages. */
function steps(flow: Flow, card: RecipeCard): void {
  const { doc } = flow;
  heading(flow, t.steps, 14);
  if (card.steps.length === 0) {
    paragraph(flow, recipesMessages.detail.noSteps, MUTED);
    return;
  }
  const indent = 10;
  const radius = 3.2;
  const step = lineHeight(BODY);
  // The circles reach above the first line: a little air below the heading.
  flow.y += 1.5;
  card.steps.forEach((text, index) => {
    const lines = wrap(doc, text, CONTENT_WIDTH - indent, BODY);
    const height = Math.max(2 * radius, lines.length * step) + 3.5;
    room(flow, height);
    // The middle of the first line's letters: a little above the middle of its leading.
    const middle = flow.y + BODY.size * PT * 0.5;
    doc.setFillColor(...PDF_COLOR.surfaceMuted);
    doc.circle(PAGE.margin + radius, middle, radius, 'F');
    write(doc, String(index + 1), PAGE.margin + radius, middle, {
      ...NUMBER,
      align: 'center',
      baseline: 'middle',
    });
    lines.forEach((line, row) => {
      write(doc, line, PAGE.margin + indent, flow.y + row * step, { ...BODY, baseline: 'top' });
    });
    flow.y += height;
  });
}

/**
 * The paper's name in the footer: the recipe and the business. The kit shortens the whole line
 * at its end, which would cut the day of printing; a long name is shortened here instead.
 */
function footerLabel(doc: jsPDF, card: RecipeCard, printedOn: LocalDate): string {
  const style: TextStyle = { size: 8, color: PDF_COLOR.muted };
  const rest = ` · ${card.businessName} · ${fileMessages.pdf.printedOn(formatSwissDate(printedOn))}`;
  const width = Math.max(20, CONTENT_WIDTH * 0.7 - measure(doc, rest, style));
  return `${fit(doc, card.name, width, style)} · ${card.businessName}`;
}

/** Draws the recipe card onto `doc`: what the printed cook view holds, light colours only. */
export function drawCookCard(doc: jsPDF, input: CookPdfInput): void {
  const { card } = input;
  const flow = startFlow(doc);
  titleBlock(flow, { kicker: card.businessName, title: card.name, subtitle: cookSubtitle(card) });
  declaration(flow, card);
  flow.y += 5;
  ingredients(flow, card);
  flow.y += 7;
  steps(flow, card);
  footers(doc, { label: footerLabel(doc, card, input.printedOn), printedOn: input.printedOn });
}

/** The recipe card as a PDF file, built on the device; jsPDF loads on the first call. */
export async function buildCookPdf(input: CookPdfInput): Promise<Blob> {
  const doc = await createPdf({ title: `${input.card.name} · ${input.card.businessName}` });
  drawCookCard(doc, input);
  return doc.output('blob');
}
