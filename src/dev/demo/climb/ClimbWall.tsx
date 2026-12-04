import { memo, useMemo, useState, type RefObject } from 'react';
import { StyleSheet, View, type HostInstance, type LayoutChangeEvent } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  ReduceMotion,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { seeded } from '@/components/sketch/geometry';
import { SketchBlob } from '@/components/sketch/SketchMarks';
import { SketchLayer } from '@/components/sketch/SketchLayer';
import { Text } from '@/components/ui';
import { borderWidth, motion, overlay, radii, sketch, spacing, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Climber } from './Climber';
import { footY, FOOT_X, HIP_BELOW, holdX, holdY, HOLD_X, LEG, STEP } from './pose';

// Hold sizes (illustration, px). Route holds read as one problem; the jug is the finish.
const HOLD = { w: 28, h: 20 };
const JUG = { w: 48, h: 26 };
const FOOTHOLD = { w: 18, h: 10 };
const TNUT = 3; // bolt-hole dots every half STEP: the texture that says "climbing wall"
const TAG_H = 26;
const PARALLAX = 0.45; // background volumes move slower than the wall: depth for free

// Where hold 0 sits, down from the wall's top: the top hand is a bit above the middle, so the
// next hold or two are in view. The finale uses it to put its climber in the same spot.
export function wallAnchor(height: number): number {
  return Math.round(height * 0.42);
}

// The middle of a hanging climber, measured down from the top hand.
export const HANG_MIDDLE = (HIP_BELOW + LEG) / 2;

export type ClimbWallProps = {
  ref?: RefObject<HostInstance | null>;
  progress: SharedValue<number>; // moves climbed, continuous
  match: SharedValue<number>; // 0–1 top-out
  breath: SharedValue<number>; // 0–1, idle breathing
  burst: SharedValue<number>; // 0–1 chalk puff at the top
  top: number; // index of the finish hold
  reached: number; // holds ≤ this are chalked (already held)
  tags: (string | null)[]; // answer shown beside hold k (index = k)
  height: number;
  label: string;
};

// The climb before the report: your problem on a gym wall, and a climber who makes one move
// for each answer pinned to it. The camera follows the climber: the wall moves down by
// progress × STEP. Everything moving is a transform driven by shared values, so React only
// renders when a hand catches a hold.
export function ClimbWall({
  ref,
  progress,
  match,
  breath,
  burst,
  top,
  reached,
  tags,
  height,
  label,
}: ClimbWallProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const anchor = wallAnchor(height);

  const wallStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: progress.get() * STEP }],
  }));
  const volumeStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: progress.get() * STEP * PARALLAX }],
  }));
  // The bolt grid repeats every half STEP, so it can loop instead of being drawn for the
  // whole climb: ~120 dots, not 1,000.
  const tnutStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (progress.get() * STEP) % STEP }],
  }));

  // A solid wall with gray volumes; only its edge and what is on it are drawn in pen.
  const wallColor = colors.surface;
  const volumeColor = colors.surfaceAlt;

  return (
    <View
      ref={ref}
      onLayout={onLayout}
      accessible
      role="img"
      aria-label={label}
      style={[styles.wall, { height }]}
    >
      <View style={StyleSheet.absoluteFill}>
        {width > 0 ? (
          <View style={[styles.scene, { backgroundColor: wallColor }]}>
            <Animated.View style={[styles.layer, tnutStyle]} pointerEvents="none">
              <TNuts width={width} height={height} color={colors.controlEdge} />
            </Animated.View>
            <Animated.View style={[styles.layer, volumeStyle]} pointerEvents="none">
              <Volumes anchor={anchor} top={top} color={volumeColor} />
            </Animated.View>
            <Animated.View style={[styles.layer, wallStyle]} pointerEvents="none">
              <DecorHolds anchor={anchor} top={top} width={width} />
              {/* Zero-size origin on the route's centre line; children place from it. */}
              <View style={[styles.origin, { left: width / 2 }]}>
                <Route anchor={anchor} top={top} reached={reached} />
                {tags.map((tag, k) =>
                  tag ? (
                    <Tag key={`${k}-${tag}`} k={k} text={tag} anchor={anchor} width={width} />
                  ) : null,
                )}
                <TopTag anchor={anchor} top={top} />
                <ChalkBurst burst={burst} anchor={anchor} top={top} />
              </View>
            </Animated.View>
          </View>
        ) : null}
        {/* The wall's own edge, drawn last so the scene scrolls underneath it. */}
        <SketchLayer tone="outline" radius={radii.hero} />
      </View>
      {/* Outside the clipped scene, so the edge never cuts off a hand. */}
      {width > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.origin,
            { left: borderWidth.thick + width / 2, top: borderWidth.thick },
            wallStyle,
          ]}
        >
          <Climber progress={progress} match={match} breath={breath} top={top} anchor={anchor} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const TNuts = memo(function TNuts({
  width,
  height,
  color,
}: {
  width: number;
  height: number;
  color: string;
}) {
  const gap = STEP / 2;
  const dots = [];
  // One extra STEP above the top edge so the loop never shows a gap.
  for (let y = -STEP; y < height; y += gap) {
    for (let x = gap / 2; x < width; x += gap) {
      dots.push(
        <View
          key={`${x}:${y}`}
          style={[styles.tnut, { left: x, top: y, backgroundColor: color }]}
        />,
      );
    }
  }
  return <>{dots}</>;
});

// Big angled panels behind the route, like the volumes and arêtes of a real gym wall.
export const Volumes = memo(function Volumes({
  anchor,
  top,
  color,
}: {
  anchor: number;
  top: number;
  color: string;
}) {
  const panels = [];
  for (let k = -1, n = 0; k <= top * PARALLAX + 3; k += 3, n++) {
    panels.push(
      <View
        key={k}
        style={[
          styles.volume,
          {
            top: anchor - k * STEP,
            backgroundColor: color,
            transform: [{ rotate: n % 2 ? '14deg' : '-11deg' }],
          },
          n % 2 ? styles.volumeLeft : styles.volumeRight,
        ]}
      />,
    );
  }
  return <>{panels}</>;
});

// Other problems on the wall, muted so yours stands out. Kept out of the route's column.
export const DecorHolds = memo(function DecorHolds({
  anchor,
  top,
  width,
}: {
  anchor: number;
  top: number;
  width: number;
}) {
  const { colors } = useTheme();
  const holds = useMemo(() => {
    const rand = seeded(7);
    const palette = [colors.success, colors.danger, colors.textPrimary, overlay.limb.LH];
    const out = [];
    const clear = HOLD_X + JUG.w + spacing.xl; // keep this far from the centre line
    for (let y = -3 * STEP; y < (top + 3) * STEP; y += STEP / 3) {
      const leftSide = rand() < 0.5;
      const room = width / 2 - clear;
      if (room <= 0) continue;
      const x = (leftSide ? -1 : 1) * (clear + rand() * room);
      const w = 10 + rand() * 18;
      out.push({
        x,
        y: y + rand() * (STEP / 3),
        w,
        h: w * (0.6 + rand() * 0.5),
        color: withAlpha(palette[Math.floor(rand() * palette.length)], 0.45),
        rot: Math.round(rand() * 80 - 40),
      });
    }
    return out;
  }, [colors, top, width]);

  return (
    <View style={[styles.origin, { left: width / 2 }]}>
      {holds.map((h, i) => (
        <View
          key={i}
          style={[
            styles.abs,
            {
              left: h.x - h.w / 2,
              top: anchor - h.y - h.h / 2,
              transform: [{ rotate: `${h.rot}deg` }],
            },
          ]}
        >
          <SketchBlob
            width={h.w}
            height={h.h}
            fill={h.color}
            stroke={colors.controlEdge}
            line={sketch.line.card}
            seed={i}
          />
        </View>
      ))}
    </View>
  );
});

// Your problem: yellow (like the sample scan), hand holds zig-zagging up, a foothold pair under
// each. Holds you've already used get chalked; the next one gets a thick ink line ("reach
// here"). Each hold is memoized: answering a question changes two of them, and redrawing all of
// them makes the climb stutter on web, where React and the animation share one thread.
function Route({ anchor, top, reached }: { anchor: number; top: number; reached: number }) {
  const items = [];
  for (let k = -1; k <= top; k++) {
    items.push(
      <RouteHold
        key={k}
        k={k}
        jug={k === top}
        next={k === reached + 1}
        chalked={k <= reached}
        anchor={anchor}
      />,
    );
  }
  return <>{items}</>;
}

export const RouteHold = memo(function RouteHold({
  k,
  jug,
  next,
  chalked,
  anchor,
}: {
  k: number;
  jug: boolean;
  next: boolean;
  chalked: boolean;
  anchor: number;
}) {
  const { colors } = useTheme();
  const s = jug ? JUG : HOLD;
  return (
    <>
      <View
        style={[
          styles.abs,
          { left: (jug ? 0 : holdX(k)) - s.w / 2, top: anchor - holdY(k) - s.h / 2 },
        ]}
      >
        <SketchBlob
          width={s.w}
          height={s.h}
          fill={colors.warning}
          stroke={colors.textPrimary}
          line={next ? sketch.line.next : sketch.line.card}
          seed={k + 40}
        />
        {chalked ? (
          // Chalked: the same hold under a pale wash.
          <Animated.View
            entering={FadeIn.duration(motion.screen).reduceMotion(ReduceMotion.System)}
            style={StyleSheet.absoluteFill}
          >
            <SketchBlob
              width={s.w}
              height={s.h}
              fill={withAlpha(overlay.limb.LH, sketch.chalkWash)}
              stroke={colors.textPrimary}
              line={sketch.line.card}
              seed={k + 40}
            />
          </Animated.View>
        ) : null}
      </View>
      {[-1, 1].map((side) => (
        <View
          key={side}
          style={[
            styles.abs,
            {
              left: side * FOOT_X - FOOTHOLD.w / 2,
              top: anchor - footY(k) + FOOTHOLD.h / 2,
            },
          ]}
        >
          <SketchBlob
            width={FOOTHOLD.w}
            height={FOOTHOLD.h}
            fill={colors.warning}
            stroke={colors.textPrimary}
            line={sketch.line.card}
            seed={k * 2 + side + 80}
          />
        </View>
      ))}
    </>
  );
});

const NARROW_WALL = 320; // px: a 320 px phone's wall is under this, and a 375 px phone's isn't

// Your answers, pinned beside the holds you grabbed: the wall becomes a record of the climb.
function Tag({
  k,
  text,
  anchor,
  width,
}: {
  k: number;
  text: string;
  anchor: number;
  width: number;
}) {
  const left = holdX(k) < 0;
  // On the smallest phones, sit closer to the hold so the words still fit.
  const narrow = width < NARROW_WALL;
  const gap = HOLD_X + HOLD.w / 2 + (narrow ? spacing.xxs : spacing.lg);
  const edge = narrow ? spacing.xxs : spacing.sm;
  return (
    <Animated.View
      // Added as the hand catches the hold (see `reached`), so there's no delay here.
      entering={FadeIn.duration(motion.betaDotIn).reduceMotion(ReduceMotion.System)}
      exiting={FadeOut.duration(motion.betaDotIn).reduceMotion(ReduceMotion.System)}
      style={[
        styles.tag,
        left ? { right: gap } : { left: gap },
        {
          top: anchor - holdY(k) - TAG_H / 2,
          maxWidth: width / 2 - gap - edge,
        },
      ]}
    >
      <SketchLayer radius={radii.tag} seed={k + text.length} />
      <Text variant="footnote" numberOfLines={1}>
        {text}
      </Text>
    </Animated.View>
  );
}

// Gyms mark the finish hold with a tag; so do we.
export function TopTag({ anchor, top }: { anchor: number; top: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.tag,
        styles.topTag,
        // Beside the jug, clear of the hands matched on it.
        { top: anchor - holdY(top) - TAG_H / 2, backgroundColor: colors.textPrimary },
      ]}
    >
      <Text variant="footnote" color="inverse" style={styles.topText}>
        TOP
      </Text>
    </View>
  );
}

// Uneven on purpose: equal dots in a ring look like a loading spinner.
const PUFFS = [
  { angle: 0.3, reach: 1, scale: 0.8 },
  { angle: 1.5, reach: 0.5, scale: 1.2 },
  { angle: 2.5, reach: 0.95, scale: 0.6 },
  { angle: 3.3, reach: 0.65, scale: 1.15 },
  { angle: 4.1, reach: 1.15, scale: 0.7 },
  { angle: 4.8, reach: 0.6, scale: 1.35 },
  { angle: 5.7, reach: 0.85, scale: 0.95 },
];

// Rare-tier delight: a puff of chalk when you top out, and when you let go (Finale.tsx). Opacity and transforms only.
export function ChalkBurst({
  burst,
  anchor,
  top,
}: {
  burst: SharedValue<number>;
  anchor: number;
  top: number;
}) {
  const { colors } = useTheme();
  return (
    <>
      {PUFFS.map((shape) => (
        <Puff
          key={shape.angle}
          {...shape}
          burst={burst}
          x={0}
          y={anchor - holdY(top)}
          color={withAlpha(colors.textSecondary, 0.5)}
        />
      ))}
    </>
  );
}

function Puff({
  angle,
  reach,
  scale,
  burst,
  x,
  y,
  color,
}: {
  angle: number;
  reach: number;
  scale: number;
  burst: SharedValue<number>;
  x: number;
  y: number;
  color: string;
}) {
  const size = JUG.h;
  const style = useAnimatedStyle(() => {
    const t = burst.get();
    const r = (spacing.xs + t * STEP * 0.6) * reach;
    return {
      // Fades in as it spreads, so it never starts as a ring of hard dots.
      opacity: Math.min(1, t * 2.5) * (1 - t) * 0.9,
      transform: [
        { translateX: x - size / 2 + Math.cos(angle) * r },
        { translateY: y - size / 2 + Math.sin(angle) * r },
        { scale: (0.5 + t) * scale },
      ],
    };
  });
  return (
    <Animated.View
      style={[styles.puff, { width: size, height: size, backgroundColor: color }, style]}
    />
  );
}

const styles = StyleSheet.create({
  wall: { borderRadius: radii.hero },
  // Clipped a hair inside the uneven ink edge, so nothing pokes out past the line.
  scene: {
    position: 'absolute',
    top: borderWidth.thick,
    right: borderWidth.thick,
    bottom: borderWidth.thick,
    left: borderWidth.thick,
    overflow: 'hidden',
    borderRadius: radii.hero,
  },
  layer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  origin: { position: 'absolute', top: 0, width: 0, height: 0 },
  abs: { position: 'absolute' },
  tnut: { position: 'absolute', width: TNUT, height: TNUT, borderRadius: radii.full },
  volume: { position: 'absolute', width: '70%', height: STEP * 2.4, borderRadius: radii.card },
  volumeLeft: { left: '-30%' },
  volumeRight: { right: '-30%' },
  tag: {
    position: 'absolute',
    height: TAG_H,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    borderRadius: radii.tag,
  },
  topTag: { left: JUG.w / 2 + spacing.lg },
  topText: { fontWeight: '700' },
  puff: { position: 'absolute', left: 0, top: 0, borderRadius: radii.full },
});
