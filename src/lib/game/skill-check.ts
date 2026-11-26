/** Timing-ring helpers for the "¡A Picar!" skill check. Angles are degrees, 0 at the top. */

export const SWEEP_DEG_PER_SEC = 300;
export const SKILL_CHECK_TIMEOUT_MS = 2600;

export type SweetSpot = { start: number; width: number };

export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function randomSweetSpot(rng: () => number = Math.random): SweetSpot {
  // Keep it away from the needle's start so the player always gets a fair sweep.
  return { start: 90 + rng() * 200, width: 38 };
}

export function isInSweetSpot(angle: number, spot: SweetSpot): boolean {
  const a = normalizeDeg(angle - spot.start);
  return a <= spot.width;
}
