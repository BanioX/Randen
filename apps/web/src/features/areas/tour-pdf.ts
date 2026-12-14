import { formatSwissDate, type LocalDate, type OperationOutput, type Photo } from '@randen/core';
import type { jsPDF } from 'jspdf';
import { createPdf } from '../../ui/pdf/create';
import {
  CONTENT_WIDTH,
  footers,
  heading,
  lineHeight,
  PAGE,
  PDF_COLOR,
  room,
  rule,
  startFlow,
  titleBlock,
  wrap,
  write,
  type Flow,
  type TextStyle,
} from '../../ui/pdf/kit';
import { areasMessages } from './messages';
import { areaCaption, handoutRows, type HandoutRow } from './tour-handout';

const t = areasMessages.tour;

/**
 * What the handout of the tour prints, from the page's own query (`tour.get`): every area with
 * its spots, a small photo, the note and what lies there (ADR-0019).
 */
export interface TourPdfInput {
  businessName: string;
  tour: OperationOutput<'tour.get'>;
  /** The Swiss calendar day of printing: «Stand» below the title, and the footer. */
  printedOn: LocalDate;
}

/** A photo as the PDF embeds it: JPEG or PNG, the two formats jsPDF draws without help. */
export interface PdfPhoto {
  data: string;
  format: 'JPEG' | 'PNG';
}

/** Turns a photo of the app into one the PDF embeds, or `undefined` when that is not possible. */
export type PreparePhoto = (photo: Photo) => Promise<PdfPhoto | undefined>;

/** The photo in the PDF, 4:3 like the photo of the printed page. */
const PHOTO = { width: 24, height: 18, radius: 1.5 } as const;
/** The photo drawn for the PDF: sharp at the size of the cell, a few kilobytes as JPEG. */
const RASTER = { width: 384, height: 288, quality: 0.85 } as const;

/** A JPEG or PNG as it is, for jsPDF to embed directly. */
function asIs(photo: Photo): PdfPhoto | undefined {
  if (photo.startsWith('data:image/jpeg')) {
    return { data: photo, format: 'JPEG' };
  }
  if (photo.startsWith('data:image/png')) {
    return { data: photo, format: 'PNG' };
  }
  return undefined;
}

/**
 * The photo drawn onto a canvas, cut to 4:3 from the middle like the printed page does, as a
 * small JPEG. The kit draws no images, and jsPDF knows no SVG (the drawings of the demo) and no
 * WebP without its optional parts (ADR-0019, point 6): the browser draws them all instead.
 * Without a canvas (a test runner) it gives up.
 */
async function drawn(photo: Photo): Promise<PdfPhoto | undefined> {
  if (typeof document === 'undefined') {
    return undefined;
  }
  const image = document.createElement('img');
  if (typeof image.decode !== 'function') {
    return undefined;
  }
  image.src = photo;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = RASTER.width;
  canvas.height = RASTER.height;
  const context = canvas.getContext('2d');
  if (context === null) {
    return undefined;
  }
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, RASTER.width, RASTER.height);
  // A drawing without a size of its own fills the frame.
  const width = image.naturalWidth || RASTER.width;
  const height = image.naturalHeight || RASTER.height;
  const scale = Math.max(RASTER.width / width, RASTER.height / height);
  context.drawImage(
    image,
    (RASTER.width - width * scale) / 2,
    (RASTER.height - height * scale) / 2,
    width * scale,
    height * scale,
  );
  return { data: canvas.toDataURL('image/jpeg', RASTER.quality), format: 'JPEG' };
}

/**
 * The browser's way to a photo for the PDF: drawn small onto a canvas, or else a JPEG or PNG as
 * it is. A photo that neither way reads leaves its cell empty; the PDF never claims it is missing.
 */
export const preparePhoto: PreparePhoto = async (photo) => {
  try {
    const small = await drawn(photo);
    if (small !== undefined) {
      return small;
    }
  } catch {
    // The browser could not read or draw it: as it is, if jsPDF can.
  }
  return asIs(photo);
};

const SIZE = 9.5;
const PADDING = 1.6;
const GAP = 3;
const NAME: TextStyle = { size: SIZE, color: PDF_COLOR.ink, bold: true };
const NOTE: TextStyle = { size: SIZE - 0.5, color: PDF_COLOR.ink };
const TEXT: TextStyle = { size: SIZE, color: PDF_COLOR.ink };
const QUIET: TextStyle = { size: SIZE, color: PDF_COLOR.muted };
const NO_PHOTO: TextStyle = { size: SIZE - 1.5, color: PDF_COLOR.muted };
const HEAD: TextStyle = { size: SIZE - 1, color: PDF_COLOR.muted, bold: true };
/** The height of an area's caption, as the kit's `heading` draws it. */
const CAPTION_HEIGHT = lineHeight({ size: 9.5, color: PDF_COLOR.accent }) + 1.5;

/** The three columns: the photo, the spot with its note, and what lies there. */
const COLUMNS = (() => {
  const photo = { x: PAGE.margin, width: PHOTO.width };
  const spot = { x: photo.x + PHOTO.width + GAP, width: CONTENT_WIDTH * 0.34 };
  const contents = { x: spot.x + spot.width + GAP, width: 0 };
  contents.width = PAGE.width - PAGE.margin - contents.x;
  return { photo, spot, contents };
})();

/** A row measured before it is drawn, so it never splits across two pages. */
interface Laid {
  row: HandoutRow;
  photo: PdfPhoto | undefined;
  name: string[];
  note: string[];
  contents: string[];
  height: number;
}

function lay(doc: jsPDF, row: HandoutRow, photo: PdfPhoto | undefined): Laid {
  const name = wrap(doc, row.name, COLUMNS.spot.width, NAME);
  const note = row.note === undefined ? [] : wrap(doc, row.note, COLUMNS.spot.width, NOTE);
  const contents = wrap(doc, row.contents, COLUMNS.contents.width, row.empty ? QUIET : TEXT);
  const text = Math.max(
    name.length * lineHeight(NAME) + (note.length === 0 ? 0 : 0.6 + note.length * lineHeight(NOTE)),
    contents.length * lineHeight(TEXT),
    lineHeight(NO_PHOTO),
  );
  const height = Math.max(text, row.photo === undefined ? 0 : PHOTO.height) + 2 * PADDING;
  return { row, photo, name, note, contents, height };
}

/** The photo, contained in its 4:3 cell with soft corners; a photo jsPDF cannot read is left out. */
function drawPhoto(doc: jsPDF, photo: PdfPhoto, x: number, y: number): void {
  let size: { width: number; height: number };
  try {
    size = doc.getImageProperties(photo.data);
  } catch {
    return;
  }
  const scale = Math.min(PHOTO.width / size.width, PHOTO.height / size.height);
  const w = size.width * scale;
  const h = size.height * scale;
  const left = x + (PHOTO.width - w) / 2;
  const top = y + (PHOTO.height - h) / 2;
  doc.saveGraphicsState();
  try {
    doc.roundedRect(left, top, w, h, PHOTO.radius, PHOTO.radius, null);
    doc.clip();
    doc.discardPath();
    doc.addImage(photo.data, photo.format, left, top, w, h, undefined, 'FAST');
  } catch {
    // Left out: the cell stays empty.
  } finally {
    doc.restoreGraphicsState();
  }
}

function drawLines(doc: jsPDF, lines: readonly string[], x: number, y: number, style: TextStyle) {
  lines.forEach((line, index) => {
    write(doc, line, x, y + index * lineHeight(style), { ...style, baseline: 'top' });
  });
}

function drawRow(flow: Flow, laid: Laid): void {
  const { doc } = flow;
  const top = flow.y + PADDING;
  if (laid.photo !== undefined) {
    drawPhoto(doc, laid.photo, COLUMNS.photo.x, top);
  } else if (laid.row.photo === undefined) {
    write(doc, t.printPhotoMissing, COLUMNS.photo.x, top, { ...NO_PHOTO, baseline: 'top' });
  }
  drawLines(doc, laid.name, COLUMNS.spot.x, top, NAME);
  drawLines(doc, laid.note, COLUMNS.spot.x, top + laid.name.length * lineHeight(NAME) + 0.6, NOTE);
  drawLines(doc, laid.contents, COLUMNS.contents.x, top, laid.row.empty ? QUIET : TEXT);
  flow.y += laid.height;
  rule(doc, flow.y);
}

const HEAD_HEIGHT = lineHeight(HEAD) + 2 * PADDING;

/** The caption of the area and the head row; both repeat where the area runs onto a new page. */
function drawHead(flow: Flow, caption: string): void {
  heading(flow, caption, 0);
  const top = flow.y + PADDING;
  write(flow.doc, t.pdfColumns.photo, COLUMNS.photo.x, top, { ...HEAD, baseline: 'top' });
  write(flow.doc, t.pdfColumns.spot, COLUMNS.spot.x, top, { ...HEAD, baseline: 'top' });
  write(flow.doc, t.liesHere, COLUMNS.contents.x, top, { ...HEAD, baseline: 'top' });
  flow.y += HEAD_HEIGHT;
  rule(flow.doc, flow.y, { color: PDF_COLOR.lineStrong });
}

/** One area as a table: caption, head row and its rows, a row never cut by a page. */
function area(flow: Flow, caption: string, rows: readonly Laid[]): void {
  // The caption never stands alone at the foot of a page.
  room(flow, CAPTION_HEIGHT + HEAD_HEIGHT + (rows[0]?.height ?? 0));
  drawHead(flow, caption);
  for (const laid of rows) {
    if (room(flow, laid.height)) {
      drawHead(flow, caption);
    }
    drawRow(flow, laid);
  }
  flow.y += 7;
}

/** Every photo of the handout, once each, ready for the PDF. */
async function photosOf(
  rows: readonly HandoutRow[],
  prepare: PreparePhoto,
): Promise<Map<Photo, PdfPhoto | undefined>> {
  const unique = [...new Set(rows.flatMap((row) => (row.photo === undefined ? [] : [row.photo])))];
  const ready = await Promise.all(unique.map((photo) => prepare(photo).catch(() => undefined)));
  return new Map(unique.map((photo, index) => [photo, ready[index]]));
}

/** Draws the handout onto `doc`: what the printed page holds, light colours only. */
export function drawTour(
  doc: jsPDF,
  input: TourPdfInput,
  photos: ReadonlyMap<Photo, PdfPhoto | undefined> = new Map(),
): void {
  const flow = startFlow(doc);
  titleBlock(flow, {
    kicker: areasMessages.title,
    title: t.title,
    subtitle: t.printMeta(input.businessName, formatSwissDate(input.printedOn)),
  });
  for (const each of input.tour.areas) {
    const rows = handoutRows(each).map((row) =>
      lay(doc, row, row.photo === undefined ? undefined : photos.get(row.photo)),
    );
    area(flow, areaCaption(each), rows);
  }
  footers(doc, { label: `${t.title} · ${input.businessName}`, printedOn: input.printedOn });
}

/** The handout as a PDF file, built on the device; jsPDF loads on the first call. */
export async function buildTourPdf(
  input: TourPdfInput,
  prepare: PreparePhoto = preparePhoto,
): Promise<Blob> {
  const photos = await photosOf(input.tour.areas.flatMap(handoutRows), prepare);
  const doc = await createPdf({ title: `${t.title} · ${input.businessName}` });
  drawTour(doc, input, photos);
  return doc.output('blob');
}
