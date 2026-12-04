import {
  climberPose,
  FOREARM,
  footY,
  holdX,
  holdY,
  LANDED,
  SHIN,
  STEP,
  THIGH,
  TORSO,
  UPPER_ARM,
  type Pose,
} from '../pose';

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);

describe('climb pose', () => {
  it('zig-zags the route holds', () => {
    expect(holdX(0)).toBeLessThan(0);
    expect(holdX(1)).toBeGreaterThan(0);
    expect(holdX(-1)).toBeGreaterThan(0); // the start hold, under hold 1's side
  });

  it('rests with both hands and feet exactly on holds', () => {
    const pose = climberPose(3, 0, 10);
    expect(pose.rHand).toEqual({ x: holdX(3), y: holdY(3) }); // hold 3 is on the right
    expect(pose.lHand).toEqual({ x: holdX(2), y: holdY(2) });
    expect(pose.lFoot.y).toBe(footY(3));
    expect(pose.rFoot.y).toBe(footY(3));
  });

  it('ends a move where the next one starts, so the climb has no jumps', () => {
    const end = climberPose(3.999999, 0, 10);
    const start = climberPose(4, 0, 10);
    for (const joint of Object.keys(start) as (keyof typeof start)[]) {
      expect(dist(end[joint], start[joint])).toBeLessThan(0.01);
    }
  });

  it('has fully landed by LANDED, so the top-out can start early without a jump', () => {
    for (const k of [3, 4, 10]) {
      const before = climberPose(k - 1 + LANDED - 1e-6, 0, 10);
      const rest = climberPose(k, 0, 10);
      for (const joint of Object.keys(rest) as (keyof Pose)[]) {
        expect(dist(before[joint], rest[joint])).toBeLessThan(0.01);
      }
    }
    // The top-out only makes sense on the finish hold, and by LANDED the climber is on it.
    expect(climberPose(9 + LANDED, 0.5, 10)).toEqual(climberPose(10, 0.5, 10));
  });

  it('breathes with the body only: hands and feet stay on their holds', () => {
    const out = climberPose(4, 0, 10, 0);
    const inn = climberPose(4, 0, 10, 1);
    for (const joint of ['lHand', 'rHand', 'lFoot', 'rFoot'] as const) {
      expect(inn[joint]).toEqual(out[joint]);
    }
    expect(inn.neck.y).toBeGreaterThan(out.neck.y);
  });

  it('starts and stops softly: hands and feet barely move at either end of a move', () => {
    const frame = 0.01;
    for (const [a, b] of [
      [4, 4 + frame],
      [5 - frame, 5],
    ]) {
      const [p, q] = [climberPose(a, 0, 10), climberPose(b, 0, 10)];
      for (const joint of Object.keys(p) as (keyof Pose)[]) {
        expect(dist(p[joint], q[joint])).toBeLessThan(0.1);
      }
    }
  });

  // Measured from the shoulder and hip each limb hangs from, against its own bones (D38: the
  // old bound was STEP-based, which stopped meaning anything when the holds moved closer).
  it('never stretches a limb past its bones mid-move', () => {
    const arm = UPPER_ARM + FOREARM;
    const leg = THIGH + SHIN;
    for (let f = 0; f <= 1; f += 0.05) {
      const pose = climberPose(2 + f, 0, 10);
      expect(dist(pose.lShoulder, pose.lHand)).toBeLessThan(arm);
      expect(dist(pose.rShoulder, pose.rHand)).toBeLessThan(arm);
      expect(dist(pose.lHip, pose.lFoot)).toBeLessThan(leg);
      expect(dist(pose.rHip, pose.rFoot)).toBeLessThan(leg);
    }
  });

  // The low hand rests at the belly or higher, never down by the hips (D38: hands that hung at
  // hip height folded the arms out like a spider's).
  it('keeps a resting low hand well above the hips', () => {
    for (let k = 1; k < 9; k++) {
      const pose = climberPose(k, 0, 10);
      const low = Math.min(pose.lHand.y, pose.rHand.y);
      expect(low).toBeGreaterThan(pose.pelvis.y + TORSO / 3);
    }
  });

  it('stays at the top and matches the finish jug', () => {
    const pose = climberPose(99, 1, 10);
    expect(pose.lHand.y).toBe(holdY(10));
    expect(pose.rHand.y).toBe(holdY(10));
  });

  // Every moment of a left move, a right move, the last move, and the top-out.
  const moments: [string, Pose][] = [];
  for (let f = 0; f < 1; f += 0.02) {
    for (const i of [2, 3, 8, 9]) {
      moments.push([`move ${i}, ${f.toFixed(2)}`, climberPose(i + f, 0, 10)]);
      moments.push([`move ${i}, ${f.toFixed(2)}, breath in`, climberPose(i + f, 0, 10, 1)]);
    }
    moments.push([`top-out ${f.toFixed(2)}`, climberPose(10, f, 10)]);
  }

  it('never pulls an arm or leg longer than its bones', () => {
    const tooLong = moments.filter(
      ([, p]) =>
        dist(p.lShoulder, p.lHand) > UPPER_ARM + FOREARM + 1 ||
        dist(p.rShoulder, p.rHand) > UPPER_ARM + FOREARM + 1 ||
        dist(p.lHip, p.lFoot) > THIGH + SHIN + 1 ||
        dist(p.rHip, p.rFoot) > THIGH + SHIN + 1,
    );
    expect(tooLong.map(([when]) => when)).toEqual([]);
  });

  it('never snaps a joint from one frame to the next', () => {
    const frame = 1 / 60;
    for (let p = 2; p < 10; p += frame) {
      const a = climberPose(p, 0, 10);
      const b = climberPose(p + frame, 0, 10);
      for (const joint of Object.keys(a) as (keyof Pose)[]) {
        expect(dist(a[joint], b[joint])).toBeLessThan(STEP / 4);
      }
    }
  });

  it('puts both hands on the finish jug, which is on the centre line', () => {
    for (const top of [9, 10]) {
      const pose = climberPose(top, 1, top);
      expect(pose.lHand.x).toBeLessThan(0);
      expect(pose.rHand.x).toBeGreaterThan(0);
      expect(pose.lHand.x + pose.rHand.x).toBeCloseTo(0);
    }
  });
});
