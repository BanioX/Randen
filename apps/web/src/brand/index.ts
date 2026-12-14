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

/**
 * The colours of the mark (ADR-0039, point 5, restored 14.12.2026): Traube carries, Kork is the
 * warm companion, Rotwein is what you tap. The key names stay those of the ONESTRAND tokens.
 */
export const BRAND_COLORS = {
  /** Traube: the tile of the icon, the sidebar and the dark card. */
  night: '#3f0f1c',
  /** Kork: the warm companion on Traube. */
  silver: '#e8d9c0',
  /** Rotwein: what you tap. */
  accent: '#6d1f2f',
  /** Wine text on dark. */
  accentOnDark: '#e79ea6',
  /** Wine text on light. */
  accentOnLight: '#571825',
  /** The ground of the app in light mode (`--color-ground`): the theme colour and the splash. */
  groundLight: '#f9f5f0',
  /** The ground of the app in dark mode. */
  groundDark: '#110a0b',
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
