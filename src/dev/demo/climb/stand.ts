import { bend, THIGH, TORSO, UPPER_ARM, type Pose } from './pose';

// The climber standing on the floor, facing the wall. Same puppet and units as pose.ts, but y is
// measured up from the feet. Used by the height and wingspan questions.
const HIP_Y = 71.4; // just under a straight leg, so the knees never lock
const HIP_W = 5.5; // matches the seat in build.py
const FOOT_W = 9;
export const SHOULDER_Y = HIP_Y + TORSO - 4;
const SHOULDER_W = 13;
const HEAD_Y = HIP_Y + TORSO + 17;

// Measured from the artwork: the hair and the soles reach past the head and foot joints.
const HAIR = 18;
export const SOLE = 10;
export const FINGERTIP = 8.7; // from the middle of the hand to the fingertips
export const FIGURE_HEIGHT = HEAD_Y + HAIR + SOLE;

// Hands hang at the sides unless told otherwise. `handX` is how far each hand is from the centre.
export function standPose(handX = 25, handY = 50): Pose {
  'worklet';
  const lShoulder = { x: -SHOULDER_W, y: SHOULDER_Y };
  const rShoulder = { x: SHOULDER_W, y: SHOULDER_Y };
  const lHip = { x: -HIP_W, y: HIP_Y };
  const rHip = { x: HIP_W, y: HIP_Y };
  const lHand = { x: -handX, y: handY };
  const rHand = { x: handX, y: handY };
  const lFoot = { x: -FOOT_W, y: 0 };
  const rFoot = { x: FOOT_W, y: 0 };
  // Arms longer than the artwork's (a long wingspan) stretch evenly: `bend` then puts the elbow
  // halfway, and each bone's image stretches to reach it.
  return {
    head: { x: 0, y: HEAD_Y },
    neck: { x: 0, y: HIP_Y + TORSO },
    pelvis: { x: 0, y: HIP_Y },
    lShoulder,
    rShoulder,
    lHip,
    rHip,
    lHand,
    rHand,
    lFoot,
    rFoot,
    lElbow: bend(lShoulder, lHand, UPPER_ARM, -0.8, -0.3),
    rElbow: bend(rShoulder, rHand, UPPER_ARM, 0.8, -0.3),
    lKnee: bend(lHip, lFoot, THIGH, -0.8, 0.2),
    rKnee: bend(rHip, rFoot, THIGH, 0.8, 0.2),
  };
}

// Arms straight out, with the fingertips exactly `spanCm` apart on a figure drawn `heightCm`
// tall. The elbows sit on the line, so a short wingspan shortens the arms instead of bending
// them, and the picture always matches the number.
export function armsOutPose(spanCm: number, heightCm: number): Pose {
  'worklet';
  const hand = (spanCm / heightCm) * (FIGURE_HEIGHT / 2) - FINGERTIP;
  const elbow = (hand + SHOULDER_W) / 2;
  return {
    ...standPose(hand, SHOULDER_Y),
    lElbow: { x: -elbow, y: SHOULDER_Y },
    rElbow: { x: elbow, y: SHOULDER_Y },
  };
}
