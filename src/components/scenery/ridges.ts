// Geometry for the mountain backdrop. Plain math, so it can be tested without rendering.

export type Point = readonly [x: number, y: number];

// Ridge lines, back to front, traced from the approved reference art. x runs 0–1 across the
// page; y runs 0 (the tallest peak) to 1 (bottom of the scene). Each starts and ends past the
// page edge, so a ridge never ends partway across the page.
export const RIDGES: readonly (readonly Point[])[] = [
  [
    [-0.06, 0.4],
    [0.15, 0.15],
    [0.31, 0.31],
    [0.5, -0.03],
    [0.7, 0.29],
    [0.86, 0.11],
    [1.06, 0.34],
  ],
  [
    [-0.06, 0.52],
    [0.18, 0.34],
    [0.5, 0.6],
    [0.91, 0.34],
    [1.06, 0.45],
  ],
  [
    [-0.06, 0.75],
    [0.5, 0.48],
    [1.06, 0.74],
  ],
];

const CORNER = 22; // how much of each peak and valley is rounded off, px

// A closed shape: along the ridge with rounded corners, then down and around the bottom.
export function ridgePath(points: readonly Point[], width: number, height: number): string {
  const p = points.map(([x, y]): Point => [x * width, y * height + peakRoom(height)]);
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) {
    const a = toward(p[i], p[i - 1]);
    const b = toward(p[i], p[i + 1]);
    d += ` L${f(a[0])} ${f(a[1])} Q${f(p[i][0])} ${f(p[i][1])} ${f(b[0])} ${f(b[1])}`;
  }
  const last = p[p.length - 1];
  // Extra depth below the page keeps the bottom edge out of sight too.
  const floor = peakRoom(height) + height + CORNER * 2;
  return `${d} L${f(last[0])} ${f(last[1])} L${f(last[0])} ${f(floor)} L${f(p[0][0])} ${f(floor)} Z`;
}

// Where a ridge's fade starts and ends, in the same px as ridgePath. It starts halfway between
// the ridge's highest and lowest points: starting at the peak faded the valleys out completely.
export function ridgeFade(points: readonly Point[], height: number, fade: number) {
  const ys = points.map(([, y]) => y);
  const from = ((Math.min(...ys) + Math.max(...ys)) / 2) * height + peakRoom(height);
  return { from, to: from + fade * height };
}

// The tallest peak pokes slightly above the scene (y < 0), so the drawing needs room for it.
export function peakRoom(height: number): number {
  return Math.ceil(0.03 * height);
}

// The point CORNER px from `from` toward `to` (at most halfway, so corners never overlap).
function toward(from: Point, to: Point): Point {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  const t = len === 0 ? 0 : Math.min(CORNER / len, 0.5);
  return [from[0] + dx * t, from[1] + dy * t];
}

// How tall the mountains stand. Raised Dec 2 2026 (D33): they now rise to about 70% of a
// phone's height, so the range frames the page instead of sitting at the bottom. On desktop
// the page height caps them.
export function sceneHeight(width: number, pageHeight: number): number {
  return Math.round(Math.min(width * 1.5, pageHeight * 0.72));
}
