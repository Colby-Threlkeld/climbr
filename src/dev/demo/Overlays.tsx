import { useState, type ReactNode } from 'react';
import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut, ReduceMotion } from 'react-native-reanimated';

import { coverPoint } from '@/components/overlay/BetaDots';
import { GlassBackdrop } from '@/components/ui';
import { borderWidth, motion, overlay, radii, size } from '@/theme/tokens';

import { bones, WALL_ASPECT, wallPhoto, type Hold, type Pose } from './data';

type Box = { width: number; height: number };

// The sample wall, cover-fitted, with overlays on top. One accessible image: `label` says what
// the overlays show, so the dots and lines themselves stay hidden from screen readers.
export function WallPhoto({
  label,
  children,
  style,
}: {
  label: string;
  children?: ReactNode;
  style?: ViewStyle;
}) {
  return (
    <GlassBackdrop
      style={[styles.photo, style]}
      accessible
      focusable={false}
      role="img"
      aria-label={label}
    >
      <Image
        source={wallPhoto}
        style={[StyleSheet.absoluteFill, styles.fill]}
        resizeMode="cover"
        alt=""
      />
      {children}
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

// A stick figure from photo-space joints. `ghost` draws the suggested better pose in the accent
// color at the overlay's ghost opacity ("solid = you, ghost = better", technique-review.md).
export function Skeleton({ pose, ghost = false }: { pose: Pose; ghost?: boolean }) {
  const { box, onLayout } = useBox();
  const color = ghost ? overlay.ghost.color : overlay.skeleton.color;
  const alpha = ghost ? overlay.ghost.opacity : overlay.skeleton.opacity;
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
      <View style={[StyleSheet.absoluteFill, { opacity: alpha }]}>
        {box ? (
          <>
            {bones.map(([j1, j2]) => {
              const a = coverPoint(pose[j1].x, pose[j1].y, WALL_ASPECT, box);
              const b = coverPoint(pose[j2].x, pose[j2].y, WALL_ASPECT, box);
              const length = Math.hypot(b.x - a.x, b.y - a.y);
              return (
                <View
                  key={`${j1}-${j2}`}
                  style={[
                    styles.bone,
                    {
                      width: length,
                      left: (a.x + b.x) / 2 - length / 2,
                      top: (a.y + b.y) / 2 - size.sequenceLine / 2,
                      backgroundColor: color,
                      transform: [{ rotate: `${Math.atan2(b.y - a.y, b.x - a.x)}rad` }],
                    },
                  ]}
                />
              );
            })}
            {(Object.keys(pose) as (keyof Pose)[]).map((j) => {
              const p = coverPoint(pose[j].x, pose[j].y, WALL_ASPECT, box);
              const d = j === 'head' ? size.betaDot : size.jointDot;
              return (
                <View
                  key={j}
                  style={[
                    styles.joint,
                    {
                      left: p.x - d / 2,
                      top: p.y - d / 2,
                      width: d,
                      height: d,
                      backgroundColor: color,
                    },
                  ]}
                />
              );
            })}
          </>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  photo: { aspectRatio: 4 / 3, borderRadius: radii.hero, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
  hold: { position: 'absolute', borderRadius: radii.tag, boxShadow: overlay.lineHalo },
  bone: {
    position: 'absolute',
    height: size.sequenceLine,
    borderRadius: radii.full,
    boxShadow: overlay.lineHalo,
  },
  joint: {
    position: 'absolute',
    borderRadius: radii.full,
    borderWidth: borderWidth.hairline,
    borderColor: overlay.outline,
  },
});
