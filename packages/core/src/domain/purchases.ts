import type { Id } from '../ids';
import type { ShoppingLine, StockLot, StockMovement } from '../model/stock';

/**
 * The lots that came in as a purchase or a production run: those with a receipt or production
 * movement of their own. A part moved to another area becomes a lot of its own without a
 * movement (`stock.move`), so it is no purchase and carries no price of its own.
 */
export function enteredLotIds(movements: readonly StockMovement[]): Set<Id> {
  return new Set(
    movements
      .filter((movement) => movement.type === 'receipt' || movement.type === 'production')
      .map((movement) => movement.lotId),
  );
}

/** The lots that count as a purchase (or a production run) in a price history. */
export function purchasedLots(
  lots: readonly StockLot[],
  movements: readonly StockMovement[],
): StockLot[] {
  const entered = enteredLotIds(movements);
  return lots.filter(
    (lot) => (lot.origin === 'purchase' || lot.origin === 'production') && entered.has(lot.id),
  );
}

/** A line still on the shopping list: not settled by a purchase, not removed. */
export const isOpenShoppingLine = (line: ShoppingLine): boolean =>
  line.deletedAt === undefined && line.deliveryId === undefined;
