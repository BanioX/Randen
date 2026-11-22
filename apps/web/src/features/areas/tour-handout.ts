import { areaKindLabel, type LocalDate, type Photo, type TourArea } from '@randen/core';
import { areasMessages } from './messages';
import { rangeText } from './shared';

const t = areasMessages.tour;

/**
 * The handout of the tour, as rows: what the printed page and its PDF (ADR-0019) both show, so
 * the two always agree.
 */
export interface HandoutRow {
  key: string;
  photo: Photo | undefined;
  /** The spot, «Ganzer Bereich» for an area without spots, or «Ohne festen Platz». */
  name: string;
  note: string | undefined;
  /** What lies there, as one line: «Butter, Eier und 3 weitere». */
  contents: string;
  /** Nothing lies there: the line says so. */
  empty: boolean;
}

/** What lies at a stop, as one line: the names, and how many more there are. */
export function contentsText(names: readonly string[], count: number): string {
  if (count === 0) {
    return t.nothingHere;
  }
  return count > names.length
    ? `${names.join(', ')} ${t.more(count - names.length)}`
    : names.join(', ');
}

/** The caption of an area on the handout: «Kühlzelle · 0 bis 5 °C». */
export function areaCaption(area: TourArea): string {
  return [
    area.name,
    // «Kühlzelle · Kühlzelle» says nothing twice: the kind only where it adds to the name.
    area.name === areaKindLabel(area.kind) ? undefined : areaKindLabel(area.kind),
    rangeText(area),
  ]
    .filter(Boolean)
    .join(' · ');
}

/**
 * The rows of an area: its spots in order, then the whole area when it has no spots, or what
 * has no fixed spot.
 */
export function handoutRows(area: TourArea): HandoutRow[] {
  return [
    ...area.spots.map((spot) => ({
      key: spot.spotId,
      photo: spot.photo,
      name: spot.name,
      note: spot.note,
      contents: contentsText(spot.articleNames, spot.articleCount),
      empty: spot.articleCount === 0,
    })),
    ...(area.spots.length === 0 || area.unplacedCount > 0
      ? [
          {
            key: `${area.id}-rest`,
            photo: area.spots.length === 0 ? area.photo : undefined,
            name: area.spots.length === 0 ? t.wholeArea : t.unplaced,
            note: undefined,
            contents: contentsText(area.unplacedNames, area.unplacedCount),
            empty: area.unplacedCount === 0,
          },
        ]
      : []),
  ];
}

/** The name of the handout's PDF: the subject and the day of printing, «rundgang-2026-11-22.pdf». */
export function tourFileName(printedOn: LocalDate): string {
  return `rundgang-${printedOn}.pdf`;
}
