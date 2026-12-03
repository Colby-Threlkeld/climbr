import { THIGH, UPPER_ARM } from '../pose';
import { armsOutPose, FIGURE_HEIGHT, FINGERTIP, standPose } from '../stand';

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);

describe('standing figure', () => {
  it('never stretches an arm or leg', () => {
    for (const pose of [standPose(), standPose(42, 56)]) {
      expect(dist(pose.rShoulder, pose.rHand)).toBeLessThanOrEqual(UPPER_ARM * 2);
      expect(dist(pose.rHip, pose.rFoot)).toBeLessThanOrEqual(THIGH * 2);
    }
  });

  it('puts the fingertips exactly one wingspan apart', () => {
    for (const span of [120, 175, 180, 230]) {
      const reach = 2 * (armsOutPose(span, 175).rHand.x + FINGERTIP);
      expect((reach / FIGURE_HEIGHT) * 175).toBeCloseTo(span);
    }
  });

  it('keeps the hands level and even, at any wingspan', () => {
    for (const span of [120, 180, 230]) {
      const p = armsOutPose(span, 175);
      expect(p.lHand).toEqual({ x: -p.rHand.x, y: p.rHand.y });
      expect(p.rElbow.x).toBeGreaterThan(p.rShoulder.x);
      expect(p.rHand.x).toBeGreaterThan(p.rElbow.x);
    }
  });
});
