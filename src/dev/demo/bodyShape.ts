import type { Joint, Pose } from './data';

type P = { x: number; y: number };

// The Review figure's silhouette (decision D30), as one SVG path built from the tracked joints.
// It replaces pill-shaped bones, which read as clunky and round. Limbs taper from the body
// out to the hands and feet, the torso narrows from the shoulders to the waist and widens at
// the hips, and the head is an upright oval. Every width is a share of the shoulder width, so
// the figure keeps a person's proportions at any distance from the camera.
// Pure and a worklet: it's rebuilt every frame while the ghost moves.

// Widths as a share of the shoulder width, from typical adult proportions.
export const SHAPE = {
  shoulder: 0.34, // upper arm where it leaves the shoulder
  elbow: 0.22,
  wrist: 0.15,
  hip: 0.46, // thigh at the hip
  knee: 0.28,
  ankle: 0.17,
  waist: 0.72, // the waist is this share of the shoulder width
  hips: 0.86,
  neck: 0.26,
  headW: 0.62,
  headH: 0.8,
  hand: 0.15,
  foot: 0.19,
} as const;

const f = (n: number) => Math.round(n * 10) / 10;

// A tapered limb from a (width wa) to b (width wb), with round ends.
function limb(a: P, b: P, wa: number, wb: number): string {
  'worklet';
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.max(Math.hypot(dx, dy), 0.001);
  const nx = -dy / d;
  const ny = dx / d;
  const ra = wa / 2;
  const rb = wb / 2;
  const a1 = { x: a.x + nx * ra, y: a.y + ny * ra };
  const a2 = { x: a.x - nx * ra, y: a.y - ny * ra };
  const b1 = { x: b.x + nx * rb, y: b.y + ny * rb };
  const b2 = { x: b.x - nx * rb, y: b.y - ny * rb };
  return (
    `M${f(a1.x)} ${f(a1.y)}L${f(b1.x)} ${f(b1.y)}` +
    `A${f(rb)} ${f(rb)} 0 0 0 ${f(b2.x)} ${f(b2.y)}` +
    `L${f(a2.x)} ${f(a2.y)}` +
    `A${f(ra)} ${f(ra)} 0 0 0 ${f(a1.x)} ${f(a1.y)}Z`
  );
}

function ellipse(c: P, rx: number, ry: number, angle: number): string {
  'worklet';
  // Two arcs around the centre, turned to `angle` (radians).
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  const top = { x: c.x - uy * ry, y: c.y + ux * -ry };
  const bottom = { x: c.x + uy * ry, y: c.y - ux * -ry };
  return (
    `M${f(top.x)} ${f(top.y)}` +
    `A${f(rx)} ${f(ry)} ${f((angle * 180) / Math.PI)} 1 0 ${f(bottom.x)} ${f(bottom.y)}` +
    `A${f(rx)} ${f(ry)} ${f((angle * 180) / Math.PI)} 1 0 ${f(top.x)} ${f(top.y)}Z`
  );
}

const mid = (a: P, b: P, t = 0.5): P => {
  'worklet';
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
};

// Pushes p away from the line through `from` and `to`... used to widen the torso outline.
function out(p: P, centre: P, by: number): P {
  'worklet';
  const dx = p.x - centre.x;
  const dy = p.y - centre.y;
  const d = Math.max(Math.hypot(dx, dy), 0.001);
  return { x: p.x + (dx / d) * by, y: p.y + (dy / d) * by };
}

// The figure's parts, back to front (we see a climber's back). Separate paths, not one: in one
// path, overlapping parts with opposite windings cancel and leave seams. Draw every part's
// outline first, then every fill, so the outlines only show around the outside.
export const PART_COUNT = 15;
export function bodyParts(j: Pose): string[] {
  'worklet';
  const sw = Math.max(Math.hypot(j.rShoulder.x - j.lShoulder.x, j.rShoulder.y - j.lShoulder.y), 8);
  const w = (k: number) => sw * k;
  const neck = mid(j.lShoulder, j.rShoulder);
  const pelvis = mid(j.lHip, j.rHip);

  // Torso: shoulder caps, in to the waist, out to the hips, as one smooth shape.
  const lS = out(j.lShoulder, neck, w(0.1));
  const rS = out(j.rShoulder, neck, w(0.1));
  const waistL = mid(j.lShoulder, j.lHip, 0.62);
  const waistR = mid(j.rShoulder, j.rHip, 0.62);
  const waistC = mid(waistL, waistR);
  const wl = out(waistL, waistC, -w((1 - SHAPE.waist) / 2));
  const wr = out(waistR, waistC, -w((1 - SHAPE.waist) / 2));
  const lH = out(j.lHip, pelvis, w((SHAPE.hips - 0.7) / 2));
  const rH = out(j.rHip, pelvis, w((SHAPE.hips - 0.7) / 2));
  const crotch = out(pelvis, neck, -w(0.12));
  const torso =
    `M${f(lS.x)} ${f(lS.y)}` +
    `Q${f(neck.x)} ${f(neck.y - w(0.08))} ${f(rS.x)} ${f(rS.y)}` +
    `Q${f(rS.x)} ${f(mid(rS, wr).y)} ${f(wr.x)} ${f(wr.y)}` +
    `Q${f(rH.x)} ${f(mid(wr, rH).y)} ${f(rH.x)} ${f(rH.y)}` +
    `L${f(crotch.x)} ${f(crotch.y)}` +
    `L${f(lH.x)} ${f(lH.y)}` +
    `Q${f(lH.x)} ${f(mid(wl, lH).y)} ${f(wl.x)} ${f(wl.y)}` +
    `Q${f(lS.x)} ${f(mid(lS, wl).y)} ${f(lS.x)} ${f(lS.y)}Z`;

  const legs = [
    limb(j.lHip, j.lKnee, w(SHAPE.hip), w(SHAPE.knee)),
    limb(j.lKnee, j.lAnkle, w(SHAPE.knee), w(SHAPE.ankle)),
    limb(j.rHip, j.rKnee, w(SHAPE.hip), w(SHAPE.knee)),
    limb(j.rKnee, j.rAnkle, w(SHAPE.knee), w(SHAPE.ankle)),
  ];
  const arms = [
    limb(j.lShoulder, j.lElbow, w(SHAPE.shoulder), w(SHAPE.elbow)),
    limb(j.lElbow, j.lWrist, w(SHAPE.elbow), w(SHAPE.wrist)),
    limb(j.rShoulder, j.rElbow, w(SHAPE.shoulder), w(SHAPE.elbow)),
    limb(j.rElbow, j.rWrist, w(SHAPE.elbow), w(SHAPE.wrist)),
  ];
  // Hands and feet: small ovals beyond the wrists and ankles, along the forearm and shin.
  const extremity = (from: P, to: P, k: number) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const d = Math.max(Math.hypot(dx, dy), 0.001);
    const c = { x: to.x + (dx / d) * w(k) * 0.6, y: to.y + (dy / d) * w(k) * 0.6 };
    return ellipse(c, w(k) * 0.55, w(k) * 0.85, Math.atan2(dy, dx) - Math.PI / 2);
  };
  const ends = [
    extremity(j.lElbow, j.lWrist, SHAPE.hand),
    extremity(j.rElbow, j.rWrist, SHAPE.hand),
    extremity(j.lKnee, j.lAnkle, SHAPE.foot),
    extremity(j.rKnee, j.rAnkle, SHAPE.foot),
  ];

  const neckPath = limb(neck, j.head, w(SHAPE.neck), w(SHAPE.neck * 0.9));
  const tilt = Math.atan2(j.head.y - neck.y, j.head.x - neck.x) + Math.PI / 2;
  const head = ellipse(j.head, w(SHAPE.headW) / 2, w(SHAPE.headH) / 2, tilt);

  return [...legs, ...ends, ...arms, torso, neckPath, head];
}

// The pose partway from `a` to `b`.
export function mixPose(a: Pose, b: Pose, t: number): Pose {
  'worklet';
  const out = {} as Pose;
  for (const k of Object.keys(b) as Joint[]) {
    out[k] = { x: a[k].x + (b[k].x - a[k].x) * t, y: a[k].y + (b[k].y - a[k].y) * t };
  }
  return out;
}
