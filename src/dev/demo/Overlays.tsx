import { useEffect, useId, useState, type ReactNode } from 'react';
import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import Svg, { Defs, LinearGradient, Path as SvgPath, Stop } from 'react-native-svg';

import { coverPoint } from '@/components/overlay/BetaDots';
import { GlassBackdrop } from '@/components/ui';
import { borderWidth, motion, overlay, radii, size } from '@/theme/tokens';

import { WALL_ASPECT, wallPhoto, type Hold, type Joint, type Pose } from './data';
import { bodyParts, mixPose, PART_COUNT } from './bodyShape';
import { cropRect, type Crop } from './PhotoCrop';

type Box = { width: number; height: number };

// The sample wall, cover-fitted, with overlays on top. One accessible image: `label` says what
// the overlays show, so the dots and lines themselves stay hidden from screen readers.
export function WallPhoto({
  label,
  children,
  crop,
  badge,
  style,
}: {
  label: string;
  children?: ReactNode;
  crop?: Crop; // zooms in on part of the photo, and its overlays with it
  badge?: ReactNode; // stays the same size and in the same place, whatever the crop
  style?: ViewStyle;
}) {
  const { box, onLayout } = useBox();
  // The overlays cover whatever box they're in, so they line up with any crop.
  const picture = (
    <>
      <Image
        source={wallPhoto}
        style={[StyleSheet.absoluteFill, styles.fill]}
        resizeMode="cover"
        alt=""
      />
      {children}
    </>
  );
  return (
    <GlassBackdrop
      style={[styles.photo, style]}
      accessible
      focusable={false}
      role="img"
      aria-label={label}
      onLayout={onLayout}
    >
      {crop
        ? box && <View style={[styles.crop, cropRect(crop, box.width, box.height)]}>{picture}</View>
        : picture}
      {badge}
    </GlassBackdrop>
  );
}

function useBox() {
  const [box, setBox] = useState<Box | null>(null);
  return { box, onLayout: (e: { nativeEvent: { layout: Box } }) => setBox(e.nativeEvent.layout) };
}

// Detected holds as outlines (design-system overlay palette: white 2 pt, ink halo). Selected
// route holds get a bright fill. Boxes stand in for the polygons the real detector returns.
export function HoldOutlines({ holds, selected }: { holds: Hold[]; selected: Set<string> }) {
  const { box, onLayout } = useBox();
  return (
    <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill} onLayout={onLayout}>
      {box
        ? holds.map((h, i) => {
            const a = coverPoint(h.x, h.y, WALL_ASPECT, box);
            const b = coverPoint(h.x + h.w, h.y + h.h, WALL_ASPECT, box);
            const on = selected.has(h.id);
            return (
              <Animated.View
                key={h.id}
                // Holds appear first, piece by piece (route-reader.md "results appear piece by piece").
                entering={FadeIn.delay(i * 15)
                  .duration(motion.betaDotIn)
                  .reduceMotion(ReduceMotion.System)}
                style={[
                  styles.hold,
                  {
                    left: a.x,
                    top: a.y,
                    width: b.x - a.x,
                    height: b.y - a.y,
                    borderColor:
                      selected.size && !on
                        ? overlay.holdOutline.unselectedColor
                        : overlay.holdOutline.color,
                    borderWidth: on ? overlay.holdOutline.selectedWidth : overlay.holdOutline.width,
                    backgroundColor: on ? overlay.holdOutline.selectedFill : 'transparent',
                  },
                ]}
              />
            );
          })
        : null}
    </View>
  );
}

// The climber's body from photo-space joints (decision D30): one smooth silhouette with tapered
// limbs, a shaped torso and an oval head (bodyShape.ts), with a thin ink outline so it reads on
// any wall. `ghost` draws the suggested pose in the accent color at the ghost opacity ("solid =
// you, ghost = better", technique-review.md). With `from`, it starts in that pose and moves into
// its own, once. With Reduce Motion it's just there.
export function Skeleton({
  pose,
  from,
  ghost = false,
}: {
  pose: Pose;
  from?: Pose;
  ghost?: boolean;
}) {
  const { box, onLayout } = useBox();
  const reduced = useReducedMotion();
  const tone = ghost ? overlay.ghost : overlay.skeleton;
  // Unique per figure: SVG ids are page-wide on the web, and two figures can share a page.
  const gradientId = `body${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const still = !from || reduced;
  const moved = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    moved.set(
      withDelay(
        motion.screen, // once it has faded in
        withTiming(1, {
          duration: motion.avatarMove,
          easing: Easing.bezier(0.77, 0, 0.175, 1),
        }),
      ),
    );
  }, [still, moved]);

  const toPx = (p: Pose): Pose => {
    const out = {} as Pose;
    for (const k of Object.keys(p) as Joint[])
      out[k] = coverPoint(p[k].x, p[k].y, WALL_ASPECT, box!);
    return out;
  };
  const end = box ? toPx(pose) : null;
  const start = box ? toPx(from ?? pose) : null;
  const place = (joint: Joint): Path => ({ start: start![joint], end: end![joint] });
  // One gradient across the whole figure (per-part gradients restart and show seams).
  const ys = end ? Object.values(end).map((p) => p.y) : [0, 1];
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);

  return (
    // Fade on the outer layer, the overlay's own opacity on the inner one, so the entrance
    // animation never overwrites it.
    <Animated.View
      pointerEvents="none"
      aria-hidden
      style={StyleSheet.absoluteFill}
      onLayout={onLayout}
      entering={FadeIn.duration(motion.screen).reduceMotion(ReduceMotion.System)}
      exiting={FadeOut.duration(motion.screen).reduceMotion(ReduceMotion.System)}
    >
      {/* Group opacity: overlapping parts blend once, as one figure. */}
      <View style={[StyleSheet.absoluteFill, { opacity: tone.opacity }]}>
        {box && start && end ? (
          <>
            <Svg width={box.width} height={box.height} style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient
                  id={gradientId}
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  y1={top}
                  x2="0"
                  y2={bottom}
                >
                  <Stop offset="0" stopColor={tone.color} stopOpacity={1} />
                  <Stop offset="1" stopColor={tone.shade} stopOpacity={1} />
                </LinearGradient>
              </Defs>
              {/* Every outline first, then every fill: outlines only show around the outside. */}
              {PARTS.map((i) => (
                <BodyPart key={`o${i}`} i={i} start={start} end={end} moved={moved} outline />
              ))}
              {PARTS.map((i) => (
                <BodyPart
                  key={`f${i}`}
                  i={i}
                  start={start}
                  end={end}
                  moved={moved}
                  fill={`url(#${gradientId})`}
                />
              ))}
            </Svg>
            {MARKED.map((j) => (
              <JointDot
                key={j}
                path={place(j)}
                d={size.jointDot * 0.6}
                moved={moved}
                color={overlay.outline}
              />
            ))}
          </>
        ) : null}
      </View>
    </Animated.View>
  );
}

const PARTS = Array.from({ length: PART_COUNT }, (_, i) => i);
const AnimatedPath = Animated.createAnimatedComponent(SvgPath);

// One part of the figure, rebuilt each frame while the ghost moves.
function BodyPart({
  i,
  start,
  end,
  moved,
  outline = false,
  fill,
}: {
  i: number;
  start: Pose;
  end: Pose;
  moved: SharedValue<number>;
  outline?: boolean;
  fill?: string;
}) {
  const props = useAnimatedProps(() => ({ d: bodyParts(mixPose(start, end, moved.get()))[i] }));
  return outline ? (
    <AnimatedPath
      animatedProps={props}
      fill="none"
      stroke={overlay.outline}
      strokeWidth={OUTLINE * 2}
      strokeLinejoin="round"
    />
  ) : (
    <AnimatedPath animatedProps={props} fill={fill} />
  );
}

const OUTLINE = 1.25; // px of ink visible around the figure (half the stroke is under the fill)
// The joints the pose model reports, marked so it's clear where the tracking is.
const MARKED: Joint[] = [
  'lElbow',
  'rElbow',
  'lWrist',
  'rWrist',
  'lKnee',
  'rKnee',
  'lAnkle',
  'rAnkle',
];

// Where one joint starts and ends up, in px.
type Path = { start: { x: number; y: number }; end: { x: number; y: number } };

function along({ start, end }: Path, t: number) {
  'worklet';
  return { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
}

type PartProps = { moved: SharedValue<number>; color: string };

function JointDot({
  path,
  d,
  moved,
  color,
  bare = false,
}: PartProps & { path: Path; d: number; bare?: boolean }) {
  const style = useAnimatedStyle(() => {
    const p = along(path, moved.get());
    return { transform: [{ translateX: p.x - d / 2 }, { translateY: p.y - d / 2 }] };
  });
  return (
    <Animated.View
      style={[
        styles.joint,
        bare && styles.bare,
        { width: d, height: d, backgroundColor: color },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  photo: { aspectRatio: 4 / 3, borderRadius: radii.hero, overflow: 'hidden' },
  crop: { position: 'absolute' },
  fill: { width: '100%', height: '100%' },
  hold: { position: 'absolute', borderRadius: radii.tag, boxShadow: overlay.lineHalo },
  joint: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: radii.full,
    borderWidth: borderWidth.hairline,
    borderColor: overlay.outline,
  },
  bare: { borderWidth: 0 },
});
