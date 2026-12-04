import { fallOffset, fallPose, panLeft } from '../fall';
import { climberPose, FOREARM, SHIN, THIGH, UPPER_ARM, type Pose } from '../pose';

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);
const clocks = Array.from({ length: 101 }, (_, i) => i / 100);
const top = climberPose(11, 1, 11);

describe('onboarding finale', () => {
  it('pans from the wall to exactly Home', () => {
    expect(panLeft(0)).toBe(1);
    expect(panLeft(1)).toBeCloseTo(0, 10);
  });

  it('only ever moves the climber down the screen, then off the bottom', () => {
    clocks.slice(1).forEach((c, i) => {
      expect(fallOffset(c)).toBeGreaterThanOrEqual(fallOffset(clocks[i]) - 1e-6);
    });
    expect(fallOffset(1)).toBeGreaterThan(1.2);
  });

  it('keeps the climber in view until most of the pan is done', () => {
    for (const c of clocks) if (panLeft(c) > 0.3) expect(fallOffset(c)).toBeLessThan(0.2);
  });

  it('starts from exactly the top-out pose', () => {
    expect(fallPose(top, 0, 0)).toEqual(top);
    const next = fallPose(top, 0.01, 0);
    for (const j of Object.keys(top) as (keyof Pose)[]) {
      expect(dist(top[j], next[j])).toBeLessThan(0.1);
    }
  });

  it('never overstretches a limb or snaps a joint while slipping and flailing', () => {
    const frames = [
      ...clocks.map((s) => fallPose(top, s, 0)),
      ...clocks.map((c) => fallPose(top, 1, c)),
    ];
    frames.forEach((p, i) => {
      expect(dist(p.lShoulder, p.lHand)).toBeLessThanOrEqual(UPPER_ARM + FOREARM + 1);
      expect(dist(p.rShoulder, p.rHand)).toBeLessThanOrEqual(UPPER_ARM + FOREARM + 1);
      expect(dist(p.lHip, p.lFoot)).toBeLessThanOrEqual(THIGH + SHIN + 1);
      expect(dist(p.rHip, p.rFoot)).toBeLessThanOrEqual(THIGH + SHIN + 1);
      if (i === 0) return;
      for (const j of Object.keys(p) as (keyof Pose)[]) {
        expect(dist(p[j], frames[i - 1][j])).toBeLessThan(12);
      }
    });
  });
});
