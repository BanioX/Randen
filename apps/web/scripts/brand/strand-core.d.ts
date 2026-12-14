/** Types for the parts of the copied `strand-core.js` that `mark-svg.ts` reads. */
export const SHAPE: {
  readonly band: number;
  readonly spin: number;
  readonly [key: string]: number;
};
export const MARK: { readonly band: number; readonly pad: number };
export const TILT: number;
export interface StrandState {
  m: number;
  k: number;
  cross?: number;
}
export interface RibbonPiece {
  /** Four corners on the picture, -1..1, y up. */
  x: number[];
  y: number[];
  depth: number;
  share: number;
  lit: number;
}
export function clamp(x: number, a?: number, b?: number): number;
export function ribbon(
  state: StrandState,
  aspect: number,
  options?: { shape?: object; tilt?: number; pad?: number; pieces?: number },
): RibbonPiece[];
export function ribbonTone(share: number, lit: number): [number, number, number];
