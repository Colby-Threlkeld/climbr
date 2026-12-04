// Math for answers you drag (height, wingspan, grade). Pure worklets, so the same code runs
// during a drag on the UI thread, for taps and arrow keys, and in tests.
export type Range = { min: number; max: number; step: number };

export const CM_PER_INCH = 2.54;

export function clamp(v: number, min: number, max: number): number {
  'worklet';
  return Math.min(max, Math.max(min, v));
}

// The nearest whole step. Steps count from 0, not from `min`, so feet and inches land on
// whole inches.
export function snapTo(v: number, { min, max, step }: Range): number {
  'worklet';
  return clamp(Math.round(v / step) * step, min, max);
}

// How fast the finger is really going when it lifts. The gesture reports the speed of the last
// move, even if the finger then stopped, so after a pause that speed is old. Using it would
// throw the picture past where the finger stopped.
export const STILL_MS = 80;

export function releaseSpeed(speed: number, msSinceMove: number): number {
  'worklet';
  return msSinceMove > STILL_MS ? 0 : speed;
}

// One press of an arrow key, or one screen reader step.
export function nudge(v: number, dir: 1 | -1, { min, max, step }: Range): number {
  'worklet';
  return clamp((Math.round(v / step) + dir) * step, min, max);
}

// Past either end, the drag follows at a fifth of the speed: it feels like resistance, not a
// dead stop.
export function rubberBand(v: number, min: number, max: number): number {
  'worklet';
  const inside = clamp(v, min, max);
  return inside + (v - inside) * 0.2;
}

// Height and wingspan are stored in cm (rule 14), but move in the unit on screen. With 1 cm
// steps in ft/in, most steps wouldn't change the number.
export function lengthStep(units: 'metric' | 'imperial'): number {
  return units === 'metric' ? 1 : CM_PER_INCH;
}
