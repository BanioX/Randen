import {
  formatSwissDate,
  planSlotLabel,
  type LocalDate,
  type PlanDay,
  type PlanEntryView,
  type PlanLineDay,
  type PlanSlot,
  type PlanWeek,
} from '@randen/core';
import type { jsPDF } from 'jspdf';
import type { Money } from '../../app/money-format';
import { createPdf } from '../../ui/pdf/create';
import {
  BOTTOM,
  CONTENT_WIDTH,
  footers,
  heading,
  lineHeight,
  paragraph,
  PDF_COLOR,
  room,
  startFlow,
  table,
  titleBlock,
  TOP,
  wrap,
  type Flow,
  type TableColumn,
  type TextStyle,
} from '../../ui/pdf/kit';
import { productionMessages } from './messages';
import { dayTotals, entryStatus, lineDeclaration, lineWarning, planTitle } from './print-text';
import { isoWeekNumber, shortDay } from './shared';

const t = productionMessages;
const c = t.print.columns;

/**
 * What the week of the plan prints, from the page's own query (`plan.week`): so the page and
 * the PDF always agree (ADR-0019).
 */
export interface PlanPdfInput {
  businessName: string;
  week: PlanWeek;
  /** The meals of the week in plan order, as the page shows them. */
  slots: readonly PlanSlot[];
  /** «Erweitert»: the margin of each dish and the revenue of each day, as on the page. */
  detailed: boolean;
  money: Money;
  /** The Swiss calendar day of printing, for the footer. */
  printedOn: LocalDate;
}

const SIZE = 9.5;
const LINES_SIZE = 9;
const MUTED: TextStyle = { size: 9, color: PDF_COLOR.muted };
const WARNING: TextStyle = { size: 9, color: PDF_COLOR.danger, bold: true };

/**
 * The dishes of a day, one row each: meal, dish, line, portions and, where something stands in
 * it, the status (`withStatus`).
 */
function entryColumns(withStatus: boolean, detailed: boolean): TableColumn<PlanEntryView>[] {
  const columns: TableColumn<PlanEntryView>[] = [
    { header: c.slot, width: 1.15, text: (entry) => planSlotLabel(entry.slot) },
    { header: c.dish, width: 3.4, bold: true, text: (entry) => entry.recipeName },
    { header: c.line, width: 1.5, text: (entry) => entry.lineName ?? '–' },
    { header: c.portions, width: 1.1, align: 'right', text: (entry) => String(entry.portions) },
  ];
  return withStatus
    ? [...columns, { header: c.status, width: 1.9, text: (entry) => entryStatus(entry, detailed) }]
    : columns;
}

/** The lines of a day with what they declare, as under each day on the page. */
const LINE_COLUMNS: TableColumn<PlanLineDay>[] = [
  { header: c.line, width: 1.5, bold: true, text: (line) => t.plan.lineAllergens(line.name) },
  { header: c.allergens, width: 5, text: (line) => lineDeclaration(line) },
];

/**
 * About how high a day comes out, to start it on a new page rather than split it: every row as
 * many lines as its longest cell wraps to, with the padding of the kit's table.
 */
function dayHeight(
  doc: jsPDF,
  day: PlanDay,
  columns: readonly TableColumn<PlanEntryView>[],
): number {
  const row = (size: number, lines: number) =>
    lines * lineHeight({ size, color: PDF_COLOR.ink }) + 3.2;
  const total = columns.reduce((sum, column) => sum + column.width, 0);
  const cells = (entry: PlanEntryView) =>
    Math.max(
      1,
      ...columns.map(
        (column) =>
          wrap(doc, column.text(entry), (CONTENT_WIDTH * column.width) / total - 3, {
            size: SIZE,
            color: PDF_COLOR.ink,
            bold: column.bold,
          }).length,
      ),
    );
  const entries = day.entries.reduce(
    (sum, entry) => sum + row(SIZE, cells(entry)),
    row(SIZE - 1, 1),
  );
  const lines = day.lines.reduce(
    (sum, line) => sum + row(LINES_SIZE, 1) + line.warnings.length * lineHeight(WARNING),
    row(LINES_SIZE - 1, 1),
  );
  return 8 + entries + 3 + lines + 3 + lineHeight(MUTED);
}

/** One day under its heading: the dishes, the lines with their allergens and warnings, the totals. */
function dayBlock(flow: Flow, day: PlanDay, input: PlanPdfInput, withStatus: boolean): void {
  const { doc } = flow;
  const weekday = (new Date(`${day.date}T00:00:00Z`).getUTCDay() + 6) % 7;
  const columns = entryColumns(withStatus, input.detailed);
  if (day.entries.length > 0) {
    // A day that fits on a page starts on a new one rather than break in two.
    const height = dayHeight(doc, day, columns);
    if (height <= BOTTOM - TOP) {
      room(flow, height);
    }
  }
  heading(flow, shortDay(day.date, weekday), 20);
  if (day.entries.length === 0) {
    paragraph(flow, t.plan.emptyDay, MUTED);
    return;
  }

  const rows = input.slots.flatMap((slot) => day.entries.filter((entry) => entry.slot === slot));
  table(flow, columns, rows, { size: SIZE });

  if (day.lines.length > 0) {
    flow.y += 3;
    table(flow, LINE_COLUMNS, day.lines, { size: LINES_SIZE });
    for (const line of day.lines) {
      for (const warning of line.warnings) {
        flow.y += 1;
        paragraph(flow, `${t.plan.lineAllergens(line.name)}: ${lineWarning(warning)}`, WARNING);
      }
    }
  }

  flow.y += 2.5;
  const revenue = input.detailed
    ? t.plan.dayRevenue(
        input.money.format(day.netRevenueRappen),
        input.money.format(day.costRappen),
      )
    : undefined;
  paragraph(flow, dayTotals(day, revenue).join(' · '), MUTED);
}

/** Draws the week onto `doc`: one block per day under its heading, light colours only. */
export function drawPlanWeek(doc: jsPDF, input: PlanPdfInput): void {
  const { week } = input;
  const title = planTitle(isoWeekNumber(week.weekStart));
  const flow = startFlow(doc);
  titleBlock(flow, {
    kicker: input.businessName,
    title,
    subtitle: t.plan.weekRange(formatSwissDate(week.weekStart), formatSwissDate(week.weekEnd)),
  });
  // The status column only where something stands in it: a produced dish, or the margins.
  const withStatus = input.detailed || week.days.some((day) => day.entries.some((e) => e.produced));
  week.days.forEach((day, index) => {
    if (index > 0) {
      flow.y += 5;
    }
    dayBlock(flow, day, input, withStatus);
  });
  footers(doc, { label: `${title} · ${input.businessName}`, printedOn: input.printedOn });
}

/** The week of the plan as a PDF file, built on the device; jsPDF loads on the first call. */
export async function buildPlanPdf(input: PlanPdfInput): Promise<Blob> {
  const doc = await createPdf({
    title: `${planTitle(isoWeekNumber(input.week.weekStart))} · ${input.businessName}`,
  });
  drawPlanWeek(doc, input);
  return doc.output('blob');
}
