import { localDate, type OperationOutput } from '@randen/core';
import { createTestContext, seedKitchen } from '@randen/core/testing';
import { describe, expect, it } from 'vitest';
import { fileMessages } from '../../ui/messages.files';
import { readPdf } from '../../ui/pdf/test-helpers';
import { buildCountSheetPdf, type CountSheetPdfInput } from './count-pdf';
import { countSheetFileName } from './file-names';
import { stockMessages } from './messages';

const t = stockMessages.count;

/** The count sheet of the test kitchen as the page reads it (`stock.countSheet`). */
async function countSheet(area?: 'cold' | 'dry'): Promise<OperationOutput<'stock.countSheet'>> {
  const context = await createTestContext();
  const kitchen = await seedKitchen(context);
  return context.useCases['stock.countSheet']({
    businessId: context.businessId,
    ...(area === undefined ? {} : { areaId: kitchen.areas[area].id }),
  });
}

function input(sheet: OperationOutput<'stock.countSheet'>): CountSheetPdfInput {
  return {
    businessName: 'Testküche',
    day: localDate('2026-11-14'),
    sheet,
    printedOn: localDate('2026-11-14'),
  };
}

describe('the count sheet as a PDF', () => {
  it('holds what the printed sheet holds: the day, every lot per area with what is expected', async () => {
    const blob = await buildCountSheetPdf(input(await countSheet()));
    expect(blob.type).toBe('application/pdf');
    const { lines, pages } = await readPdf(blob);
    expect(pages).toBe(1);
    expect(lines).toContain('INVENTUR');
    expect(lines).toContain('Zählblatt');
    expect(lines).toContain('Testküche · 14.11.2026');
    expect(lines).toContain('KÜHLZELLE');
    expect(lines).toContain('TROCKENLAGER');
    for (const header of ['Artikel', 'Datum', 'Platz', 'Soll', 'Gezählt']) {
      expect(lines.filter((line) => line === header)).toHaveLength(2);
    }
    // The eggs: date, expected quantity; the flour: its spot; the wine: no date.
    expect(lines).toContain('Eier');
    expect(lines).toContain('28.11.2026');
    expect(lines).toContain('60 Stk.');
    expect(lines).toContain('Weissmehl');
    expect(lines).toContain('Regal 1, oben');
    expect(lines).toContain('3 kg');
    expect(lines).toContain('Rotwein zum Kochen');
    expect(lines).toContain('ohne Datum');
    expect(lines).toContain('Schublade Fleisch');
    expect(lines).toContain('Gezählt von:');
    expect(lines).toContain(`Zählblatt · Testküche · ${fileMessages.pdf.printedOn('14.11.2026')}`);
    expect(lines).toContain(fileMessages.pdf.page(1, 1));
  });

  it('prints one area alone, as the page counts it', async () => {
    const { lines } = await readPdf(await buildCountSheetPdf(input(await countSheet('dry'))));
    expect(lines).toContain('TROCKENLAGER');
    expect(lines).toContain('Weissmehl');
    expect(lines).not.toContain('KÜHLZELLE');
    expect(lines).not.toContain('Eier');
  });

  it('says so when there is nothing to count, and keeps the line to sign', async () => {
    const empty = { areas: [], lotCount: 0 };
    const { lines } = await readPdf(await buildCountSheetPdf(input(empty)));
    expect(lines).toContain(t.emptyTitle);
    expect(lines).not.toContain('Soll');
    expect(lines).toContain('Gezählt von:');
  });

  it('runs onto more pages for a long sheet, naming the area where it goes on', async () => {
    const sheet = await countSheet();
    const cold = sheet.areas[0];
    if (cold === undefined) {
      throw new Error('The sheet has no area');
    }
    const lots = Array.from({ length: 10 }, () => cold.lots).flat();
    const long = { areas: [{ ...cold, lots }], lotCount: lots.length };
    const { lines, pages } = await readPdf(await buildCountSheetPdf(input(long)));
    expect(lots).toHaveLength(60);
    expect(pages).toBeGreaterThan(1);
    expect(lines.filter((line) => line === 'Soll')).toHaveLength(pages);
    expect(lines.filter((line) => line === 'KÜHLZELLE, FORTSETZUNG')).toHaveLength(pages - 1);
    expect(lines.filter((line) => line === 'Eier')).toHaveLength(10);
    expect(lines).toContain('Gezählt von:');
    expect(lines).toContain(fileMessages.pdf.page(pages, pages));
  });

  it('names the file with the subject, the area and the day, in lowercase ASCII', () => {
    expect(countSheetFileName(localDate('2026-11-14'))).toBe('zaehlblatt-2026-11-14.pdf');
    expect(countSheetFileName(localDate('2026-11-14'), 'Kühlzelle')).toBe(
      'zaehlblatt-kuehlzelle-2026-11-14.pdf',
    );
  });
});
