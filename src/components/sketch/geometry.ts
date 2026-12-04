// Hand-drawn line geometry (decision D5). Pure functions that return SVG path strings: no
// drawing code and no React, so they're easy to test. Everything is seeded: the same box always
// gets the same wobble, so lines never flicker when a screen re-renders.

type Pt = [number, number];

// Small deterministic random (mulberry32).
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v: number) => Number(v.toFixed(2));

// A smooth curve through every point (Catmull-Rom, written as cubic Béziers).
function smooth(pts: Pt[], closed: boolean): string {
  const at = (i: number): Pt =>
    closed ? pts[(i + pts.length) % pts.length] : pts[Math.min(Math.max(i, 0), pts.length - 1)];
  const count = closed ? pts.length : pts.length - 1;
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < count; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    // Handles are at most a third of THIS segment. Without the limit, a long edge next to a
    // tight corner throws the curve outside the box.
    const reach = Math.hypot(c[0] - b[0], c[1] - b[1]) / 3;
    const handle = (from: Pt, to: Pt): Pt => {
      const [x, y] = [(to[0] - from[0]) / 6, (to[1] - from[1]) / 6];
      const k = Math.min(1, reach / Math.max(Math.hypot(x, y), 0.001));
      return [x * k, y * k];
    };
    const [out, back] = [handle(a, c), handle(b, e)];
    d += ` C${n(b[0] + out[0])} ${n(b[1] + out[1])} ${n(c[0] - back[0])} ${n(c[1] - back[1])}`;
    d += ` ${n(c[0])} ${n(c[1])}`;
  }
  return closed ? `${d} Z` : d;
}

const EDGE_STEP = 44; // px between wobbles on straight edges: a relaxed hand, not a tremor
const CORNER_POINTS = 4;

// A rounded rectangle drawn by hand. `fill` is closed; `stroke` runs a little past where it
// started, the overlap you get when a pen closes a loop. `inset` keeps the wobble and half the
// pen's width inside the box, so nothing is clipped.
export function sketchRect(
  width: number,
  height: number,
  radius: number,
  { seed = 1, wobble = 0.9, inset = 2 }: { seed?: number; wobble?: number; inset?: number } = {},
): { fill: string; stroke: string } {
  const rand = seeded(seed);
  const w = Math.max(width - inset * 2, 1);
  const h = Math.max(height - inset * 2, 1);
  const r = Math.min(Math.max(radius - inset, 1), w / 2, h / 2);
  const amp = Math.min(wobble, inset / 2);
  const jitter = () => (rand() * 2 - 1) * amp;
  const pts: Pt[] = [];

  // Corner centres, clockwise from the top right, each with its start angle.
  const corners: [number, number, number][] = [
    [inset + w - r, inset + r, -90],
    [inset + w - r, inset + h - r, 0],
    [inset + r, inset + h - r, 90],
    [inset + r, inset + r, 180],
  ];
  const onArc = ([cx, cy, start]: [number, number, number], t: number): Pt => {
    const a = ((start + 90 * t) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };

  corners.forEach((corner, i) => {
    // The straight edge leading into this corner, then the corner itself.
    const from = onArc(corners[(i + 3) % 4], 1);
    const to = onArc(corner, 0);
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const steps = Math.floor(length / EDGE_STEP);
    for (let k = 1; k <= steps; k++) {
      const t = k / (steps + 1);
      pts.push([
        from[0] + (to[0] - from[0]) * t + jitter(),
        from[1] + (to[1] - from[1]) * t + jitter(),
      ]);
    }
    // A pill has no straight side edge, so its two arcs meet at one point: don't add it twice.
    for (let k = length < 1 ? 1 : 0; k <= CORNER_POINTS; k++) {
      const [x, y] = onArc(corner, k / CORNER_POINTS);
      pts.push([x + jitter() * 0.6, y + jitter() * 0.6]);
    }
  });

  // The pen starts (and overlaps itself) somewhere different on each box. Always starting at
  // the top made every card look stamped. The overlap drifts toward the middle of the box, so
  // it stays inside it.
  const start = Math.floor(rand() * pts.length);
  const path = [...pts.slice(start), ...pts.slice(0, start)];
  const tail = path.slice(0, 2).map(([x, y]): Pt => {
    const [dx, dy] = [width / 2 - x, height / 2 - y];
    const k = (amp * 0.8) / Math.max(Math.hypot(dx, dy), 1);
    return [x + dx * k, y + dy * k];
  });
  return { fill: smooth(pts, true), stroke: smooth([...path, ...tail], false) };
}

// A climbing hold: a lumpy closed shape, no two alike.
export function sketchBlob(width: number, height: number, seed = 1, inset = 1): string {
  const rand = seeded(seed);
  const count = 9;
  const pts: Pt[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const reach = 0.84 + rand() * 0.16; // only ever inward, so the shape stays in its box
    pts.push([
      width / 2 + Math.cos(a) * (width / 2 - inset) * reach,
      height / 2 + Math.sin(a) * (height / 2 - inset) * reach,
    ]);
  }
  return smooth(pts, true);
}

// A title underline: a stroke out, then a shorter one back underneath it.
export function sketchUnderline(width: number, height: number, seed = 1): string {
  const rand = seeded(seed);
  const y = (f: number) => n(height * f + (rand() - 0.5));
  return [
    `M2 ${y(0.4)}`,
    `C${n(width * 0.3)} ${y(0.15)} ${n(width * 0.7)} ${y(0.2)} ${n(width - 2)} ${y(0.3)}`,
    `C${n(width * 0.75)} ${y(0.45)} ${n(width * 0.5)} ${y(0.6)} ${n(width * 0.3)} ${y(0.8)}`,
  ].join(' ');
}
