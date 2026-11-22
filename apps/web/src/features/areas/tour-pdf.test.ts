import { localDate, type OperationOutput } from '@randen/core';
import {
  createTestContext,
  seedKitchen,
  type Kitchen,
  type TestContext,
} from '@randen/core/testing';
import { describe, expect, it } from 'vitest';
import { fileMessages } from '../../ui/messages.files';
import { readPdf } from '../../ui/pdf/test-helpers';
import { areasMessages } from './messages';
import { tourFileName } from './tour-handout';
import { buildTourPdf, preparePhoto, type TourPdfInput } from './tour-pdf';

const t = areasMessages.tour;
/** A real JPEG of 8 × 6 pixels in Rotwein: jsPDF reads its size and embeds it. */
const JPEG =
  'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAAAAAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAGAAgDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAABAb/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCDAHWz/9k=';
const DRAWING =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3'/%3E%3C/svg%3E";
const PRINTED_ON = localDate('2026-11-22');

/** The test kitchen, as the tour page reads it (`tour.get`), after `prepare`. */
async function kitchenTour(
  prepare?: (context: TestContext, kitchen: Kitchen) => Promise<void>,
): Promise<OperationOutput<'tour.get'>> {
  const context = await createTestContext();
  const kitchen = await seedKitchen(context);
  await prepare?.(context, kitchen);
  return context.useCases['tour.get']({ businessId: context.businessId });
}

function input(tour: OperationOutput<'tour.get'>): TourPdfInput {
  return { businessName: 'Testküche', tour, printedOn: PRINTED_ON };
}

/** The number of images a PDF embeds. */
async function images(blob: Blob): Promise<number> {
  const data = Buffer.from(await blob.arrayBuffer()).toString('latin1');
  return data.match(/\/Subtype \/Image/g)?.length ?? 0;
}

describe('the handout of the tour as a PDF', () => {
  it('holds what the printed page holds: every area, its spots and what lies there', async () => {
    const blob = await buildTourPdf(input(await kitchenTour()));
    expect(blob.type).toBe('application/pdf');
    const { lines, text, pages } = await readPdf(blob);
    expect(pages).toBe(1);
    expect(lines).toContain(areasMessages.title.toLocaleUpperCase('de-CH'));
    expect(lines).toContain(t.title);
    expect(lines).toContain('Testküche · Stand 22.11.2026');
    // The areas as the captions of the printed page, in the kit's small capitals.
    expect(lines).toContain('KÜHLZELLE · 0 BIS 5 °C');
    expect(lines).toContain('TIEFKÜHLZELLE · HÖCHSTENS -18 °C');
    expect(lines).toContain(t.pdfColumns.spot);
    expect(lines).toContain(t.liesHere);
    expect(lines).toContain('Schublade Fleisch');
    expect(lines).toContain('Rindsentrecôte');
    expect(lines).toContain(t.unplaced);
    expect(text.replace(/\n/g, ' ')).toContain('Butter, Eier, Lachsfilet, Rotweinjus, Vollrahm');
    expect(lines).toContain('Regal 1, oben');
    // The freezer has no spots: the whole area is one row, with nothing in it yet.
    expect(lines).toContain(t.wholeArea);
    expect(lines).toContain(t.nothingHere);
    expect(lines).toContain(t.printPhotoMissing);
    expect(lines).toContain(`${t.title} · Testküche · ${fileMessages.pdf.printedOn('22.11.2026')}`);
    expect(lines).toContain(fileMessages.pdf.page(1, 1));
    expect(await images(blob)).toBe(0);
  });

  it('shows the photo of a spot and its note, and counts what does not fit', async () => {
    const tour = await kitchenTour(async (context, kitchen) => {
      const { spotId } = await context.useCases['spots.create']({
        commandId: context.cmd(),
        businessId: context.businessId,
        areaId: kitchen.areas.cold.id,
        name: 'Regal Milch',
        note: 'Links, zweites Brett',
        photo: JPEG,
      });
      await context.useCases['spots.assign']({
        commandId: context.cmd(),
        businessId: context.businessId,
        areaId: kitchen.areas.cold.id,
        spotId,
        articleIds: [
          kitchen.articles.cream.id,
          kitchen.articles.butter.id,
          kitchen.articles.eggs.id,
          kitchen.articles.salmon.id,
          kitchen.articles.jus.id,
          kitchen.articles.flour.id,
          kitchen.articles.onions.id,
          kitchen.articles.potatoes.id,
          kitchen.articles.redWine.id,
        ],
      });
    });
    const blob = await buildTourPdf(input(tour));
    const { lines, text } = await readPdf(blob);
    expect(lines).toContain('Regal Milch');
    expect(lines).toContain('Links, zweites Brett');
    expect(text.replace(/\n/g, ' ')).toContain(t.more(1));
    expect(await images(blob)).toBe(1);
  });

  it('leaves the cell empty for a photo it cannot draw, and never calls it missing', async () => {
    const tour = await kitchenTour(async (context, kitchen) => {
      await context.useCases['spots.update']({
        commandId: context.cmd(),
        businessId: context.businessId,
        spotId: kitchen.spots.meatDrawer.id,
        photo: DRAWING,
      });
    });
    // Without a canvas the drawings of the demo cannot become a JPEG.
    expect(await preparePhoto(DRAWING)).toBeUndefined();
    const blob = await buildTourPdf(input(tour));
    const { lines } = await readPdf(blob);
    expect(lines).toContain('Schublade Fleisch');
    expect(await images(blob)).toBe(0);
    // The drawer has a photo: one «kein Foto» less than in the kitchen without any.
    const plain = await readPdf(await buildTourPdf(input(await kitchenTour())));
    const missing = (all: string[]) => all.filter((line) => line === t.printPhotoMissing).length;
    expect(missing(lines)).toBe(missing(plain.lines) - 1);
  });

  it('runs onto more pages for a large kitchen, the area and the head row on every page', async () => {
    const tour = await kitchenTour(async (context, kitchen) => {
      for (let index = 1; index <= 40; index += 1) {
        await context.useCases['spots.create']({
          commandId: context.cmd(),
          businessId: context.businessId,
          areaId: kitchen.areas.dry.id,
          name: `Regal ${String(index + 1)}`,
          note: 'Links neben der Tür, auf Augenhöhe',
          photo: JPEG,
        });
      }
    });
    const blob = await buildTourPdf(input(tour));
    const { lines, pages } = await readPdf(blob);
    expect(pages).toBeGreaterThan(1);
    expect(lines).toContain('Regal 41');
    const dry = lines.filter((line) => line === 'TROCKENLAGER');
    expect(dry.length).toBe(pages);
    expect(lines.filter((line) => line === t.liesHere).length).toBeGreaterThanOrEqual(pages + 1);
    expect(lines).toContain(fileMessages.pdf.page(pages, pages));
    // The same photo is embedded once.
    expect(await images(blob)).toBe(1);
  });

  it('names the file after the subject and the day', () => {
    expect(tourFileName(PRINTED_ON)).toBe('rundgang-2026-11-22.pdf');
  });
});
