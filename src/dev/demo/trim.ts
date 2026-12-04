import { clamp } from './climb/answers/drag';

// The trim rules, with no React, so they're easy to test. All in seconds into the clip.
export const MAX_TRIM_S = 60; // decision G7: at most 60 s is analyzed
export const MIN_TRIM_S = 1;

// Each end stops at the clip, at the other end, and at the 60-second limit.
export function moveStart(to: number, end: number): number {
  'worklet';
  return clamp(to, Math.max(0, end - MAX_TRIM_S), end - MIN_TRIM_S);
}

export function moveEnd(to: number, start: number, length: number): number {
  'worklet';
  return clamp(to, start + MIN_TRIM_S, Math.min(length, start + MAX_TRIM_S));
}

// The clip's length comes from the URL, so it could be anything.
export function clipLength(param: unknown, fallback: number, max: number): number {
  const seconds = typeof param === 'string' ? Math.round(Number(param)) : NaN;
  // Two at least, so both ends have room to move.
  return seconds > MIN_TRIM_S ? Math.min(seconds, max) : fallback;
}
