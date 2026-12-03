import { motion } from '@/theme/tokens';

import { bend, bump, ease, FOREARM, lerp, POLE, SHIN, THIGH, UPPER_ARM } from './pose';
import type { Point, Pose } from './pose';

// Math for the onboarding finale: the climber falls while the camera pans down into Home.
// `clock` runs 0 to 1 at a steady rate. The fall AND the camera are worked out from it, so they
// can't drift apart, even when frames drop. Distances are in screen heights, so it plays the
// same on every device.

// How far the mountains sink by the top of the climb, as a share of their height. The camera is
// high up by then, and that's what gives it somewhere to pan down to.
export const CLIMB_SINK = 0.75;

const FALL_S = motion.finaleFall / 1000;
const CAMERA_S = 1.2;
// Real gravity is one constant pull, so this is too. At this strength the climber always falls
// a little faster than the camera pans: they stay in view while Home rushes up, then drop off
// the bottom as the camera slows down. Much weaker and they'd drift UP the screen (tested).
const GRAVITY = 3.2; // screens per second, per second
const TUMBLE = 1.9; // radians turned by the end of the fall
const FLAIL_HZ = 2.4;

const ARM_REACH = (UPPER_ARM + FOREARM) * 0.86;
const LEG_DROP = (THIGH + SHIN) * 0.78;
const GLANCE = 5;

// How much of the pan is left: 1 = still up at the wall, 0 = settled on Home.
export function panLeft(clock: number): number {
  'worklet';
  return 1 - ease(Math.min(1, (clock * FALL_S) / CAMERA_S));
}

// How far down the screen the climber is from where they let go: the fall minus the pan.
export function fallOffset(clock: number): number {
  'worklet';
  const t = clock * FALL_S;
  return (GRAVITY * t * t) / 2 - (1 - panLeft(clock));
}

export function tumble(clock: number): number {
  'worklet';
  return TUMBLE * clock * clock;
}

// `slip` 0 to 1: a glance to the side, then hands and feet come off holds that aren't there any
// more. After that the arms windmill and the legs kick. At slip 0 this is exactly `p`, so
// there's no jump when it takes over.
export function fallPose(p: Pose, slip: number, clock: number): Pose {
  'worklet';
  if (slip === 0) return p;
  const k = ease(slip);
  const wave = Math.sin(clock * FALL_S * Math.PI * 2 * FLAIL_HZ);

  // Left and right get opposite waves, so they alternate. Hands stay above the elbows, because
  // the hand artwork always points up.
  const hand = (from: Point, shoulder: Point, side: number): Point => {
    const angle = 0.85 + side * 0.45 * wave;
    return {
      x: lerp(from.x, shoulder.x + side * Math.cos(angle) * ARM_REACH, k),
      y: lerp(from.y, shoulder.y + Math.sin(angle) * ARM_REACH, k),
    };
  };
  const foot = (from: Point, hip: Point, side: number): Point => ({
    x: lerp(from.x, hip.x + side * 20, k),
    y: lerp(from.y, hip.y - LEG_DROP + side * 10 * wave, k),
  });

  const lHand = hand(p.lHand, p.lShoulder, -1);
  const rHand = hand(p.rHand, p.rShoulder, 1);
  const lFoot = foot(p.lFoot, p.lHip, -1);
  const rFoot = foot(p.rFoot, p.rHip, 1);
  return {
    ...p,
    head: { x: p.head.x + GLANCE * bump(slip, 0, 1), y: p.head.y },
    lHand,
    rHand,
    lFoot,
    rFoot,
    // The climber's own bend directions, so nothing jumps as the fall takes over.
    lElbow: bend(p.lShoulder, lHand, UPPER_ARM, -POLE.elbow.x, POLE.elbow.y),
    rElbow: bend(p.rShoulder, rHand, UPPER_ARM, POLE.elbow.x, POLE.elbow.y),
    lKnee: bend(p.lHip, lFoot, THIGH, -POLE.knee.x, POLE.knee.y),
    rKnee: bend(p.rHip, rFoot, THIGH, POLE.knee.x, POLE.knee.y),
  };
}
