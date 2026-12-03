import { clamp } from './climb/answers/drag';

// The camera's rules, with no React, so they're easy to test.
export type Mode = 'photo' | 'video';

export const MAX_RECORD_S = 120; // decision G7: raw video is capped at 120 s
export const MIN_RECORD_S = 3; // anything shorter is a slip of the finger, not a climb
export const ZOOM = { min: 1, max: 3 };
export const ZOOM_STOPS = [1, 2, 3] as const;

// The self-timer gives a climber filming alone time to get to the wall.
export const TIMERS = [0, 3, 10] as const;
export const nextTimer = (s: number) =>
  TIMERS[(TIMERS.findIndex((t) => t === s) + 1) % TIMERS.length];

export function pinchZoom(from: number, scale: number): number {
  'worklet';
  return clamp(from * scale, ZOOM.min, ZOOM.max);
}

// The preset a pinch ended closest to, so one of the buttons is always on.
export function nearestStop(zoom: number): (typeof ZOOM_STOPS)[number] {
  return ZOOM_STOPS.reduce((a, b) => (Math.abs(b - zoom) < Math.abs(a - zoom) ? b : a));
}
