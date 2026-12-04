import { memo, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { motion, sketch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { sketchBlob } from './geometry';

const UNDERLINE_LENGTH = 40; // px: a short accent rule, like a section marker

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

// The pen stroke under a screen title. `draw` draws it once, left to right, and is only for
// screens you see rarely (onboarding, welcome); tabs get it already drawn. The reveal slides a
// clipping box one way and the line the other, so only transforms animate, never the path.
export function SketchUnderline({ draw = false }: { draw?: boolean; seed?: number }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const { width, height, line } = sketch.underline;
  const hidden = useSharedValue(draw && !reduced ? width : 0);
  useEffect(() => {
    hidden.set(
      withDelay(motion.betaDotIn, withTiming(0, { duration: motion.sketchDraw, easing: EASE_OUT })),
    );
  }, [hidden]);
  const boxStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -hidden.get() }] }));
  const penStyle = useAnimatedStyle(() => ({ transform: [{ translateX: hidden.get() }] }));
  return (
    <Animated.View aria-hidden style={[styles.clip, { width, height }, boxStyle]}>
      <Animated.View style={penStyle}>
        <Svg width={width} height={height}>
          {/* A clean, short rule (Dec 2026): the wobbly pen stroke went with the old title face.
              `seed` is still accepted so callers don't change. */}
          <Path
            d={`M${line} ${height / 2} L${Math.min(width, UNDERLINE_LENGTH)} ${height / 2}`}
            fill="none"
            stroke={colors.tint}
            strokeWidth={line}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

// A climbing hold. It never changes once drawn, so it's memoized: the wall has dozens.
export const SketchBlob = memo(function SketchBlob({
  width,
  height,
  fill,
  stroke,
  line,
  seed,
}: {
  width: number;
  height: number;
  fill: string;
  stroke: string;
  line: number;
  seed: number;
}) {
  return (
    <Svg width={width} height={height}>
      <Path
        d={sketchBlob(width, height, seed, line)}
        fill={fill}
        stroke={stroke}
        strokeWidth={line}
        strokeLinejoin="round"
      />
    </Svg>
  );
});

const styles = StyleSheet.create({ clip: { overflow: 'hidden' } });
