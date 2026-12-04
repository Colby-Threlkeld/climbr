import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
  type EasingFunction,
  type EasingFunctionFactory,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { SketchLayer } from '@/components/sketch/SketchLayer';
import { PressableScale, Text } from '@/components/ui';
import {
  borderWidth,
  overlay,
  radii,
  size,
  sketch,
  spacing,
  type,
  withAlpha,
} from '@/theme/tokens';
import { haptics } from '@/lib/haptics';
import { useTheme } from '@/theme/useTheme';

import { clamp } from './answers/drag';
import { Climber } from './Climber';
import { ChalkBurst, DecorHolds, HANG_MIDDLE, RouteHold, TopTag, Volumes } from './ClimbWall';
import { footY, gripX, holdX, holdY, lerp, STEP } from './pose';

// Welcome's opening scene: what the app does, in under five seconds. A scan sweeps the wall,
// numbered suggested beta appears hold by hold, then the camera moves in and follows the climber
// up it to the top. It plays once, because motion over 5 s needs a pause button (WCAG 2.2.2),
// and a tap replays it. With Reduce Motion it's a still of the last shot.
//
// Same wall space as pose.ts (y up from hold 0). Only transforms and opacity change, on the UI
// thread. React hears only which hold has been reached, to chalk it.
const TOP = 3;
const HOLDS = Array.from({ length: TOP + 2 }, (_, i) => i - 1); // -1 and 0 are the start
const MAT = footY(0) - 18; // top of the crash mat
const FLOOR = MAT - 30; // the wide shot's bottom edge...
const CEILING = holdY(TOP) + 56; // ...and top edge
const CLOSE_UP = 250; // how much wall each shot shows, top to bottom (px)
const LAST_SHOT = 330;
const BEYOND = STEP * 2; // extra wall past the wide shot, so the camera never finds its edge
const MIN_H = 210;
const CORNER = 22;
const SWEEP = 48; // the glow trailing the scan line
const CATCH = 0.1; // as in onboarding: a hold is caught 90% of the way there
const MARKER_X = 72;
const MARKER_TOP = 58;
const PATH_W = 100;
const PATH_H = holdY(TOP) - holdY(-1) + STEP;

// When each part starts and how long it lasts (ms). Ends at 4650.
const CUE = {
  scan: [250, 850],
  zoom: [950, 850],
  climb: [1050, 2700],
  match: [3750, 650],
  pullBack: [3750, 900],
  chalk: [4100, 550],
} as const;
const REWIND = 800; // replay: let go of the top, climb down, pull back

const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const STEADY = Easing.inOut(Easing.sin); // each reach already has its own ease (pose.ts)

export function ClimbHero() {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [{ width, height }, setBox] = useState({ width: 0, height: 0 });
  const [reached, setReached] = useState(reduced ? TOP : 0);

  const end = reduced ? 1 : 0;
  const scan = useSharedValue(end);
  const zoom = useSharedValue(end);
  const progress = useSharedValue(reduced ? TOP : 0);
  const match = useSharedValue(end);
  const pullBack = useSharedValue(end);
  const burst = useSharedValue(0);
  const breath = useSharedValue(0); // always still here: Climber needs one
  // The top-out is felt (D35): the biggest buzz in the app, as both hands land on the finish
  // and the chalk puffs. A timer on the same clock as the animation, cancelled with it.
  const summit = useRef<ReturnType<typeof setTimeout> | null>(null);

  const play = useCallback(
    (replay: boolean) => {
      const lead = replay ? REWIND : 0;
      const letGo = lead * 0.3;
      const run = (
        value: SharedValue<number>,
        [start, duration]: readonly [number, number],
        to: number,
        easing: EasingFunction | EasingFunctionFactory,
        // The pose only works with both hands matched at the top, so that has to undo first.
        first = false,
      ) => {
        const go = withDelay(
          start + (first ? lead - letGo : 0),
          withTiming(to, { duration, easing }),
        );
        if (!replay) {
          value.set(go);
          return;
        }
        const back = withTiming(0, {
          duration: first ? letGo : lead - letGo,
          easing: EASE_IN_OUT,
        });
        value.set(withSequence(first ? back : withDelay(letGo, back), go));
      };
      run(match, CUE.match, 1, EASE_IN_OUT, true);
      run(scan, CUE.scan, 1, EASE_IN_OUT);
      run(zoom, CUE.zoom, 1, EASE_IN_OUT);
      run(progress, CUE.climb, TOP, STEADY);
      run(pullBack, CUE.pullBack, 1, EASE_IN_OUT);
      if (summit.current) clearTimeout(summit.current);
      summit.current = setTimeout(haptics.summit, lead + CUE.chalk[0]);
      burst.set(0);
      burst.set(
        withDelay(lead + CUE.chalk[0], withTiming(1, { duration: CUE.chalk[1], easing: EASE_OUT })),
      );
    },
    [burst, match, scan, zoom, progress, pullBack],
  );

  useEffect(() => {
    if (reduced) return;
    play(false);
    return () => {
      if (summit.current) clearTimeout(summit.current);
      [scan, zoom, progress, match, pullBack, burst].forEach((v) => cancelAnimation(v));
    };
  }, [reduced, play, scan, zoom, progress, match, pullBack, burst]);

  useAnimatedReaction(
    () => Math.floor(progress.get() + CATCH),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setReached, now);
    },
  );

  // The camera: a scale, and the height on the wall at the middle of the shot.
  // 1 until the scene has been measured, so nothing divides by zero.
  const wide = height ? height / (CEILING - FLOOR) : 1;
  const near = height / CLOSE_UP;
  const last = height / LAST_SHOT;
  const camera = useAnimatedStyle(() => {
    const z = zoom.get();
    const b = pullBack.get();
    const follow = progress.get() * STEP - HANG_MIDDLE + spacing.xl;
    const finish = holdY(TOP) + 60 - LAST_SHOT / 2;
    return {
      transform: [
        { translateY: height / 2 },
        { scale: lerp(lerp(wide, near, z), last, b) },
        { translateY: lerp(lerp((CEILING + FLOOR) / 2, follow, z), finish, b) },
      ],
    };
  });
  const sweep = useAnimatedStyle(() => ({
    opacity: Math.min(1, 6 * scan.get() * (1 - scan.get())),
    transform: [{ translateY: height * (1 - scan.get()) }],
  }));
  const viewfinder = useAnimatedStyle(() => ({ opacity: 1 - zoom.get() }));
  const path = useAnimatedStyle(() => ({ opacity: clamp(scan.get() * 3 - 2, 0, 1) }));

  const world = width / wide; // wide enough for the widest shot
  const worldTop = -(CEILING + BEYOND);
  const worldHeight = CEILING - FLOOR + BEYOND * 2;
  const label =
    'A climber follows numbered suggested beta to the top of an indoor bouldering wall.';

  const scene = (
    <>
      <View
        onLayout={(e) => {
          const { width: w, height: h } = e.nativeEvent.layout;
          setBox((b) => (b.width === w && b.height === h ? b : { width: w, height: h }));
        }}
        style={[styles.scene, { backgroundColor: colors.surface }]}
      >
        {width > 0 ? (
          <Animated.View style={[styles.camera, camera]}>
            <View style={[styles.abs, { left: -world / 2, top: 0, width: world }]}>
              <View style={[styles.abs, { top: worldTop }]}>
                <BoltHoles width={world} height={worldHeight} color={colors.controlEdge} />
              </View>
              <View style={[styles.abs, { top: 0, width: world }]}>
                <Volumes anchor={0} top={TOP} color={colors.surfaceAlt} />
              </View>
              <DecorHolds anchor={0} top={TOP} width={world} />
            </View>
            <Animated.View style={[styles.abs, styles.path, path]}>
              <BetaPath color={colors.tint} />
            </Animated.View>
            {HOLDS.map((k) => (
              <RouteHold
                key={k}
                k={k}
                jug={k === TOP}
                next={k === reached + 1}
                chalked={k <= reached}
                anchor={0}
              />
            ))}
            <View
              style={[
                styles.abs,
                styles.mat,
                {
                  left: -world / 2,
                  width: world,
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.textPrimary,
                },
              ]}
            />
            <TopTag anchor={0} top={TOP} />
            {HOLDS.map((k) => (
              <Marker key={k} k={k} scan={scan} />
            ))}
            <ChalkBurst burst={burst} anchor={0} top={TOP} />
            <Climber progress={progress} match={match} breath={breath} top={TOP} anchor={0} />
          </Animated.View>
        ) : null}
        <Animated.View style={[StyleSheet.absoluteFill, viewfinder]}>
          {CORNERS.map((corner, i) => (
            <View key={i} style={[styles.corner, corner, { borderColor: colors.textPrimary }]} />
          ))}
        </Animated.View>
        <Animated.View style={[styles.sweep, sweep]}>
          <View style={[styles.sweepLine, { backgroundColor: colors.tint }]} />
          <View
            style={[
              styles.glow,
              {
                backgroundImage: `linear-gradient(180deg, ${withAlpha(colors.tint, 0.28)} 0%, ${withAlpha(colors.tint, 0)} 100%)`,
              },
            ]}
          />
        </Animated.View>
      </View>
      <SketchLayer tone="outline" radius={radii.hero} />
    </>
  );

  if (reduced) {
    return (
      <View accessible role="img" aria-label={label} style={styles.hero}>
        {scene}
      </View>
    );
  }
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${label} Play again.`}
      onPress={() => play(true)}
      hoverWash={false}
      pressScale={0.99}
      style={styles.hero}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {scene}
      </View>
    </PressableScale>
  );
}

// The app's own beta marker (see BetaDots), beside its hold so a hand never hides the number.
// Each one appears as the scan line passes it.
function Marker({ k, scan }: { k: number; scan: SharedValue<number> }) {
  const x = k === TOP ? -MARKER_TOP : Math.sign(holdX(k)) * MARKER_X;
  const y = holdY(k);
  const style = useAnimatedStyle(() => ({
    opacity: clamp((lerp(FLOOR, CEILING, scan.get()) - y) / 40, 0, 1),
  }));
  return (
    <Animated.View
      style={[styles.marker, { left: x - size.betaDot / 2, top: -y - size.betaDot / 2 }, style]}
    >
      <Text variant="footnote" allowFontScaling={false} style={styles.number}>
        {k + 2}
      </Text>
    </Animated.View>
  );
}

// The order of the holds, drawn behind them.
function BetaPath({ color }: { color: string }) {
  const d = HOLDS.map(
    (k, i) => `${i ? 'L' : 'M'}${gripX(k, TOP) + PATH_W / 2} ${holdY(TOP) - holdY(k) + STEP / 2}`,
  ).join(' ');
  return (
    <Svg width={PATH_W} height={PATH_H}>
      <Path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={sketch.underline.line}
        strokeDasharray="7 7"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// The wall's bolt holes as one path of dots, instead of hundreds of views.
function BoltHoles({ width, height, color }: { width: number; height: number; color: string }) {
  let d = '';
  for (let y = STEP / 4; y < height; y += STEP / 2) {
    for (let x = STEP / 4; x < width; x += STEP / 2) d += `M${Math.round(x)} ${y}h0`;
  }
  return (
    <Svg width={width} height={height}>
      <Path d={d} stroke={color} strokeWidth={sketch.line.next} strokeLinecap="round" />
    </Svg>
  );
}

const edge = borderWidth.thick;
const styles = StyleSheet.create({
  // Takes whatever room the screen has left.
  hero: { flexGrow: 1, minHeight: MIN_H, borderRadius: radii.hero },
  // Clipped a hair inside the uneven ink edge, like the onboarding wall.
  scene: {
    position: 'absolute',
    top: edge,
    right: edge,
    bottom: edge,
    left: edge,
    overflow: 'hidden',
    borderRadius: radii.hero,
  },
  // Zero-size, so the camera scales around the middle of the shot.
  camera: { position: 'absolute', left: '50%', top: 0, width: 0, height: 0 },
  abs: { position: 'absolute' },
  path: { left: -PATH_W / 2, top: -holdY(TOP) - STEP / 2 },
  mat: { top: -MAT, height: BEYOND, borderTopWidth: edge },
  marker: {
    position: 'absolute',
    width: size.betaDot,
    height: size.betaDot,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: borderWidth.thick,
    borderRadius: radii.full,
    borderColor: overlay.outline,
    backgroundColor: overlay.limb.LH,
  },
  number: {
    color: overlay.label,
    fontWeight: type.title2.fontWeight,
    fontVariant: ['tabular-nums'],
  },
  corner: { position: 'absolute', width: CORNER, height: CORNER },
  sweep: { position: 'absolute', left: 0, right: 0, top: 0 },
  sweepLine: { height: edge },
  glow: { height: SWEEP },
});

const inset = spacing.md;
const CORNERS = [
  { top: inset, left: inset, borderTopWidth: edge, borderLeftWidth: edge },
  { top: inset, right: inset, borderTopWidth: edge, borderRightWidth: edge },
  { bottom: inset, left: inset, borderBottomWidth: edge, borderLeftWidth: edge },
  { bottom: inset, right: inset, borderBottomWidth: edge, borderRightWidth: edge },
];
