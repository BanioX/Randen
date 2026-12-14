import { localDate, type ProductionLabel } from '@randen/core';
import { createTestContext, seedKitchen } from '@randen/core/testing';
import { describe, expect, it } from 'vitest';
import { fileMessages } from '../../ui/messages.files';
import { readPdf } from '../../ui/pdf/test-helpers';
import { buildLabelPdf, LABEL_WIDTH } from './label-pdf';
import { productionMessages } from './messages';
import { labelFileName } from './print-text';

const t = productionMessages;
/** Millimetres in PDF points. */
const MM = 72 / 25.4;

/** The label of one batch of Rotweinjus from the test kitchen, as the run page reads it. */
async function jusLabel(): Promise<{ label: ProductionLabel; code: string }> {
  const context = await createTestContext();
  const kitchen = await seedKitchen(context);
  const run = await context.useCases['production.record']({
    commandId: context.cmd(),
    businessId: context.businessId,
    recipeId: kitchen.recipes.jus.id,
    portions: 1,
  });
  const label = await context.useCases['production.label']({
    businessId: context.businessId,
    productionId: run.productionId,
  });
  return { label, code: run.outputLotId?.slice(-8) ?? 'none' };
}

/** The width and height of every page, in mm, from the media boxes of the file. */
async function pageSizes(file: Blob): Promise<[number, number][]> {
  const raw = Buffer.from(await file.arrayBuffer()).toString('latin1');
  return [...raw.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map((match) => [
    Math.round(Number(match[1]) / MM),
    Math.round(Number(match[2]) / MM),
  ]);
}

describe('the label of a production run as a PDF', () => {
  it('holds what the printed label holds: product, dates, quantity, allergens and the code', async () => {
    const { label, code } = await jusLabel();
    const blob = await buildLabelPdf({
      businessName: 'Testküche',
      label,
      printedOn: localDate('2026-11-14'),
    });
    expect(blob.type).toBe('application/pdf');
    const { lines, pages } = await readPdf(blob);
    expect(pages).toBe(1);
    expect(lines).toContain('Rotweinjus');
    expect(lines).toContain(t.label.producedOn);
    expect(lines).toContain('14.11.2026');
    expect(lines).toContain(t.dateKinds.use_by);
    expect(lines).toContain('17.11.2026');
    expect(lines).toContain(t.label.quantity);
    expect(lines).toContain('1 l');
    expect(lines).toContain(t.label.allergens);
    expect(lines).toContain('Milch, Sulfite');
    expect(lines).toContain(t.diets.vegetarian);
    expect(lines).toContain(`Code ${code}`);
    expect(lines).toContain(`Testküche · ${fileMessages.pdf.printedOn('14.11.2026')}`);
    expect(lines).not.toContain(t.label.incomplete);
  });

  it('is a page the size of the label: 80 mm wide, as high as its text', async () => {
    const { label } = await jusLabel();
    const sizes = await pageSizes(
      await buildLabelPdf({ businessName: 'Testküche', label, printedOn: label.producedOn }),
    );
    expect(sizes).toHaveLength(1);
    const [width = 0, height = 0] = sizes[0] ?? [];
    expect(width).toBe(LABEL_WIDTH);
    expect(height).toBeGreaterThan(60);
    expect(height).toBeLessThan(120);
  });

  it('grows with a long name and long allergens, and says when the declaration is incomplete', async () => {
    const { label } = await jusLabel();
    const short = await pageSizes(
      await buildLabelPdf({ businessName: 'Testküche', label, printedOn: label.producedOn }),
    );
    const long: ProductionLabel = {
      ...label,
      name: 'Kalbsjus mit Rotwein, Thymian und gerösteten Schalotten aus dem Ofen',
      allergens: ['gluten', 'eggs', 'milk', 'nuts', 'celery', 'mustard', 'sulphites'],
      traces: ['sesame'],
      incomplete: true,
      producedByName: 'Testperson',
    };
    const blob = await buildLabelPdf({
      businessName: 'Testküche',
      label: long,
      printedOn: label.producedOn,
    });
    const { lines, text, pages } = await readPdf(blob);
    expect(pages).toBe(1);
    expect((await pageSizes(blob))[0]?.[1]).toBeGreaterThan(short[0]?.[1] ?? 0);
    expect(text.replace(/\n/g, ' ')).toContain(t.label.incomplete);
    expect(lines).toContain(t.label.traces);
    expect(lines).toContain('Sesam');
    expect(lines).toContain('Testperson');
  });

  it('writes «Allergene nicht geprüft» and no diet for an unchecked dish', async () => {
    const { label } = await jusLabel();
    const blob = await buildLabelPdf({
      businessName: 'Testküche',
      label: { ...label, allergens: [], incomplete: true, diet: undefined },
      printedOn: label.producedOn,
    });
    const { lines } = await readPdf(blob);
    expect(lines).toContain('Allergene nicht geprüft');
    expect(lines).not.toContain(t.label.noAllergens);
    expect(lines).not.toContain(t.label.diet);
  });

  it('names the file after the product and the day it was produced', async () => {
    const { label } = await jusLabel();
    expect(labelFileName(label)).toBe('etikett-rotweinjus-2026-11-14.pdf');
    expect(labelFileName({ ...label, name: 'Rösti à la Bernoise' })).toBe(
      'etikett-roesti-a-la-bernoise-2026-11-14.pdf',
    );
    expect(labelFileName({ ...label, name: '…' })).toBe('etikett-produktion-2026-11-14.pdf');
  });
});
