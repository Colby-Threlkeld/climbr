import {
  climberPose,
  FOREARM,
  footY,
  holdX,
  holdY,
  SHIN,
  STEP,
  THIGH,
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

  it('never stretches a limb absurdly mid-move', () => {
    for (let f = 0; f <= 1; f += 0.05) {
      const pose = climberPose(2 + f, 0, 10);
      expect(dist(pose.neck, pose.lHand)).toBeLessThan(STEP * 1.1);
      expect(dist(pose.neck, pose.rHand)).toBeLessThan(STEP * 1.1);
      expect(dist(pose.pelvis, pose.lFoot)).toBeLessThan(STEP * 1.1);
      expect(dist(pose.pelvis, pose.rFoot)).toBeLessThan(STEP * 1.1);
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
