import { memo, useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  ReduceMotion,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { Text } from '@/components/ui';
import { borderWidth, brand, motion, overlay, radii, spacing, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Climber } from './Climber';
import { footY, FOOT_X, holdX, holdY, HOLD_X, seeded, STEP } from './pose';

// Hold sizes (illustration, px). Route holds read as one problem; the jug is the finish.
const HOLD = { w: 28, h: 20 };
const JUG = { w: 48, h: 26 };
const FOOTHOLD = { w: 18, h: 10 };
const TNUT = 3; // bolt-hole dots every half STEP: the texture that says "climbing wall"
const TAG_H = 26;
const PARALLAX = 0.45; // background volumes move slower than the wall: depth for free

export type ClimbWallProps = {
  progress: SharedValue<number>; // moves climbed, continuous
  match: SharedValue<number>; // 0–1 top-out
  burst: SharedValue<number>; // 0–1 chalk puff at the top
  top: number; // index of the finish hold
  reached: number; // holds ≤ this are chalked (already held)
  tags: (string | null)[]; // answer shown beside hold k (index = k)
  height: number;
  label: string;
};

// The scene above the questions: your problem on a gym wall and a climber who makes one move
// per answer. The camera follows the climber (the wall layer translates by progress × STEP), so
// "how far through onboarding" is literally how high you are. Everything moving is a transform
// driven by shared values: React renders the wall once and the UI thread does the rest.
export function ClimbWall({
  progress,
  match,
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
  // Top hand sits a bit above the middle, so the next hold or two are in view.
  const anchor = Math.round(height * 0.42);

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

  // A white wall card with gray volumes, like every other card on the gray grouped page.
  const wallColor = colors.surface;
  const volumeColor = colors.surfaceAlt;

  return (
    <View
      onLayout={onLayout}
      accessible
      role="img"
      aria-label={label}
      style={[styles.wall, { height, backgroundColor: wallColor }]}
    >
      {width > 0 ? (
        <>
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
              <Climber progress={progress} match={match} top={top} anchor={anchor} />
            </View>
          </Animated.View>
        </>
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
const Volumes = memo(function Volumes({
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
const DecorHolds = memo(function DecorHolds({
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
        corners: [rand(), rand(), rand(), rand()],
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
            blob(h.w, h.h, h.corners),
            {
              left: h.x - h.w / 2,
              top: anchor - h.y - h.h / 2,
              backgroundColor: h.color,
              transform: [{ rotate: `${h.rot}deg` }],
            },
          ]}
        />
      ))}
    </View>
  );
});

// Irregular corner radii turn a rectangle into something that looks like a resin hold.
function blob(w: number, h: number, c: number[]) {
  const r = Math.min(w, h);
  return {
    width: w,
    height: h,
    borderTopLeftRadius: r * (0.35 + c[0] * 0.65),
    borderTopRightRadius: r * (0.35 + c[1] * 0.65),
    borderBottomRightRadius: r * (0.35 + c[2] * 0.65),
    borderBottomLeftRadius: r * (0.35 + c[3] * 0.65),
  };
}

const ROUTE_CORNERS = [
  [0.9, 0.5, 0.8, 0.4],
  [0.5, 0.9, 0.4, 0.8],
  [0.7, 0.7, 0.9, 0.3],
];

// Your problem: yellow (like the sample scan), hand holds zig-zagging up, a foothold pair under
// each. Holds you've already used get chalked; the next one gets an ink ring ("reach here").
function Route({ anchor, top, reached }: { anchor: number; top: number; reached: number }) {
  const { colors } = useTheme();
  const items = [];
  for (let k = -1; k <= top; k++) {
    const jug = k === top;
    const s = jug ? JUG : HOLD;
    const next = k === reached + 1;
    items.push(
      <View
        key={`h${k}`}
        style={[
          styles.abs,
          blob(s.w, s.h, ROUTE_CORNERS[(k + 3) % 3]),
          {
            left: (jug ? 0 : holdX(k)) - s.w / 2,
            top: anchor - holdY(k) - s.h / 2,
            backgroundColor: colors.warning,
            borderWidth: next ? borderWidth.thick : borderWidth.hairline,
            borderColor: next ? colors.textPrimary : colors.controlEdge,
          },
        ]}
      >
        {k <= reached ? (
          <Animated.View
            entering={FadeIn.duration(motion.screen).reduceMotion(ReduceMotion.System)}
            style={[StyleSheet.absoluteFill, styles.chalk]}
          />
        ) : null}
      </View>,
    );
    for (const side of [-1, 1]) {
      items.push(
        <View
          key={`f${k}${side}`}
          style={[
            styles.abs,
            blob(FOOTHOLD.w, FOOTHOLD.h, ROUTE_CORNERS[(k + 4) % 3]),
            {
              left: side * FOOT_X - FOOTHOLD.w / 2,
              top: anchor - footY(k) + FOOTHOLD.h / 2,
              backgroundColor: colors.warning,
            },
          ]}
        />,
      );
    }
  }
  return <>{items}</>;
}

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
  const { colors } = useTheme();
  const left = holdX(k) < 0;
  const gap = HOLD_X + HOLD.w / 2 + spacing.lg;
  return (
    <Animated.View
      // Appears as the hand catches the hold, not when the move starts.
      entering={FadeIn.delay(motion.avatarMove * 0.7)
        .duration(motion.betaDotIn)
        .reduceMotion(ReduceMotion.System)}
      exiting={FadeOut.duration(motion.betaDotIn).reduceMotion(ReduceMotion.System)}
      style={[
        styles.tag,
        left ? { right: gap } : { left: gap },
        {
          top: anchor - holdY(k) - TAG_H / 2,
          maxWidth: width / 2 - gap - spacing.sm,
          backgroundColor: colors.surface,
          borderColor: colors.controlEdge,
        },
      ]}
    >
      <Text variant="footnote" numberOfLines={1}>
        {text}
      </Text>
    </Animated.View>
  );
}

// Gyms mark the finish hold with a tag; so do we.
function TopTag({ anchor, top }: { anchor: number; top: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.tag,
        styles.topTag,
        // Beside the jug, not above it: after the mantle the climber's head is up there.
        { top: anchor - holdY(top) - TAG_H / 2, backgroundColor: colors.textPrimary },
      ]}
    >
      <Text variant="footnote" color="inverse" style={styles.topText}>
        TOP
      </Text>
    </View>
  );
}

const PUFFS = 7;

// Rare-tier delight: a puff of chalk when you top out. Opacity and transforms only.
function ChalkBurst({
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
      {Array.from({ length: PUFFS }, (_, i) => (
        <Puff
          key={i}
          angle={(i / PUFFS) * Math.PI * 2 + 0.4}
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
  burst,
  x,
  y,
  color,
}: {
  angle: number;
  burst: SharedValue<number>;
  x: number;
  y: number;
  color: string;
}) {
  const size = JUG.h;
  const style = useAnimatedStyle(() => {
    const t = burst.get();
    const r = spacing.xs + t * STEP * 0.6;
    return {
      opacity: t === 0 ? 0 : (1 - t) * 0.9,
      transform: [
        { translateX: x - size / 2 + Math.cos(angle) * r },
        { translateY: y - size / 2 + Math.sin(angle) * r },
        { scale: 0.5 + t },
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
  wall: { overflow: 'hidden', borderRadius: radii.hero },
  layer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  origin: { position: 'absolute', top: 0, width: 0, height: 0 },
  abs: { position: 'absolute' },
  tnut: { position: 'absolute', width: TNUT, height: TNUT, borderRadius: radii.full },
  volume: { position: 'absolute', width: '70%', height: STEP * 2.4, borderRadius: radii.card },
  volumeLeft: { left: '-30%' },
  volumeRight: { right: '-30%' },
  chalk: { backgroundColor: withAlpha(brand.white, 0.55), borderRadius: radii.full },
  tag: {
    position: 'absolute',
    height: TAG_H,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    borderRadius: radii.tag,
    borderWidth: borderWidth.hairline,
  },
  topTag: { left: JUG.w / 2 + spacing.xs, borderWidth: 0 },
  topText: { fontWeight: '700' },
  puff: { position: 'absolute', left: 0, top: 0, borderRadius: radii.full },
});
