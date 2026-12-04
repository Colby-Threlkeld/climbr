import { memo, type ComponentProps } from 'react';
import { StyleSheet, type ImageSourcePropType } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  type SharedValue,
} from 'react-native-reanimated';

import { useTheme } from '@/theme/useTheme';

import { useFigure, type Figure } from '../DemoContext';

import { fallPose } from './fall';
import { climberPose, FOREARM, SHIN, THIGH, TORSO, UPPER_ARM, type Joint, type Pose } from './pose';

// The climber is a cut-out puppet, seen from behind like someone you'd watch at the gym: small
// hand-drawn parts (assets/dev/climber, our own art) that are only moved and rotated. That's
// cheaper every frame than redrawing SVG paths, and it looks the same on web and native.
// Colors are baked into the images, one set per mode: tinting images on web uses SVG filters,
// which are slow to animate. `src/build.py` and `src/render.js` beside the images redraw them.
const art = {
  light: {
    head: require('../../../../assets/dev/climber/light/head.png'),
    tank: require('../../../../assets/dev/climber/light/tank.png'),
    hand: require('../../../../assets/dev/climber/light/hand.png'),
    shoe: require('../../../../assets/dev/climber/light/shoe.png'),
    backInk: require('../../../../assets/dev/climber/light/back-ink.png'),
    back: require('../../../../assets/dev/climber/light/back-fill.png'),
    seatInk: require('../../../../assets/dev/climber/light/seat-ink.png'),
    seat: require('../../../../assets/dev/climber/light/seat-fill.png'),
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
    tank: require('../../../../assets/dev/climber/dark/tank.png'),
    hand: require('../../../../assets/dev/climber/dark/hand.png'),
    shoe: require('../../../../assets/dev/climber/dark/shoe.png'),
    backInk: require('../../../../assets/dev/climber/dark/back-ink.png'),
    back: require('../../../../assets/dev/climber/dark/back-fill.png'),
    seatInk: require('../../../../assets/dev/climber/dark/seat-ink.png'),
    seat: require('../../../../assets/dev/climber/dark/seat-fill.png'),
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

// The woman (D37) shares every part but her head (a ponytail) and her top (a racerback tank).
const woman = {
  light: {
    head: require('../../../../assets/dev/climber/woman/light/head.png'),
    tank: require('../../../../assets/dev/climber/woman/light/tank.png'),
  },
  dark: {
    head: require('../../../../assets/dev/climber/woman/dark/head.png'),
    tank: require('../../../../assets/dev/climber/woman/dark/tank.png'),
  },
} satisfies Record<'light' | 'dark', Record<string, ImageSourcePropType>>;

// Image sizes in px. These mirror build.py.
const BONE_PAD = 14; // drawn past each joint, for the rounded ends
const BONE_H = 36;
const BODY_ART = { w: 64, h: 72 }; // back, seat and tank share one frame, so they always line up
const HEAD_ART = { w: 44, h: 44 };
const HAND_ART = { w: 22, h: 24 };
const SHOE_ART = { w: 30, h: 20 };
const SHOE_ROLL = 0.35; // how much the shoe follows the shin: the ankle takes up the rest

// `reach`: hands point along the forearm (standing figures) instead of always up (hanging).
type Rig = { pose: SharedValue<Pose>; anchor: number; reach?: boolean };
// `kind`: which drawing. Defaults to the one the climber picked in onboarding.

// Memoized: its props are shared values that never change, so React draws it once.
export const Climber = memo(function Climber({
  progress,
  match,
  breath,
  fall,
  top,
  anchor,
  kind,
}: {
  progress: SharedValue<number>;
  match: SharedValue<number>;
  breath: SharedValue<number>;
  fall?: { slip: SharedValue<number>; clock: SharedValue<number> }; // finale only (Finale.tsx)
  top: number;
  anchor: number;
  kind?: Figure;
}) {
  // Solved once per frame on the UI thread; every part reads the same pose.
  const pose = useDerivedValue(() => {
    const p = climberPose(progress.get(), match.get(), top, breath.get());
    return fall ? fallPose(p, fall.slip.get(), fall.clock.get()) : p;
  });
  return <ClimberArt pose={pose} anchor={anchor} kind={kind} />;
});

// The puppet itself, in whatever pose it's given. Also used for the standing figures in the
// height and wingspan questions (answers/Body.tsx).
export const ClimberArt = memo(function ClimberArt({
  pose,
  anchor,
  reach,
  kind,
}: Rig & { kind?: Figure }) {
  const { scheme } = useTheme();
  const picked = useFigure();
  const a = (kind ?? picked) === 'woman' ? { ...art[scheme], ...woman[scheme] } : art[scheme];
  const rig = { pose, anchor, reach };

  // Back to front. A climber faces the wall, so hands and feet are furthest from us and the
  // shirt and head are nearest. Arms + back are one group, legs + seat another. Each group
  // draws all its ink, then all its fills, so one outline runs around the whole group with no
  // line across a shoulder or hip.
  return (
    <>
      {SIDES.map((s) => (
        <Limb
          key={`arm-ink-${s}`}
          rig={rig}
          joints={armJoints(s)}
          lengths={ARM}
          art={[a.upperArmInk, a.forearmInk]}
        />
      ))}
      {SIDES.map((s) => (
        <Hand key={`hand-${s}`} rig={rig} side={s} source={a.hand} />
      ))}
      <Body rig={rig} source={a.backInk} />
      {SIDES.map((s) => (
        <Limb
          key={`arm-${s}`}
          rig={rig}
          joints={armJoints(s)}
          lengths={ARM}
          art={[a.upperArm, a.forearm]}
        />
      ))}
      <Body rig={rig} source={a.back} />

      {SIDES.map((s) => (
        <Limb
          key={`leg-ink-${s}`}
          rig={rig}
          joints={legJoints(s)}
          lengths={LEG_BONES}
          art={[a.thighInk, a.shinInk]}
        />
      ))}
      {SIDES.map((s) => (
        <Shoe key={`shoe-${s}`} rig={rig} side={s} source={a.shoe} />
      ))}
      <Body rig={rig} source={a.seatInk} />
      {SIDES.map((s) => (
        <Limb
          key={`leg-${s}`}
          rig={rig}
          joints={legJoints(s)}
          lengths={LEG_BONES}
          art={[a.thigh, a.shin]}
        />
      ))}
      <Body rig={rig} source={a.seat} />

      <Body rig={rig} source={a.tank} />
      <Head rig={rig} source={a.head} />
    </>
  );
});

type Side = 'l' | 'r';
type Pair<T> = [T, T]; // [upper, lower] half of a limb
type Joints = [Joint, Joint, Joint];

const SIDES: Pair<Side> = ['l', 'r'];
const ARM: Pair<number> = [UPPER_ARM, FOREARM];
const LEG_BONES: Pair<number> = [THIGH, SHIN];
const armJoints = (s: Side): Joints => [`${s}Shoulder`, `${s}Elbow`, `${s}Hand`];
const legJoints = (s: Side): Joints => [`${s}Hip`, `${s}Knee`, `${s}Foot`];

// The lower half goes first, so the upper half's cloth or muscle overlaps the joint.
function Limb({
  rig,
  joints: [root, mid, tip],
  lengths: [upper, lower],
  art: [upperArt, lowerArt],
}: {
  rig: Rig;
  joints: Joints;
  lengths: Pair<number>;
  art: Pair<ImageSourcePropType>;
}) {
  return (
    <>
      <Bone rig={rig} from={mid} to={tip} length={lower} source={lowerArt} />
      <Bone rig={rig} from={root} to={mid} length={upper} source={upperArt} />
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

function Body({ rig: { pose, anchor }, source }: { rig: Rig; source: ImageSourcePropType }) {
  const style = useAnimatedStyle(() => {
    const { neck, pelvis } = pose.get();
    return {
      transform: [
        { translateX: (neck.x + pelvis.x) / 2 - BODY_ART.w / 2 },
        { translateY: anchor - (neck.y + pelvis.y) / 2 - BODY_ART.h / 2 },
        { rotate: `${Math.asin((neck.x - pelvis.x) / TORSO)}rad` },
      ],
    };
  });
  return <Part source={source} size={BODY_ART} style={style} />;
}

function Head({ rig: { pose, anchor }, source }: { rig: Rig; source: ImageSourcePropType }) {
  const style = useAnimatedStyle(() => {
    const { head, neck } = pose.get();
    return {
      transform: [
        { translateX: head.x - HEAD_ART.w / 2 },
        { translateY: anchor - head.y - HEAD_ART.h / 2 },
        // Follows the line from neck to head, so it turns toward the next hold before the
        // body does, and settles after it (see LOOK in pose.ts).
        { rotate: `${Math.atan2(head.x - neck.x, head.y - neck.y) * 1.3}rad` },
      ],
    };
  });
  return <Part source={source} size={HEAD_ART} style={style} />;
}

function Hand({
  rig: { pose, anchor, reach },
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
    const tilt = reach
      ? Math.atan2(hand.x - elbow.x, hand.y - elbow.y)
      : Math.atan2(hand.x - elbow.x, Math.abs(hand.y - elbow.y) + FOREARM / 2) * 0.6;
    return {
      transform: [
        { translateX: hand.x - HAND_ART.w / 2 },
        { translateY: anchor - hand.y - HAND_ART.h / 2 },
        { rotate: `${tilt}rad` },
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
    const p = pose.get();
    const foot = side === 'l' ? p.lFoot : p.rFoot;
    const knee = side === 'l' ? p.lKnee : p.rKnee;
    // 0 with the shin upright; the shoe rolls part of the way as the knee swings out.
    const shin = Math.atan2(knee.x - foot.x, Math.max(knee.y - foot.y, SHIN / 4));
    return {
      transform: [
        { translateX: foot.x + flip * 4 - SHOE_ART.w / 2 },
        { translateY: anchor - foot.y - SHOE_ART.h / 2 + 3 },
        { rotate: `${shin * SHOE_ROLL}rad` },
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
