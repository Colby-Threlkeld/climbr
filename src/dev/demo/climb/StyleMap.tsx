import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { Text } from '@/components/ui';
import { borderWidth, motion, sketch, spacing, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { styleLevels, type Level } from './analysis';

// Illustration sizes (px).
const LABEL = { w: 72, h: 40, gap: spacing.sm };
const MAX_R = 150;
const DOT = { 1: 7, 2: 4, 3: 8 } as const;
// How far out each level is drawn. There are only three levels, because that's all they told us.
const REACH: Record<Level, number> = { 1: 0.32, 2: 0.64, 3: 1 };
const WORD: Record<Level, string | null> = { 1: 'Work on', 2: null, 3: 'Strong' };
const SAY: Record<Level, string> = { 1: 'to work on', 2: 'in between', 3: 'strong' };

// The climber's styles as one shape. It only shows what they picked, and every strong or weak
// style is also named in words, so nothing depends on reading the chart.
export function StyleMap({
  strengths,
  weaknesses,
  show,
  still = false,
}: {
  strengths: string[];
  weaknesses: string[];
  show: boolean; // starts the drawing once the report is on screen
  still?: boolean; // already drawn (Profile, which people come back to)
}) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const grow = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (!show || still) return;
    const ease = { duration: motion.reportDraw, easing: Easing.bezier(0.23, 1, 0.32, 1) };
    grow.set(reduced ? 1 : withDelay(motion.sheet, withTiming(1, ease)));
  }, [show, still, reduced, grow]);
  const shape = useAnimatedStyle(() => ({
    opacity: Math.min(1, grow.get() * 2),
    transform: [{ scale: 0.4 + grow.get() * 0.6 }],
  }));

  const levels = styleLevels({ strengths, weaknesses });
  const radius = Math.min(width / 2 - LABEL.w, MAX_R);
  const size = Math.max(radius, 0) * 2 + DOT[3] * 2 + borderWidth.thick * 2;
  const mid = size / 2;
  const height = (radius + LABEL.h + LABEL.gap) * 2;
  const at = (i: number, r: number) => {
    const a = (i / levels.length) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, cos: Math.cos(a) };
  };
  const ring = (reach: (i: number) => number) =>
    levels
      .map((_, i) => {
        const p = at(i, radius * reach(i));
        return `${i ? 'L' : 'M'}${(mid + p.x).toFixed(1)} ${(mid + p.y).toFixed(1)}`;
      })
      .join(' ') + ' Z';
  const chart = [styles.abs, { left: width / 2 - mid, top: height / 2 - mid }];

  return (
    <View
      accessible
      role="img"
      aria-label={`Your styles. ${levels.map((l) => `${l.style}: ${SAY[l.level]}`).join('. ')}.`}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height: radius > 0 ? height : spacing.xxl }}
    >
      {radius > 0 ? (
        <>
          <View style={chart}>
            <Svg width={size} height={size}>
              {([1, 2, 3] as const).map((level) => (
                <Path
                  key={level}
                  d={ring(() => REACH[level])}
                  fill="none"
                  stroke={colors.controlEdge}
                  strokeWidth={borderWidth.hairline}
                />
              ))}
              {levels.map(({ style }, i) => {
                const p = at(i, radius);
                return (
                  <Line
                    key={style}
                    x1={mid}
                    y1={mid}
                    x2={mid + p.x}
                    y2={mid + p.y}
                    stroke={colors.hairline}
                    strokeWidth={borderWidth.hairline}
                  />
                );
              })}
            </Svg>
          </View>
          <Animated.View style={[chart, shape]}>
            <Svg width={size} height={size}>
              <Path
                d={ring((i) => REACH[levels[i].level])}
                fill={withAlpha(colors.tint, 0.2)}
                stroke={colors.tint}
                strokeWidth={sketch.line.next}
                strokeLinejoin="round"
              />
              {levels.map(({ style, level }, i) => {
                const p = at(i, radius * REACH[level]);
                return (
                  <Circle
                    key={style}
                    cx={mid + p.x}
                    cy={mid + p.y}
                    r={DOT[level]}
                    // Filled = strong, hollow = work on.
                    fill={level === 1 ? colors.bg : colors.tint}
                    stroke={level === 1 ? colors.textPrimary : colors.bg}
                    strokeWidth={borderWidth.thick}
                  />
                );
              })}
            </Svg>
          </Animated.View>
          {levels.map(({ style, level }, i) => {
            const p = at(i, radius + LABEL.gap);
            const side = p.cos > 0.5 ? 'left' : p.cos < -0.5 ? 'right' : 'center';
            const x = side === 'left' ? 0 : side === 'right' ? LABEL.w : LABEL.w / 2;
            const y = side !== 'center' ? LABEL.h / 2 : p.y < 0 ? LABEL.h : 0;
            return (
              <View
                key={style}
                style={[
                  styles.label,
                  { left: width / 2 + p.x - x, top: height / 2 + p.y - y },
                  side !== 'center' ? styles.beside : p.y < 0 ? styles.above : null,
                ]}
              >
                <Text
                  variant="footnote"
                  color={level === 2 ? 'textSecondary' : 'textPrimary'}
                  allowFontScaling={false} // part of the drawing, which has its own label
                  style={[{ textAlign: side }, level === 2 ? null : styles.bold]}
                >
                  {style}
                </Text>
                {WORD[level] ? (
                  <Text
                    variant="caption"
                    color="textSecondary"
                    allowFontScaling={false}
                    style={{ textAlign: side }}
                  >
                    {WORD[level]}
                  </Text>
                ) : null}
              </View>
            );
          })}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  label: { position: 'absolute', width: LABEL.w, height: LABEL.h },
  above: { justifyContent: 'flex-end' },
  beside: { justifyContent: 'center' },
  bold: { fontWeight: '700' },
});
