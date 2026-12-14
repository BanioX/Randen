import { daysBetween, type LocalDate } from '@randen/core';
import type { jsPDF } from 'jspdf';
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
  textHeight,
  titleBlock,
  TOP,
  type Flow,
  type TableColumn,
  type TextStyle,
} from '../../ui/pdf/kit';
import { haccpMessages } from './messages';
import {
  areaName,
  cellText,
  clockText,
  dayText,
  degrees,
  deviationText,
  kindText,
  longDay,
  mondayOf,
  rangeText,
  resultText,
  storageText,
  weekdayDayText,
} from './shared';
import type { ReportView } from './types';

const t = haccpMessages;
const r = haccpMessages.report;

/**
 * What the report for the inspection prints, from the page's own query (`haccp.report`): the
 * page and the PDF read the same rows and write them with the same helpers (ADR-0019).
 */
export interface HaccpReportPdfInput {
  businessName: string;
  report: ReportView;
  /** The Swiss calendar day of printing. */
  printedOn: LocalDate;
}

const TEXT: TextStyle = { size: 10, color: PDF_COLOR.ink };
const SUMMARY: TextStyle = { size: 11, color: PDF_COLOR.ink };
const NOTE: TextStyle = { size: 9, color: PDF_COLOR.muted };
const TABLE_SIZE = 9;
/** Space between two sections. */
const SECTION_GAP = 6;
/** Storage areas per table: more would squeeze the readings into slivers on A4 portrait. */
const AREAS_PER_TABLE = 4;
/** A block taller than this may start low on a page; it runs on, row by row. */
const MAX_KEEP = BOTTOM - TOP - 40;

type Area = ReportView['areas'][number];
type Reading = ReportView['food'][number];
type Task = ReportView['tasks'][number];
type Receipt = ReportView['receipts'][number];

/** About how tall a head row and `rows` single-line rows of a kit table are. */
function tableHeight(rows: number): number {
  const head = lineHeight({ size: TABLE_SIZE - 1, color: PDF_COLOR.muted }) + 3.2;
  return head + rows * (lineHeight({ size: TABLE_SIZE, color: PDF_COLOR.ink }) + 3.2);
}

/** A section: its heading, kept on a page with the first lines of what follows. */
function section(flow: Flow, title: string, keep: number, draw: () => void): void {
  heading(flow, title, keep);
  draw();
  flow.y += SECTION_GAP;
}

/** A calm sentence where a section has nothing to show, as on the page. */
function empty(flow: Flow, text: string): void {
  paragraph(flow, text, TEXT);
}

/** The areas in groups of at most `AREAS_PER_TABLE`, each a table of its own. */
function areaGroups(areas: readonly Area[]): Area[][] {
  const groups: Area[][] = [];
  for (let index = 0; index < areas.length; index += AREAS_PER_TABLE) {
    groups.push(areas.slice(index, index + AREAS_PER_TABLE));
  }
  return groups;
}

/** The storage of every day and area: one row per day, one column per area. */
function storage(flow: Flow, report: ReportView): void {
  areaGroups(report.areas).forEach((group, index) => {
    if (index > 0) {
      flow.y += 4;
    }
    const columns: TableColumn<LocalDate>[] = [
      { header: r.storage.day, width: 1.1, bold: true, text: (on) => dayText(on) },
      ...group.map<TableColumn<LocalDate>>((area) => ({
        header: areaName(area),
        width: 2,
        align: 'right',
        text: (on) => storageText(area, on),
      })),
      // A short last group keeps the width of the full ones.
      ...(group.length < AREAS_PER_TABLE && report.areas.length > AREAS_PER_TABLE
        ? [{ header: '', width: 2 * (AREAS_PER_TABLE - group.length), text: () => '' }]
        : []),
    ];
    table(flow, columns, report.days, { size: TABLE_SIZE });
  });
}

const DEVIATION_COLUMNS: readonly TableColumn<Reading>[] = [
  {
    header: t.temperatures.table.when,
    width: 1.3,
    text: (row) => `${dayText(row.on)} ${clockText(row.measuredAt)}`,
  },
  { header: t.temperatures.table.what, width: 1.9, text: (row) => deviationText(row) },
  {
    header: t.temperatures.table.value,
    width: 0.9,
    align: 'right',
    text: (row) => degrees(row.deciC),
  },
  {
    header: t.temperatures.table.action,
    width: 3,
    text: (row) => row.action ?? r.deviations.noAction,
  },
  { header: t.temperatures.table.who, width: 1.4, text: (row) => row.measuredByName },
];

/** Every column of the food readings, also those the phone hides. */
const FOOD_COLUMNS: readonly TableColumn<Reading>[] = [
  {
    header: t.temperatures.table.when,
    width: 1.3,
    text: (row) => `${dayText(row.on)} ${clockText(row.measuredAt)}`,
  },
  {
    header: t.temperatures.table.what,
    width: 1.9,
    text: (row) => row.label ?? kindText(row.kind),
  },
  {
    header: t.temperatures.table.value,
    width: 0.9,
    align: 'right',
    text: (row) => degrees(row.deciC),
  },
  {
    header: r.food.limitTitle,
    width: 2.4,
    text: (row) => {
      const range = rangeText(row.minDeciC, row.maxDeciC);
      return range === undefined ? '–' : r.food.limit(range);
    },
  },
  { header: t.temperatures.table.result, width: 1.1, text: (row) => resultText(row.ok) },
  { header: t.temperatures.table.who, width: 1, text: (row) => row.measuredByName },
];

/** Every column of the goods receipts, also those the phone hides. */
const RECEIPT_COLUMNS: readonly TableColumn<Receipt>[] = [
  { header: r.storage.day, width: 1.1, text: (row) => dayText(row.receivedOn) },
  { header: r.receipts.supplier, width: 2.4, text: (row) => row.supplierName },
  { header: r.receipts.document, width: 1.4, text: (row) => row.documentNumber ?? '–' },
  {
    header: r.receipts.temperature,
    width: 1.2,
    align: 'right',
    text: (row) => (row.tempDeciC === undefined ? '–' : degrees(row.tempDeciC)),
  },
  {
    header: r.receipts.check,
    width: 1.1,
    text: (row) => (row.checkOk ? r.receipts.yes : r.receipts.no),
  },
  { header: r.receipts.by, width: 0.8, text: (row) => row.initials },
];

/** The days of the period, Monday to Sunday: one matrix per week fits A4 portrait. */
function weeks(days: readonly LocalDate[]): LocalDate[][] {
  const groups: LocalDate[][] = [];
  let current: LocalDate | undefined;
  for (const on of days) {
    const monday = mondayOf(on);
    if (monday !== current) {
      groups.push([]);
      current = monday;
    }
    groups.at(-1)?.push(on);
  }
  return groups;
}

/** How often a task was done in the period, as the page writes it next to the name. */
function countText(task: Task): string {
  const count = r.tasks.due(task.dueCount, task.doneCount);
  return `${count}${task.frequency === 'monthly' ? `, ${r.tasks.monthly}` : ''}`;
}

/** The shares of the width of the task names and of the count in the matrix; each day takes 1. */
const TASK_WIDTH = 3.4;
const COUNT_WIDTH = 1.8;

/** An empty column, so the days of a week cut by the period stand under their weekday. */
function filler(days: number): TableColumn<Task>[] {
  return days > 0 ? [{ header: '', width: days, text: () => '' }] : [];
}

/**
 * How tall one week of the matrix is: its head row and a row per task, each as tall as its
 * wrapped name. The same for every week, since every week lists every task.
 */
function weekHeight(doc: jsPDF, tasks: readonly Task[]): number {
  const style: TextStyle = { size: TABLE_SIZE, color: PDF_COLOR.ink };
  const share = CONTENT_WIDTH / (TASK_WIDTH + 7 + COUNT_WIDTH);
  const nameWidth = TASK_WIDTH * share - 1.5;
  const countWidth = COUNT_WIDTH * share - 1.5;
  return tasks.reduce(
    (sum, task) =>
      sum +
      Math.max(
        textHeight(doc, task.name, nameWidth, style),
        textHeight(doc, countText(task), countWidth, style),
      ) +
      3.2,
    tableHeight(0),
  );
}

/**
 * The cleaning matrix: a table per week, a row per task, a column per day with the initials of
 * who did it, and last how often the task was done in the whole period, as on the page. The
 * days stand under their weekday also in a week the period cuts, and a week stays on one page
 * when a page holds it.
 */
function matrix(flow: Flow, report: ReportView, height: number): void {
  weeks(report.days).forEach((week, index) => {
    if (index > 0) {
      flow.y += 4;
    }
    if (height <= MAX_KEEP) {
      room(flow, height);
    }
    const first = week[0];
    const before = first === undefined ? 0 : daysBetween(mondayOf(first), first);
    const columns: TableColumn<Task>[] = [
      { header: r.tasks.task, width: TASK_WIDTH, text: (task) => task.name },
      ...filler(before),
      ...week.map<TableColumn<Task>>((on) => ({
        header: weekdayDayText(on),
        width: 1,
        text: (task) => {
          const cell = task.cells.find((entry) => entry.on === on);
          return cell === undefined ? '' : cellText(cell);
        },
      })),
      ...filler(7 - before - week.length),
      { header: r.tasks.doneTitle, width: COUNT_WIDTH, text: countText },
    ];
    table(flow, columns, report.tasks, { size: TABLE_SIZE });
  });
  flow.y += 2;
  paragraph(flow, r.tasks.legend, NOTE);
}

/** The summary in one paragraph, as the page answers first. */
function summary(report: ReportView): string {
  const counts = report.counts;
  return [
    r.summary(counts.measurements, counts.outOfRange, counts.missingDays),
    r.summaryTasks(counts.tasksDone, counts.tasksDue),
    r.summaryReceipts(counts.receipts, counts.receiptsNotOk),
  ].join(' ');
}

/** Draws the report onto `doc`: what the printed report holds, every column, light colours only. */
export function drawHaccpReport(doc: jsPDF, input: HaccpReportPdfInput): void {
  const { report } = input;
  const flow = startFlow(doc);
  titleBlock(flow, {
    kicker: input.businessName,
    title: r.title,
    subtitle: r.period(longDay(report.from), longDay(report.to)),
  });
  paragraph(flow, summary(report), SUMMARY, { after: 2 });
  paragraph(flow, r.disclaimer, { ...NOTE, size: 9.5 }, { after: SECTION_GAP });

  const firstRows = tableHeight(2);
  section(flow, r.storage.title, firstRows, () => {
    if (report.areas.length === 0) {
      empty(flow, r.storage.empty);
    } else {
      storage(flow, report);
    }
  });
  section(flow, r.deviations.title, firstRows, () => {
    if (report.deviations.length === 0) {
      empty(flow, r.deviations.empty);
    } else {
      table(flow, DEVIATION_COLUMNS, report.deviations, { size: TABLE_SIZE });
    }
  });
  section(flow, r.food.title, firstRows, () => {
    if (report.food.length === 0) {
      empty(flow, r.food.empty);
    } else {
      table(flow, FOOD_COLUMNS, report.food, { size: TABLE_SIZE });
    }
  });
  const week = weekHeight(doc, report.tasks);
  // The heading keeps the first week with it, and the 1.5 mm it leaves below itself.
  section(flow, r.tasks.title, week <= MAX_KEEP ? week + 1.5 : firstRows, () => {
    if (report.tasks.length === 0) {
      empty(flow, r.tasks.empty);
    } else {
      matrix(flow, report, week);
    }
  });
  section(flow, r.receipts.title, firstRows, () => {
    if (report.receipts.length === 0) {
      empty(flow, r.receipts.empty);
    } else {
      table(flow, RECEIPT_COLUMNS, report.receipts, { size: TABLE_SIZE });
    }
  });
  const missing =
    report.missingDays.length === 0
      ? r.missing.empty
      : r.missing.text(report.missingDays.map(longDay).join(', '));
  section(flow, r.missing.title, textHeight(doc, missing, CONTENT_WIDTH, TEXT), () => {
    paragraph(flow, missing, TEXT);
  });
  const people = report.people.map((person) => r.people.line(person.initials, person.name));
  if (people.length > 0) {
    section(flow, r.people.title, people.length * lineHeight(TEXT), () => {
      for (const line of people) {
        paragraph(flow, line, TEXT);
      }
    });
  }

  footers(doc, { label: `${r.title} · ${input.businessName}`, printedOn: input.printedOn });
}

/** The report for the inspection as a PDF file, built on the device; jsPDF loads on the first call. */
export async function buildHaccpReportPdf(input: HaccpReportPdfInput): Promise<Blob> {
  const doc = await createPdf({ title: `${r.title} · ${input.businessName}` });
  drawHaccpReport(doc, input);
  return doc.output('blob');
}
