import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import { Text } from '@/components/ui';
import { borderWidth, motion, overlay, radii, shadow, size, type } from '@/theme/tokens';

// Limbs are LH | RH | LF | RF everywhere (CLAUDE.md rule 14).
export type Limb = keyof typeof overlay.limb;

// One numbered move. x/y are normalized 0–1 against the ORIGINAL photo (rule 14), not the
// on-screen box, so the same data works for any crop or screen size.
export type BetaMove = { n: number; limb: Limb; x: number; y: number };

export type BetaDotsProps = {
  moves: readonly BetaMove[];
  // width / height of the photo underneath. The photo is drawn with resizeMode="cover", so we
  // need its aspect to repeat the same crop and keep every dot on its hold.
  imageAspect: number;
  // Paint every marker this one color instead of cyan/magenta by side. Only for decorative
  // use (e.g. the Welcome hero); real beta needs the colors to tell left from right.
  color?: string;
};

type Box = { width: number; height: number };

// Where a normalized image point lands inside a box the image "covers" (CSS background-size:
// cover / RN resizeMode="cover"): scale to fill, center, crop the overflow.
export function coverPoint(x: number, y: number, imageAspect: number, box: Box) {
  const boxAspect = box.width / box.height;
  const drawnW = boxAspect < imageAspect ? box.height * imageAspect : box.width;
  const drawnH = boxAspect < imageAspect ? box.height : box.width / imageAspect;
  return {
    x: (box.width - drawnW) / 2 + x * drawnW,
    y: (box.height - drawnH) / 2 + y * drawnH,
  };
}

const isHand = (limb: Limb) => limb === 'LH' || limb === 'RH';

// Fade only (no scale-from-zero pop): each marker lands in sequence order, so the order reads
// before the numbers do. The system Reduce Motion setting skips it entirely.
const appear = (order: number) =>
  FadeIn.delay(order * motion.betaStagger)
    .duration(motion.betaDotIn)
    .reduceMotion(ReduceMotion.System);

// Suggested-beta markers over a wall photo: hands are circles, feet are rounded squares
// (shape, not just color, so it's colorblind-safe), left = cyan, right = magenta. Each hand's
// path is joined by a white line with an ink halo. Drawn with plain Views, so it needs no
// SVG dependency and renders the same on web and native. Decorative: the parent describes it.
export function BetaDots({ moves, imageAspect, color }: BetaDotsProps) {
  const [box, setBox] = useState<Box | null>(null);
  const at = (m: BetaMove) => coverPoint(m.x, m.y, imageAspect, box!);

  // Consecutive moves of the same hand, in sequence order.
  const segments = box
    ? (['LH', 'RH'] as const).flatMap((limb) => {
        const path = moves.filter((m) => m.limb === limb).sort((a, b) => a.n - b.n);
        return path
          .slice(1)
          .map((m, i) => ({ key: `${limb}-${m.n}`, n: m.n, a: at(path[i]), b: at(m) }));
      })
    : [];

  return (
    <View
      pointerEvents="none"
      aria-hidden
      style={StyleSheet.absoluteFill}
      onLayout={(e) => setBox(e.nativeEvent.layout)}
    >
      {segments.map(({ key, n, a, b }) => {
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        return (
          // A line draws in with the move it leads to.
          <Animated.View
            key={key}
            entering={appear(n - 1)}
            style={[
              styles.line,
              {
                width: length,
                // Center the bar on the segment's midpoint, then rotate about that center.
                left: (a.x + b.x) / 2 - length / 2,
                top: (a.y + b.y) / 2 - size.sequenceLine / 2,
                transform: [{ rotate: `${angle}rad` }],
              },
            ]}
          />
        );
      })}
      {box
        ? moves.map((m) => {
            const p = at(m);
            return (
              <Animated.View
                key={m.n}
                entering={appear(m.n - 1)}
                style={[
                  styles.dot,
                  {
                    left: p.x - size.betaDot / 2,
                    top: p.y - size.betaDot / 2,
                    backgroundColor: color ?? overlay.limb[m.limb],
                    borderRadius: isHand(m.limb) ? radii.full : radii.tag,
                  },
                ]}
              >
                <Text variant="footnote" dense style={styles.number}>
                  {m.n}
                </Text>
              </Animated.View>
            );
          })
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    position: 'absolute',
    height: size.sequenceLine,
    borderRadius: radii.full,
    backgroundColor: overlay.sequenceLine.color,
    boxShadow: overlay.lineHalo,
  },
  dot: {
    position: 'absolute',
    width: size.betaDot,
    height: size.betaDot,
    borderWidth: borderWidth.thick,
    borderColor: overlay.outline,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadow.raised,
  },
  // Ink on cyan/magenta, the same in both color modes; tabular so "1" and "6" sit centered.
  number: {
    color: overlay.label,
    fontWeight: type.title2.fontWeight,
    fontVariant: ['tabular-nums'],
  },
});
