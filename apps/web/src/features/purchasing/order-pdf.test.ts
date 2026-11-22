import { localDate, type OperationOutput } from '@randen/core';
import { createTestContext, seedKitchen } from '@randen/core/testing';
import { describe, expect, it } from 'vitest';
import { fileMessages } from '../../ui/messages.files';
import { readPdf } from '../../ui/pdf/test-helpers';
import { purchasingMessages } from './messages';
import { buildOrderPdf, type OrderPdfInput } from './order-pdf';
import { orderFileName } from './shared';
import { flourInSacks } from './testdata';

const t = purchasingMessages.order;
/** The day of printing: the delivery on 17.11. is «Di, 17.11.» from here. */
const PRINTED_ON = localDate('2026-11-14');

/**
 * An order to the wholesaler as the order page reads it (`orders.get`): two sacks of flour and
 * a litre of cream, with a wished day and a note.
 */
async function wholesalerOrder(
  options: { expectedOn?: string; note?: string } = {},
): Promise<OperationOutput<'orders.get'>> {
  const context = await createTestContext();
  const kitchen = await seedKitchen(context);
  await flourInSacks(context, kitchen);
  const { orderId } = await context.useCases['orders.create']({
    commandId: context.cmd(),
    businessId: context.businessId,
    supplierId: kitchen.suppliers.wholesaler.id,
    lines: [
      { articleId: kitchen.articles.flour.id, quantity: 20_000 },
      { articleId: kitchen.articles.cream.id, quantity: 1500 },
    ],
    ...(options.expectedOn === undefined ? {} : { expectedOn: options.expectedOn }),
    ...(options.note === undefined ? {} : { note: options.note }),
  });
  return context.useCases['orders.get']({ businessId: context.businessId, orderId });
}

function input(detail: OperationOutput<'orders.get'>): OrderPdfInput {
  return { detail, printedOn: PRINTED_ON };
}

describe('the order as a PDF', () => {
  it('holds what the printed sheet holds: supplier, day, quantities in packs, article, number', async () => {
    const detail = await wholesalerOrder({
      expectedOn: '2026-11-17',
      note: 'Bitte am Morgen liefern.',
    });
    const blob = await buildOrderPdf(input(detail));
    expect(blob.type).toBe('application/pdf');
    const { lines, pages } = await readPdf(blob);
    expect(pages).toBe(1);
    expect(lines).toContain(purchasingMessages.title.toLocaleUpperCase('de-CH'));
    expect(lines).toContain('Bestellung an Grosshandel Beispiel');
    expect(lines).toContain('Testküche, 14.11.2026');
    expect(lines).toContain(`${t.details.expectedOn}: Di, 17.11.`);
    expect(lines).toContain(t.print.columns.quantity);
    expect(lines).toContain(t.print.columns.article);
    expect(lines).toContain(t.print.columns.number);
    expect(lines).toContain('2 Sack à 10 kg');
    expect(lines).toContain('Weissmehl');
    expect(lines).toContain('1.5 l');
    expect(lines).toContain('Vollrahm');
    expect(lines).toContain(purchasingMessages.none);
    expect(lines).toContain('Bitte am Morgen liefern.');
    expect(lines).toContain(detail.subject);
    expect(lines).toContain(
      `Bestellung an Grosshandel Beispiel · Testküche · ${fileMessages.pdf.printedOn('14.11.2026')}`,
    );
    expect(lines).toContain(fileMessages.pdf.page(1, 1));
    // No prices, like the sheet and the text to send.
    expect(lines.some((line) => line.includes('CHF'))).toBe(false);
  });

  it('leaves out the day and the note the order does not have', async () => {
    const { lines } = await readPdf(await buildOrderPdf(input(await wholesalerOrder())));
    expect(lines.some((line) => line.startsWith(t.details.expectedOn))).toBe(false);
    expect(lines).not.toContain(t.details.note.toLocaleUpperCase('de-CH'));
    expect(lines).toContain('Weissmehl');
  });

  it('runs onto more pages for a long order, the head row on every page', async () => {
    const detail = await wholesalerOrder({ expectedOn: '2026-11-17' });
    const first = detail.lines[0];
    if (first === undefined) {
      throw new Error('The order has no line');
    }
    const long = {
      ...detail,
      lines: Array.from({ length: 70 }, (_, index) => ({
        ...first,
        name: `Artikel ${String(index + 1)}`,
        supplierArticleNumber: String(10_000 + index),
      })),
    };
    const { lines, pages } = await readPdf(await buildOrderPdf(input(long)));
    expect(pages).toBeGreaterThan(1);
    expect(lines).toContain('Artikel 70');
    expect(lines.filter((line) => line === t.print.columns.article)).toHaveLength(pages);
    expect(lines).toContain(fileMessages.pdf.page(pages, pages));
  });

  it('names the file after the supplier and the day of the order', () => {
    expect(orderFileName('Grosshandel Beispiel', localDate('2026-11-14'))).toBe(
      'bestellung-grosshandel-beispiel-2026-11-14.pdf',
    );
    expect(orderFileName('Gemüse Beispiel & Söhne', localDate('2026-11-20'))).toBe(
      'bestellung-gemuese-beispiel-soehne-2026-11-20.pdf',
    );
    expect(orderFileName('Ćevapčići-Großküche', localDate('2026-11-20'))).toBe(
      'bestellung-cevapcici-grosskueche-2026-11-20.pdf',
    );
  });
});
