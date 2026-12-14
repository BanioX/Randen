import type { Id } from '../ids';
import type { LocalDate } from '../model/primitives';
import { mustNotUse } from './expiry';
import { fefoOrder, type FefoLot } from './fefo';
import { roundQuantity } from './units';

/** What an entry of the menu plan needs of one article on its day, gross, in base units. */
export interface DayNeed {
  day: LocalDate;
  quantity: number;
}

export interface DayCover {
  /** What the lots that are still usable on the day cover. */
  covered: number;
  missing: number;
}

export interface DayAllocation {
  /** One result per need, in the order of the input. */
  perNeed: DayCover[];
  /** What is left in every lot after all needs took their share. */
  remaining: Map<Id, number>;
}

/**
 * Hands the stock of one article to the needs of the plan: day by day, each need FEFO from the
 * lots that are still usable on its day (a Verbrauchsdatum before the day rules a lot out, a
 * Mindesthaltbarkeitsdatum does not, as everywhere else), and a lot given to one day is not
 * given to the next. A day before `today` counts as today: what is past its date today is
 * never usable.
 */
export function allocateAcrossDays(
  lots: readonly FefoLot[],
  needs: readonly DayNeed[],
  today: LocalDate,
): DayAllocation {
  const remaining = new Map(lots.map((lot) => [lot.id, lot.quantity]));
  const ordered = fefoOrder(lots);
  const perNeed: DayCover[] = needs.map(() => ({ covered: 0, missing: 0 }));
  const byDay = needs
    .map((need, index) => ({ need, index }))
    .sort((a, b) => a.need.day.localeCompare(b.need.day) || a.index - b.index);
  for (const { need, index } of byDay) {
    const on = need.day < today ? today : need.day;
    const wanted = roundQuantity(need.quantity);
    let open = wanted;
    for (const lot of ordered) {
      const left = remaining.get(lot.id) ?? 0;
      if (open <= 0) {
        break;
      }
      if (left <= 0 || mustNotUse(lot.expiresOn, lot.dateKind, on)) {
        continue;
      }
      const take = Math.min(left, open);
      remaining.set(lot.id, roundQuantity(left - take));
      open = roundQuantity(open - take);
    }
    perNeed[index] = {
      covered: roundQuantity(wanted - open),
      missing: Math.max(0, open),
    };
  }
  return { perNeed, remaining };
}
