/**
 * The name and the marks of the app, in one place (ADR-0039). Every visible place reads from
 * here: the catalogs, `index.html` and the manifest (through `brandHtml` and `vite.config.ts`),
 * the PDFs and the names of new files. Pure TypeScript, no React.
 *
 * Technical names never come from here: the database `randen`, the keys `randen:*`, the backup
 * format `randen-backup` and the package names stay as they are (ADR-0020, point 4).
 */
export const BRAND = {
  /** In running text. */
  name: 'Onestrand Kitchen',
  /** Where only about twelve characters fit, such as under the icon on the Home Screen. */
  shortName: 'Kitchen',
  /** As a wordmark, in wide capitals, like the mark ONESTRAND. */
  wordmark: 'ONESTRAND KITCHEN',
  /** The house the app belongs to. */
  house: 'ONESTRAND',
} as const;

/** The colours of the mark (ADR-0039, point 5): black and silver carry, blue is what you tap. */
export const BRAND_COLORS = {
  black: '#000000',
  silverLight: '#f5f7fa',
  silverMid: '#c4c9d1',
  silverShade: '#5c6169',
  /** What you tap. */
  blueAction: '#0a6cff',
  /** Blue text on dark. */
  blueOnDark: '#5aa2ff',
  /** Blue text on light. */
  blueOnLight: '#0647b8',
  /** The ground of the app in light mode (`--color-ground`): the theme colour and the splash. */
  groundLight: '#f5f6f8',
  /** The ground of the app in dark mode. */
  groundDark: '#08090b',
} as const;

/** The name of a new file: `onestrand-kitchen-<kind>-<tag>.<extension>`, lower case. */
export function brandFileName(kind: string, tag: string, extension: string): string {
  return `${BRAND.name.toLowerCase().replaceAll(' ', '-')}-${kind}-${tag}.${extension}`;
}

/** Fills the placeholders of `index.html` (`%BRAND_NAME%`, `%BRAND_SHORT_NAME%`). */
export function brandHtml(html: string): string {
  return html
    .replaceAll('%BRAND_NAME%', BRAND.name)
    .replaceAll('%BRAND_SHORT_NAME%', BRAND.shortName);
}
