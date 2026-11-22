import { localDate, type MovementType, type OperationOutput } from '@randen/core';
import { createTestContext, seedKitchen, type TestContext } from '@randen/core/testing';
import { describe, expect, it } from 'vitest';
import { CHF_MONEY } from '../../app/money-format';
import { fileMessages } from '../../ui/messages.files';
import { readPdf } from '../../ui/pdf/test-helpers';
import { journalFileName } from './file-names';
import { buildJournalPdf, type JournalPdfInput } from './journal-pdf';
import { stockMessages } from './messages';

const t = stockMessages.journal;
const FROM = localDate('2026-11-08');
const TO = localDate('2026-11-14');

/** The test kitchen: ten receipts on 13.11.2026, then a write-off and a withdrawal today. */
async function kitchenWithBookings(): Promise<TestContext> {
  const context = await createTestContext();
  const kitchen = await seedKitchen(context);
  await context.useCases['stock.writeOff']({
    commandId: context.cmd(),
    businessId: context.businessId,
    lotId: kitchen.lots.salmon.id,
    quantity: 500,
    reason: 'spoiled',
    note: 'Riecht nicht mehr frisch.',
  });
  await context.useCases['stock.withdraw']({
    commandId: context.cmd(),
    businessId: context.businessId,
    articleId: kitchen.articles.butter.id,
    quantity: 250,
    purpose: 'staff',
  });
  return context;
}

/** The journal as the page reads it (`stock.journal`), for the last seven days. */
async function journalOf(
  context: TestContext,
  type?: MovementType,
): Promise<OperationOutput<'stock.journal'>> {
  return context.useCases['stock.journal']({
    businessId: context.businessId,
    from: FROM,
    to: TO,
    ...(type === undefined ? {} : { type }),
  });
}

function input(journal: OperationOutput<'stock.journal'>, type?: MovementType): JournalPdfInput {
  return {
    businessName: 'Testküche',
    from: FROM,
    to: TO,
    type,
    journal,
    money: CHF_MONEY,
    printedOn: localDate('2026-11-14'),
  };
}

describe('the journal as a PDF', () => {
  it('holds what the printed page holds: period, sums per type and every movement', async () => {
    const context = await kitchenWithBookings();
    const blob = await buildJournalPdf(input(await journalOf(context)));
    expect(blob.type).toBe('application/pdf');
    const { lines, text, pages } = await readPdf(blob);
    expect(pages).toBe(1);
    expect(lines).toContain('LAGER');
    expect(lines).toContain('Journal');
    expect(lines).toContain('Testküche · 08.11.2026 bis 14.11.2026');
    expect(lines).toContain('12 Bewegungen vom 08.11.2026 bis 14.11.2026.');
    // The sums per type, as the tiles of the page.
    expect(lines).toContain('SUMMEN JE ART');
    expect(lines).toContain('CHF 537.00');
    expect(lines).toContain('10 Buchungen');
    expect(lines).toContain('CHF -19.00');
    expect(lines).toContain('CHF -3.50');
    // The table: day, article, type, quantity, value, who and note.
    expect(lines).toContain('LAGERBEWEGUNGEN');
    for (const header of ['Tag', 'Artikel', 'Art', 'Menge', 'Wert', 'Wer', 'Bemerkung']) {
      expect(lines).toContain(header);
    }
    expect(lines).toContain('Butter');
    expect(lines).toContain('Verbrauch · Personal');
    expect(lines).toContain('-250 g');
    expect(lines).toContain('Abschreiber · Verdorben');
    expect(text.replace(/\n/g, ' ')).toContain('Riecht nicht mehr frisch.');
    expect(lines).toContain('Rindsentrecôte');
    expect(lines).toContain('13.11.2026');
    expect(lines).toContain('CHF 248.00');
    expect(lines).toContain('Testperson');
    expect(lines).not.toContain(t.onlyType('Wareneingang'));
    expect(lines).toContain(`Journal · Testküche · ${fileMessages.pdf.printedOn('14.11.2026')}`);
    expect(lines).toContain(fileMessages.pdf.page(1, 1));
  });

  it('prints the lines of one type as the page narrows them, and says so', async () => {
    const context = await kitchenWithBookings();
    const { lines } = await readPdf(
      await buildJournalPdf(input(await journalOf(context, 'waste'), 'waste')),
    );
    expect(lines).toContain(t.onlyType('Abschreiber'));
    expect(lines).toContain('Abschreiber · Verdorben');
    expect(lines).not.toContain('Verbrauch · Personal');
    expect(lines).not.toContain('Rindsentrecôte');
    // The sums stay those of every type, like on the page.
    expect(lines).toContain('CHF 537.00');
  });

  it('says when the period holds no movement', async () => {
    const context = await createTestContext();
    const { lines } = await readPdf(await buildJournalPdf(input(await journalOf(context))));
    expect(lines).toContain('0 Bewegungen vom 08.11.2026 bis 14.11.2026.');
    expect(lines).toContain(t.empty);
    expect(lines).not.toContain('Tag');
  });

  it('runs onto more pages for a long journal, with the head row on every page', async () => {
    const context = await kitchenWithBookings();
    const journal = await journalOf(context);
    const many = Array.from({ length: 12 }, () => journal.movements).flat();
    const long = { ...journal, movements: many, total: 300 };
    const { lines, pages } = await readPdf(await buildJournalPdf(input(long)));
    expect(many).toHaveLength(144);
    expect(pages).toBeGreaterThan(2);
    expect(lines.filter((line) => line === 'Bemerkung')).toHaveLength(pages);
    expect(lines.filter((line) => line === 'Verbrauch · Personal')).toHaveLength(12);
    expect(lines).toContain(t.limited(144, 300));
    expect(lines).toContain(fileMessages.pdf.page(pages, pages));
  });

  it('names the file with the subject, the type and the period, in lowercase ASCII', () => {
    expect(journalFileName(FROM, TO)).toBe('lagerjournal-2026-11-08-bis-2026-11-14.pdf');
    expect(journalFileName(FROM, TO, 'Abschreiber')).toBe(
      'lagerjournal-abschreiber-2026-11-08-bis-2026-11-14.pdf',
    );
  });
});
