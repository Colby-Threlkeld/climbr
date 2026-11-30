import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, type ImageSourcePropType } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  type SharedValue,
} from 'react-native-reanimated';

import { useTheme } from '@/theme/useTheme';

import { climberPose, FOREARM, SHIN, THIGH, TORSO, UPPER_ARM, type Joint, type Pose } from './pose';

// The climber is a cut-out puppet, seen from behind like someone you'd watch at the gym: small
// hand-drawn parts (assets/dev/climber, our own art) that are only moved and rotated. No SVG or
// Skia dependency is needed (step 10 picks one), and it draws the same on web and native.
// Colors are baked into the images, one set per mode: tinting images on web uses SVG filters,
// which are slow to animate. `src/build.py` beside the images redraws them.
const art = {
  light: {
    head: require('../../../../assets/dev/climber/light/head.png'),
    torso: require('../../../../assets/dev/climber/light/torso.png'),
    hand: require('../../../../assets/dev/climber/light/hand.png'),
    shoe: require('../../../../assets/dev/climber/light/shoe.png'),
    upperArmInk: require('../../../../assets/dev/climber/light/upper-arm-ink.png'),
    upperArm: require('../../../../assets/dev/climber/light/upper-arm-fill.png'),
    forearmInk: require('../../../../assets/dev/climber/light/forearm-ink.png'),
    forearm: require('../../../../assets/dev/climber/light/forearm-fill.png'),
    thighInk: require('../../../../assets/dev/climber/light/thigh-ink.png'),
    thigh: require('../../../../assets/dev/climber/light/thigh-fill.png'),
    shinInk: require('../../../../assets/dev/climber/light/shin-ink.png'),
    shin: require('../../../../assets/dev/climber/light/shin-fill.png'),
  },
  dark: {
    head: require('../../../../assets/dev/climber/dark/head.png'),
    torso: require('../../../../assets/dev/climber/dark/torso.png'),
    hand: require('../../../../assets/dev/climber/dark/hand.png'),
    shoe: require('../../../../assets/dev/climber/dark/shoe.png'),
    upperArmInk: require('../../../../assets/dev/climber/dark/upper-arm-ink.png'),
    upperArm: require('../../../../assets/dev/climber/dark/upper-arm-fill.png'),
    forearmInk: require('../../../../assets/dev/climber/dark/forearm-ink.png'),
    forearm: require('../../../../assets/dev/climber/dark/forearm-fill.png'),
    thighInk: require('../../../../assets/dev/climber/dark/thigh-ink.png'),
    thigh: require('../../../../assets/dev/climber/dark/thigh-fill.png'),
    shinInk: require('../../../../assets/dev/climber/dark/shin-ink.png'),
    shin: require('../../../../assets/dev/climber/dark/shin-fill.png'),
  },
} satisfies Record<'light' | 'dark', Record<string, ImageSourcePropType>>;

// Image sizes in px. These mirror build.py.
const BONE_PAD = 10; // drawn past each joint, for the rounded ends
const BONE_H = 28;
const TORSO_ART = { w: 56, h: 64 };
const HEAD_ART = { w: 40, h: 40 };
const HAND_ART = { w: 19, h: 20 };
const SHOE_ART = { w: 26, h: 16 };

type Rig = { pose: SharedValue<Pose>; anchor: number };

export function Climber({
  progress,
  match,
  top,
  anchor,
}: {
  progress: SharedValue<number>;
  match: SharedValue<number>;
  top: number;
  anchor: number;
}) {
  const { scheme } = useTheme();
  const a = art[scheme];
  // Solved once per frame on the UI thread; every part reads the same pose.
  const pose = useDerivedValue(() => climberPose(progress.get(), match.get(), top));
  const rig = { pose, anchor };

  // Back to front. A climber faces the wall, so hands and feet are furthest from us and the
  // torso and head are nearest. Within a limb: all the ink, then the hand or shoe, then the
  // fills, so one unbroken outline runs around the elbow or knee.
  return (
    <>
      {(['l', 'r'] as const).map((s) => (
        <Limb
          key={`arm-${s}`}
          rig={rig}
          joints={[`${s}Shoulder`, `${s}Elbow`, `${s}Hand`]}
          lengths={[UPPER_ARM, FOREARM]}
          ink={[a.upperArmInk, a.forearmInk]}
          fill={[a.upperArm, a.forearm]}
          end={<Hand rig={rig} side={s} source={a.hand} />}
        />
      ))}
      {(['l', 'r'] as const).map((s) => (
        <Limb
          key={`leg-${s}`}
          rig={rig}
          joints={[`${s}Hip`, `${s}Knee`, `${s}Foot`]}
          lengths={[THIGH, SHIN]}
          ink={[a.thighInk, a.shinInk]}
          fill={[a.thigh, a.shin]}
          end={<Shoe rig={rig} side={s} source={a.shoe} />}
        />
      ))}
      <Torso rig={rig} source={a.torso} />
      <Head rig={rig} source={a.head} />
    </>
  );
}

type Pair<T> = [T, T]; // [upper, lower] half of a limb

function Limb({
  rig,
  joints: [root, mid, tip],
  lengths,
  ink,
  fill,
  end,
}: {
  rig: Rig;
  joints: [Joint, Joint, Joint];
  lengths: Pair<number>;
  ink: Pair<ImageSourcePropType>;
  fill: Pair<ImageSourcePropType>;
  end: ReactNode;
}) {
  const upper = { from: root, to: mid, length: lengths[0] };
  const lower = { from: mid, to: tip, length: lengths[1] };
  return (
    <>
      <Bone rig={rig} {...lower} source={ink[1]} />
      <Bone rig={rig} {...upper} source={ink[0]} />
      {end}
      <Bone rig={rig} {...lower} source={fill[1]} />
      <Bone rig={rig} {...upper} source={fill[0]} />
    </>
  );
}

function Bone({
  rig: { pose, anchor },
  from,
  to,
  length,
  source,
}: {
  rig: Rig;
  from: Joint;
  to: Joint;
  length: number;
  source: ImageSourcePropType;
}) {
  const w = length + BONE_PAD * 2;
  const style = useAnimatedStyle(() => {
    const p = pose.get()[from];
    const q = pose.get()[to];
    const dx = q.x - p.x;
    const dy = p.y - q.y; // pose y is up, screen y is down
    return {
      transform: [
        { translateX: (p.x + q.x) / 2 - w / 2 },
        { translateY: anchor - (p.y + q.y) / 2 - BONE_H / 2 },
        { rotate: `${Math.atan2(dy, dx)}rad` },
        // 1 almost always. It dips when a joint turns toward us (foreshortening, see pose.ts).
        { scaleX: Math.hypot(dx, dy) / length },
      ],
    };
  });
  return <Part source={source} size={{ w, h: BONE_H }} style={style} />;
}

function Torso({ rig: { pose, anchor }, source }: { rig: Rig; source: ImageSourcePropType }) {
  const style = useAnimatedStyle(() => {
    const { neck, pelvis } = pose.get();
    return {
      transform: [
        { translateX: (neck.x + pelvis.x) / 2 - TORSO_ART.w / 2 },
        { translateY: anchor - (neck.y + pelvis.y) / 2 - TORSO_ART.h / 2 },
        { rotate: `${Math.asin((neck.x - pelvis.x) / TORSO)}rad` },
      ],
    };
  });
  return <Part source={source} size={TORSO_ART} style={style} />;
}

function Head({ rig: { pose, anchor }, source }: { rig: Rig; source: ImageSourcePropType }) {
  const style = useAnimatedStyle(() => {
    const { head, neck, pelvis } = pose.get();
    return {
      transform: [
        { translateX: head.x - HEAD_ART.w / 2 },
        { translateY: anchor - head.y - HEAD_ART.h / 2 },
        // Tilts a little further than the spine: the climber is looking at the next hold.
        { rotate: `${Math.asin((neck.x - pelvis.x) / TORSO) * 1.4}rad` },
      ],
    };
  });
  return <Part source={source} size={HEAD_ART} style={style} />;
}

type Side = 'l' | 'r';

function Hand({
  rig: { pose, anchor },
  side,
  source,
}: {
  rig: Rig;
  side: Side;
  source: ImageSourcePropType;
}) {
  const flip = side === 'l' ? -1 : 1; // the art is a right hand, thumb toward the body
  const style = useAnimatedStyle(() => {
    const p = pose.get();
    const hand = side === 'l' ? p.lHand : p.rHand;
    const elbow = side === 'l' ? p.lElbow : p.rElbow;
    // Follows the forearm sideways, but fingers always point up: hands hang from holds.
    const tilt = Math.atan2(hand.x - elbow.x, Math.abs(hand.y - elbow.y) + FOREARM / 2);
    return {
      transform: [
        { translateX: hand.x - HAND_ART.w / 2 },
        { translateY: anchor - hand.y - HAND_ART.h / 2 },
        { rotate: `${tilt * 0.6}rad` },
        { scaleX: flip },
      ],
    };
  });
  return <Part source={source} size={HAND_ART} style={style} />;
}

function Shoe({
  rig: { pose, anchor },
  side,
  source,
}: {
  rig: Rig;
  side: Side;
  source: ImageSourcePropType;
}) {
  const flip = side === 'l' ? -1 : 1; // toes turned out
  const style = useAnimatedStyle(() => {
    const foot = side === 'l' ? pose.get().lFoot : pose.get().rFoot;
    return {
      transform: [
        { translateX: foot.x + flip * 4 - SHOE_ART.w / 2 },
        { translateY: anchor - foot.y - SHOE_ART.h / 2 + 2 },
        { scaleX: flip },
      ],
    };
  });
  return <Part source={source} size={SHOE_ART} style={style} />;
}

function Part({
  source,
  size,
  style,
}: {
  source: ImageSourcePropType;
  size: { w: number; h: number };
  style: ComponentProps<typeof Animated.Image>['style'];
}) {
  // Decorative: ClimbWall's aria-label already describes the whole scene.
  return (
    <Animated.Image
      source={source}
      alt=""
      fadeDuration={0} // Android fades images in by default; the parts would appear one by one
      style={[styles.part, { width: size.w, height: size.h }, style]}
    />
  );
}

const styles = StyleSheet.create({
  part: { position: 'absolute', left: 0, top: 0 },
});
