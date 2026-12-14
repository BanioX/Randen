import type { jsPDF } from 'jspdf';
import { BRAND } from '../../brand';
import { pdfText } from './kit';

/**
 * The size of a page that is not A4, in millimetres: width, then height. A label is one (the
 * label of a production, 80 mm wide). The kit's flow helpers assume A4: on such a page a builder
 * draws with `write` and `rule` at positions of its own.
 */
export type PdfFormat = readonly [width: number, height: number];

/**
 * Starts a PDF, A4 portrait unless `format` gives another page size. jsPDF (MIT) is loaded here,
 * on first use only (ADR-0019): it is a chunk of its own that the app fetches with the rest for
 * offline use, but never parses until a PDF is built. Its optional parts (html2canvas, canvg,
 * DOMPurify) are replaced by an empty module in `vite.config.ts`; Randen never draws HTML or SVG
 * into a PDF.
 */
export async function createPdf(meta: { title: string; format?: PdfFormat }): Promise<jsPDF> {
  const { jsPDF } = await import('jspdf');
  const size = meta.format;
  const doc =
    size === undefined
      ? new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true })
      : new jsPDF({
          unit: 'mm',
          format: [size[0], size[1]],
          // jsPDF turns the page to match the orientation: it follows the size given.
          orientation: size[0] > size[1] ? 'landscape' : 'portrait',
          compress: true,
        });
  doc.setProperties({ title: pdfText(meta.title), creator: BRAND.name });
  doc.setLanguage('de-CH');
  return doc;
}
