// Geometry for the onboarding climb: where the route holds sit and where the climber's joints
// are at any moment. Everything here is a pure worklet, so the climber is posed on the UI
// thread every frame and React never re-renders while it moves.
//
// Coordinates are "wall space" in px: x from the route's centre line (right = +), y UP from
// hold 0. Screen code flips y. One answered question = one move = one STEP up the wall.
// These are illustration measurements (like beta coordinates), not layout sizes, so they live
// here and not in tokens.ts.

export const STEP = 88; // vertical gap between route holds
export const HOLD_X = 32; // route holds zig-zag this far either side of the centre line
export const FOOT_X = 30;
export const HIP_BELOW = 78; // pelvis sits this far under the top hand at rest
export const LEG = 50; // hip-to-foot height at rest (less than a straight leg: knees stay bent)

// Bone lengths. They match the artwork in assets/dev/climber, so change both together.
export const TORSO = 40;
export const UPPER_ARM = 30;
export const FOREARM = 30;
export const THIGH = 36;
export const SHIN = 36;
const SHOULDER_W = 13; // half the shoulder width
const SHOULDER_DROP = 4; // shoulders sit just under the base of the neck
const HIP_W = 7;
const NECK = 17; // base of the neck to the middle of the head

const SWAY = 9; // hips swing away from the reaching hand, as a real climber counterbalances
const ARC = 14; // the moving hand swings out this far mid-reach, so it reads as a reach
const STEP_OUT = 14; // the leading foot swings wide, around the hip, on its high step
const MATCH_GAP = 9; // both hands on the finish jug, side by side
const MANTLE = 0.45; // how far (in STEPs) the climber pulls up after matching the top

export type Point = { x: number; y: number };
export type Joint =
  | 'head'
  | 'neck'
  | 'pelvis'
  | 'lShoulder'
  | 'rShoulder'
  | 'lHip'
  | 'rHip'
  | 'lElbow'
  | 'lHand'
  | 'rElbow'
  | 'rHand'
  | 'lKnee'
  | 'lFoot'
  | 'rKnee'
  | 'rFoot';
export type Pose = Record<Joint, Point>;

// Hold k alternates sides: even holds left, odd holds right (hold -1, the start, is right).
export function holdX(k: number): number {
  'worklet';
  return (((k % 2) + 2) % 2 === 0 ? -1 : 1) * HOLD_X;
}

// Where a hand grips hold k. The finish jug sits on the centre line, not in the zig-zag.
export function gripX(k: number, top: number): number {
  'worklet';
  return k === top ? 0 : holdX(k);
}

export function holdY(k: number): number {
  'worklet';
  return k * STEP;
}

export function footY(k: number): number {
  'worklet';
  return k * STEP - HIP_BELOW - LEG;
}

function clamp01(v: number): number {
  'worklet';
  return Math.min(1, Math.max(0, v));
}

// Ease-in-out cubic: limbs accelerate off one hold and decelerate onto the next.
function ease(t: number): number {
  'worklet';
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Progress of one sub-movement that runs from `start` for `len` of the move.
function phase(f: number, start: number, len: number): number {
  'worklet';
  return ease(clamp01((f - start) / len));
}

function lerp(a: number, b: number, t: number): number {
  'worklet';
  return a + (b - a) * t;
}

// Elbow or knee between two ends (two-bone inverse kinematics): both bones keep their real
// length, and the joint bends toward (poleX, poleY). When the limb points straight along the
// pole, "which way to bend" would flip in a single frame, so the bend shrinks smoothly instead.
// That reads as the joint turning toward the viewer.
const POLE_SOFTNESS = 0.08;
function bend(a: Point, b: Point, bone: number, poleX: number, poleY: number): Point {
  'worklet';
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.max(Math.hypot(dx, dy), 0.001);
  const ux = dx / d;
  const uy = dy / d;
  const along = poleX * ux + poleY * uy;
  const px = poleX - along * ux;
  const py = poleY - along * uy;
  const out = Math.sqrt(Math.max(0, bone * bone - (d * d) / 4));
  const k = out / Math.sqrt(px * px + py * py + POLE_SOFTNESS);
  return { x: (a.x + b.x) / 2 + px * k, y: (a.y + b.y) / 2 + py * k };
}

// `p` = moves climbed, continuous (2.4 = 40% of the way from hold 2 to hold 3).
// `match` = 0–1 progress of the top-out (match the finish, pull up) once p === top.
//
// One move, the way people actually climb it: high-step a foot, stand up, release the low
// hand and reach to the next hold as the body rises, then bring the other foot up.
export function climberPose(p: number, match: number, top: number): Pose {
  'worklet';
  const clamped = Math.max(0, Math.min(p, top));
  const i = Math.floor(clamped);
  const f = clamped - i;

  // These overlap on purpose: if the hips lag the lead foot, the foot crosses the hip and the
  // knee spins; if they outrun the trailing foot, that leg overstretches (both are tested).
  const leadFoot = phase(f, 0.05, 0.55);
  const lift = phase(f, 0.1, 0.8);
  const reach = phase(f, 0.25, 0.6);
  const trailFoot = phase(f, 0.2, 0.65);

  // The low hand (on hold i-1) moves to hold i+1: the same side, two holds up.
  const side = Math.sign(holdX(i - 1));
  const gripNow = gripX(i, top);
  const gripNext = gripX(i + 1, top);
  const swing = Math.sin(Math.PI * reach);
  const moving: Point = {
    x: lerp(holdX(i - 1), gripNext, reach) + side * ARC * swing,
    y: lerp(holdY(i - 1), holdY(i + 1), reach),
  };
  const fixed: Point = { x: gripNow, y: holdY(i) };
  if (match > 0) {
    moving.x = lerp(moving.x, gripNow + side * MATCH_GAP, match);
    moving.y = lerp(moving.y, holdY(i), match);
    fixed.x = lerp(fixed.x, gripNow - side * MATCH_GAP, match);
  }

  const rise = lift * STEP + match * MANTLE * STEP;
  const bodyX = lerp(lerp(gripNow, gripNext, lift) * 0.35, 0, match);
  const pelvis = { x: bodyX - side * SWAY * swing, y: holdY(i) - HIP_BELOW + rise };

  // The spine leans from the hips toward the reach; shoulders and hips turn with it.
  const leanX = (side * SWAY * 1.6 * swing) / TORSO;
  const leanY = Math.sqrt(1 - leanX * leanX);
  const along = (from: Point, up: number, right: number): Point => ({
    x: from.x + leanX * up + leanY * right,
    y: from.y + leanY * up - leanX * right,
  });
  const neck = along(pelvis, TORSO, 0);
  const head = along(neck, NECK, 0);
  const lShoulder = along(neck, -SHOULDER_DROP, -SHOULDER_W);
  const rShoulder = along(neck, -SHOULDER_DROP, SHOULDER_W);
  const lHip = along(pelvis, 0, -HIP_W);
  const rHip = along(pelvis, 0, HIP_W);

  // The foot opposite the moving hand leads, like a real cross-body move.
  const lead = footY(i) + leadFoot * STEP + match * MANTLE * STEP;
  const trail = footY(i) + trailFoot * STEP + match * MANTLE * STEP;
  const leftLeads = side > 0;
  const wide = STEP_OUT * Math.sin(Math.PI * leadFoot);
  const lFoot = { x: -FOOT_X - (leftLeads ? wide : 0), y: leftLeads ? lead : trail };
  const rFoot = { x: FOOT_X + (leftLeads ? 0 : wide), y: leftLeads ? trail : lead };

  const lHand = side < 0 ? moving : fixed;
  const rHand = side < 0 ? fixed : moving;

  return {
    head,
    neck,
    pelvis,
    lShoulder,
    rShoulder,
    lHip,
    rHip,
    lHand,
    rHand,
    lFoot,
    rFoot,
    // Elbows bend out and down; knees turn out and up (a frog stance, as climbers stand).
    lElbow: bend(lShoulder, lHand, UPPER_ARM, -0.8, -0.6),
    rElbow: bend(rShoulder, rHand, UPPER_ARM, 0.8, -0.6),
    lKnee: bend(lHip, lFoot, THIGH, -0.8, 0.6),
    rKnee: bend(rHip, rFoot, THIGH, 0.8, 0.6),
  };
}

// Small deterministic random so the wall looks hand-set but identical on every render.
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
