// Geometry for the onboarding climb: where the route holds sit and where the climber's joints
// are at any moment. Everything here is a pure worklet, so the climber is posed on the UI
// thread every frame and React never re-renders while it moves.
//
// Coordinates are "wall space" in px: x from the route's centre line (right = +), y UP from
// hold 0. Screen code flips y. One answered question = one move = one STEP up the wall.
// These are illustration measurements (like beta coordinates), not layout sizes, so they live
// here and not in tokens.ts.

// Vertical gap between route holds. 64, not 88 (D38): with arms 60 long, holds 88 apart put the
// low hand down by the hips, so the arm folded out sideways and the climber looked like a
// spider. Now the low hand rests around the belly and the high hand just over the head.
export const STEP = 64;
export const HOLD_X = 26; // route holds zig-zag this far either side (was 32: closer = elbows in)
export const FOOT_X = 18; // narrow stance, feet under the hips (Dec 2026: wide read as a spider)
export const HIP_BELOW = 80; // pelvis under the top hand at rest: the high arm only slightly bent
export const LEG = 63; // hip-to-foot height at rest: standing tall on soft knees, not squatting

// Bone lengths. They match the artwork in assets/dev/climber, so change both together.
export const TORSO = 40;
export const UPPER_ARM = 30;
export const FOREARM = 30;
export const THIGH = 36;
export const SHIN = 36;
const SHOULDER_W = 13; // half the shoulder width
const SHOULDER_DROP = 4; // shoulders sit just under the base of the neck
const HIP_W = 5.5; // matches the seat in build.py
const NECK = 17; // base of the neck to the middle of the head

const DIP = 3; // the body sinks this far before it pushes off (anticipation)
const BREATH = 1.1; // how far the body rises and falls while hanging on
const LOOK = 3; // the head leads: it turns toward the next hold before the hand goes
const SWAY = 7; // hips swing away from the reaching hand, as a real climber counterbalances
const ARC = 10; // the moving hand swings out this far mid-reach, so it reads as a reach
const STEP_OUT = 4; // the leading foot swings wide, around the hip, on its high step
const MATCH_GAP = 19; // hands on both ends of the finish jug, so they show either side of the head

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

// Minimum-jerk curve, the one real arms follow when they reach. Speed AND acceleration are zero
// at both ends, so a limb never starts or stops with a visible tick (cubic easing does).
export function ease(t: number): number {
  'worklet';
  return t * t * t * (10 + t * (6 * t - 15));
}

// A smooth bump: 0 → 1 → 0 while f goes from `start` to `start + len`, flat at both ends. For
// movement that comes and goes inside one move, so it can never break the join between moves.
export function bump(f: number, start: number, len: number): number {
  'worklet';
  const t = clamp01((f - start) / len);
  return 64 * Math.pow(t * (1 - t), 3);
}

// Progress of one sub-movement that runs from `start` for `len` of the move.
function phase(f: number, start: number, len: number): number {
  'worklet';
  return ease(clamp01((f - start) / len));
}

export function lerp(a: number, b: number, t: number): number {
  'worklet';
  return a + (b - a) * t;
}

// Elbow or knee between two ends (two-bone inverse kinematics): both bones keep their real
// length, and the joint bends toward (poleX, poleY). When the limb points straight along the
// pole, "which way to bend" would flip in a single frame, so the bend shrinks smoothly instead.
// That reads as the joint turning toward the viewer.
const POLE_SOFTNESS = 0.08;
export function bend(a: Point, b: Point, bone: number, poleX: number, poleY: number): Point {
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
// `match` = 0–1 progress of the top-out (match the finish, pull up) once p reaches top.
// `breath` = 0 to 1: only the body moves with it, and the arms and legs absorb it, so hands
// and feet stay exactly on their holds.
//
// One move, the way people actually climb it: high-step a foot, stand up, release the low
// hand and reach to the next hold as the body rises, then bring the other foot up.
//
// Every limb has landed by LANDED, so from there on the pose IS the next hold's resting pose.
// Moving to that hold early changes nothing you can see, and it lets the top-out start while
// the spring driving `p` is still creeping through its last few percent.
export const LANDED = 0.95;
// Which way elbows and knees bend (right side; the left mirrors x). Shared with the fall
// (fall.ts) so the pose doesn't jump when it takes over.
export const POLE = { elbow: { x: 0.4, y: -0.9 }, knee: { x: 0.6, y: -0.15 } } as const;
const ARM_MAX = UPPER_ARM + FOREARM - 1.5;
const LEG_MAX = THIGH + SHIN - 1.5;
function within(anchor: Point, p: Point, max: number): Point {
  'worklet';
  const d = Math.hypot(p.x - anchor.x, p.y - anchor.y);
  if (d <= max) return p;
  return { x: anchor.x + ((p.x - anchor.x) * max) / d, y: anchor.y + ((p.y - anchor.y) * max) / d };
}
export function climberPose(p: number, match: number, top: number, breath = 0): Pose {
  'worklet';
  const clamped = Math.max(0, Math.min(p, top));
  const i = Math.floor(clamped + 1 - LANDED);
  const f = Math.max(0, clamped - i);

  // These overlap on purpose: if the hips lag the lead foot, the foot crosses the hip and the
  // knee spins; if they outrun the trailing foot, that leg overstretches; if they rise before
  // the low hand lets go, that arm does (all tested). Everything must end by LANDED.
  // Natural order (Dec 2026 rework): the lead foot high-steps first, the body stands up on
  // it, the free hand reaches as the body rises, and the trailing foot comes up last.
  // The high step is two stages: up to about knee height, then the rest as they stand on it,
  // so the foot never comes up past the hip with the knee folded out.
  const leadFoot = 0.5 * phase(f, 0.0, 0.35) + 0.5 * phase(f, 0.3, 0.5);
  const lift = phase(f, 0.15, 0.7);
  const reach = phase(f, 0.3, 0.6);
  const trailFoot = phase(f, 0.42, 0.53);

  // The low hand (on hold i-1) moves to hold i+1: the same side, two holds up.
  const side = Math.sign(holdX(i - 1));
  const gripNow = gripX(i, top);
  const gripNext = gripX(i + 1, top);
  const swing = bump(f, 0.2, 0.7);
  // The hand swings out around the shoulder on its way up. Reaching in toward the centre line
  // (the finish jug) needs a wider swing, or the hand would pass through the shoulder.
  const arc = ARC + Math.max(0, Math.abs(holdX(i - 1)) - Math.abs(gripNext)) * 0.9;
  const moving: Point = {
    x: lerp(holdX(i - 1), gripNext, reach) + side * arc * swing,
    y: lerp(holdY(i - 1), holdY(i + 1), reach),
  };
  const fixed: Point = { x: gripNow, y: holdY(i) };
  if (match > 0) {
    moving.x = lerp(moving.x, gripNow + side * MATCH_GAP, match);
    moving.y = lerp(moving.y, holdY(i), match);
    fixed.x = lerp(fixed.x, gripNow - side * MATCH_GAP, match);
  }

  const rise = lift * STEP - DIP * bump(f, 0, 0.3) + BREATH * breath;
  const bodyX = lerp(lerp(gripNow, gripNext, lift) * 0.3, 0, match);
  const pelvis = { x: bodyX - side * SWAY * swing, y: holdY(i) - HIP_BELOW + rise };

  // The spine leans from the hips toward the reach; shoulders and hips turn with it.
  const leanX = (side * SWAY * 1.6 * swing) / TORSO;
  const leanY = Math.sqrt(1 - leanX * leanX);
  const along = (from: Point, up: number, right: number): Point => ({
    x: from.x + leanX * up + leanY * right,
    y: from.y + leanY * up - leanX * right,
  });
  const neck = along(pelvis, TORSO, 0);
  const look = side * LOOK * bump(f, 0.02, 0.75);
  const head = along(neck, NECK, look);
  const lShoulder = along(neck, -SHOULDER_DROP, -SHOULDER_W);
  const rShoulder = along(neck, -SHOULDER_DROP, SHOULDER_W);
  const lHip = along(pelvis, 0, -HIP_W);
  const rHip = along(pelvis, 0, HIP_W);

  // The foot opposite the moving hand leads, like a real cross-body move.
  const lead = footY(i) + leadFoot * STEP;
  const trail = footY(i) + trailFoot * STEP;
  const leftLeads = side > 0;
  const wide = STEP_OUT * bump(f, 0.05, 0.55);
  const lFoot = { x: -FOOT_X - (leftLeads ? wide : 0), y: leftLeads ? lead : trail };
  const rFoot = { x: FOOT_X + (leftLeads ? 0 : wide), y: leftLeads ? trail : lead };

  // A limb can't stretch past its bones: a hand that would has let go of its hold early, and
  // a trailing foot that would has come off and hangs below the hip until it's placed again.
  // At rest nothing is near the limit, so hands and feet sit exactly on their holds.
  const lHand = within(lShoulder, side < 0 ? moving : fixed, ARM_MAX);
  const rHand = within(rShoulder, side < 0 ? fixed : moving, ARM_MAX);
  const lFootAt = within(lHip, lFoot, LEG_MAX);
  const rFootAt = within(rHip, rFoot, LEG_MAX);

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
    lFoot: lFootAt,
    rFoot: rFootAt,
    // Elbows drop down toward the hips, like a person hanging on, not out like legs on a
    // spider. Knees still turn out a little, as climbers stand.
    lElbow: bend(lShoulder, lHand, UPPER_ARM, -POLE.elbow.x, POLE.elbow.y),
    rElbow: bend(rShoulder, rHand, UPPER_ARM, POLE.elbow.x, POLE.elbow.y),
    // Knees turn out gently and a little down, as a climber stands on a wall. The old poles
    // (well out and UP) threw a high-stepping knee out sideways above the hip: the spider.
    lKnee: bend(lHip, lFootAt, THIGH, -POLE.knee.x, POLE.knee.y),
    rKnee: bend(rHip, rFootAt, THIGH, POLE.knee.x, POLE.knee.y),
  };
}
