/**
 * True if the page was reached from another page of the app. The router gives the first page of a
 * visit the key `default`: whoever opens the guest address directly (a guest with the link, a
 * tablet at the table) has no page of the app behind them, so no way back is offered.
 */
export function openedFromApp(locationKey: string): boolean {
  return locationKey !== 'default';
}
