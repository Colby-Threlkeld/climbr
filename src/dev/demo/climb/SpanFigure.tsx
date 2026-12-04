import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { useTheme } from '@/theme/useTheme';

import { useFigure } from '../DemoContext';

import { FOREARM, UPPER_ARM } from './pose';
import { armsOutPose, FIGURE_HEIGHT, SHOULDER_Y, SOLE } from './stand';

// Large layers from assets/dev/climber/src/closeup.js. The small animated climber uses 4x art,
// which looks blurry this big.
const art = {
  light: {
    upperInk: require('../../../../assets/dev/climber/light/span-upper-arm-ink.png'),
    upper: require('../../../../assets/dev/climber/light/span-upper-arm-fill.png'),
    foreInk: require('../../../../assets/dev/climber/light/span-forearm-ink.png'),
    fore: require('../../../../assets/dev/climber/light/span-forearm-fill.png'),
    hand: require('../../../../assets/dev/climber/light/span-hand.png'),
    back: require('../../../../assets/dev/climber/light/span-back.png'),
    body: require('../../../../assets/dev/climber/light/span-body.png'),
  },
  dark: {
    upperInk: require('../../../../assets/dev/climber/dark/span-upper-arm-ink.png'),
    upper: require('../../../../assets/dev/climber/dark/span-upper-arm-fill.png'),
    foreInk: require('../../../../assets/dev/climber/dark/span-forearm-ink.png'),
    fore: require('../../../../assets/dev/climber/dark/span-forearm-fill.png'),
    hand: require('../../../../assets/dev/climber/dark/span-hand.png'),
    back: require('../../../../assets/dev/climber/dark/span-back.png'),
    body: require('../../../../assets/dev/climber/dark/span-body.png'),
  },
} satisfies Record<'light' | 'dark', Record<string, ImageSourcePropType>>;
// The woman's body layer (her head and top, D37). The arms and back are shared.
const womanBody = {
  light: require('../../../../assets/dev/climber/woman/light/span-body.png'),
  dark: require('../../../../assets/dev/climber/woman/dark/span-body.png'),
} satisfies Record<'light' | 'dark', ImageSourcePropType>;

// Figure units, matching build.py and closeup.js.
const BODY = { w: 90, h: 157 };
const BONE = { pad: 14, h: 36 };
const HAND = { w: 22, h: 24 };
const SIDES = [-1, 1] as const;

// How many px one cm is on screen. The width leaves room for arms 15% longer than the climber
// is tall, which covers almost everyone. Longer than that, the picture zooms out (see below).
const ROOM = 1.15;
export function spanScale(width: number, heightCm: number): number {
  return width / (heightCm * ROOM);
}

// 1, until the arms would go past the edges.
export function spanZoom(spanCm: number, heightCm: number): number {
  'worklet';
  return Math.min(1, (heightCm * ROOM) / Math.max(spanCm, 1));
}

// The climber with their arms out, to scale: fingertip to fingertip is always `span` cm on a
// body `heightCm` tall. Only the arms follow `span`. All of it moves on the UI thread.
// The top of the hair is at the top of the box, and the body is centred in `width`.
export function SpanFigure({
  span,
  heightCm,
  width,
}: {
  span: SharedValue<number>;
  heightCm: number;
  width: number;
}) {
  const { scheme } = useTheme();
  const figure = useFigure();
  const a = art[scheme];
  const bodyArt = figure === 'woman' ? womanBody[scheme] : a.body;
  const k = (spanScale(width, heightCm) * heightCm) / FIGURE_HEIGHT; // px per figure unit
  const rig = { span, heightCm, k };
  const body = { left: width / 2 - (BODY.w / 2) * k, width: BODY.w * k, height: BODY.h * k };

  // Same order as Climber.tsx: outlines, hands, the back's outline, arm fills, then the rest.
  // That runs one unbroken line around both arms and the back.
  return (
    <View aria-hidden pointerEvents="none" style={{ width, height: BODY.h * k }}>
      <View style={[styles.middle, { top: (FIGURE_HEIGHT - SOLE - SHOULDER_Y) * k }]}>
        {SIDES.map((side) => (
          <Arm key={side} rig={rig} side={side} upper={a.upperInk} fore={a.foreInk} />
        ))}
        {SIDES.map((side) => (
          <Hand key={side} rig={rig} side={side} source={a.hand} />
        ))}
      </View>
      <Image source={a.back} alt="" style={[styles.abs, body]} />
      <View style={[styles.middle, { top: (FIGURE_HEIGHT - SOLE - SHOULDER_Y) * k }]}>
        {SIDES.map((side) => (
          <Arm key={side} rig={rig} side={side} upper={a.upper} fore={a.fore} />
        ))}
      </View>
      <Image source={bodyArt} alt="" style={[styles.abs, body]} />
    </View>
  );
}

type Rig = { span: SharedValue<number>; heightCm: number; k: number };
type Side = (typeof SIDES)[number];

// The forearm goes first, so the upper arm covers the elbow.
function Arm({
  rig,
  side,
  upper,
  fore,
}: {
  rig: Rig;
  side: Side;
  upper: ImageSourcePropType;
  fore: ImageSourcePropType;
}) {
  return (
    <>
      <Bone rig={rig} side={side} part="fore" length={FOREARM} source={fore} />
      <Bone rig={rig} side={side} part="upper" length={UPPER_ARM} source={upper} />
    </>
  );
}

function Bone({
  rig: { span, heightCm, k },
  side,
  part,
  length,
  source,
}: {
  rig: Rig;
  side: Side;
  part: 'upper' | 'fore';
  length: number;
  source: ImageSourcePropType;
}) {
  const w = (length + BONE.pad * 2) * k;
  const h = BONE.h * k;
  const style = useAnimatedStyle(() => {
    const { rShoulder, rElbow, rHand } = armsOutPose(span.get(), heightCm);
    const [from, to] = part === 'upper' ? [rShoulder.x, rElbow.x] : [rElbow.x, rHand.x];
    return {
      transform: [
        { translateX: (side * (from + to) * k) / 2 - w / 2 },
        { translateY: -h / 2 },
        { rotate: side === 1 ? '0deg' : '180deg' },
        { scaleX: (to - from) / length },
      ],
    };
  });
  return (
    <Animated.Image
      source={source}
      alt=""
      fadeDuration={0}
      style={[styles.abs, styles.origin, { width: w, height: h }, style]}
    />
  );
}

function Hand({
  rig: { span, heightCm, k },
  side,
  source,
}: {
  rig: Rig;
  side: Side;
  source: ImageSourcePropType;
}) {
  const w = HAND.w * k;
  const h = HAND.h * k;
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: side * armsOutPose(span.get(), heightCm).rHand.x * k - w / 2 },
      { translateY: -h / 2 },
      { rotate: `${side * 90}deg` },
      { scaleX: side },
    ],
  }));
  return (
    <Animated.Image
      source={source}
      alt=""
      fadeDuration={0}
      style={[styles.abs, styles.origin, { width: w, height: h }, style]}
    />
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', top: 0 },
  origin: { left: 0 },
  middle: { position: 'absolute', left: '50%', width: 0, height: 0 },
});
