import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cubicBezier,
  Easing,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Card, PressableScale, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { borderWidth, motion, radii, spacing, touch, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { SpanFigure, spanScale, spanZoom } from './climb/SpanFigure';
import { formatApeIndex, formatLength, type Units } from './format';

// Illustration sizes (px).
const FIGURE = 236; // how wide the drawing is
const TICK = 12;
const LINES = 34; // room above the head for the two sideways lines

type Measure = 'height' | 'wingspan' | 'ape';

// The climber, drawn to their own height and wingspan. Tap a number to see it measured. For the
// ape index, the arms start as long as the climber is tall, then move out (or in) to their real
// wingspan: that difference is the ape index.
export function BodyCard({
  heightCm,
  wingspanCm,
  units,
}: {
  heightCm: number;
  wingspanCm: number | null; // null = skipped, so it's treated as the height
  units: Units;
}) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [measure, setMeasure] = useState<Measure>('wingspan');
  const reach = wingspanCm ?? heightCm;
  const span = useSharedValue(reach);
  useEffect(() => span.set(reach), [span, reach]); // after they edit it

  const longest = Math.max(reach, heightCm);
  const zoom = spanZoom(longest, heightCm);
  const px = spanScale(FIGURE, heightCm) * zoom; // per cm
  const figure = FIGURE * zoom;

  const pick = (next: Measure) => {
    haptics.selection();
    setMeasure(next);
    if (next !== 'ape' || reduced) return span.set(reach);
    const ease = Easing.bezier(0.77, 0, 0.175, 1);
    span.set(
      withSequence(
        withTiming(heightCm, { duration: motion.screen, easing: ease }),
        withTiming(reach, { duration: motion.avatarMove, easing: ease }),
      ),
    );
  };

  const stats: { key: Measure; label: string; value: string }[] = [
    { key: 'height', label: 'Height', value: formatLength(heightCm, units) },
    {
      key: 'wingspan',
      label: 'Wingspan',
      value: wingspanCm === null ? '—' : formatLength(wingspanCm, units),
    },
    { key: 'ape', label: 'Ape index', value: formatApeIndex(heightCm, reach, units) },
  ];

  return (
    <Card style={styles.card}>
      <View
        aria-hidden
        pointerEvents="none"
        style={[styles.scene, { backgroundColor: withAlpha(colors.tint, 0.1) }]}
      >
        <View style={{ width: figure, height: LINES + heightCm * px }}>
          <View style={styles.figure}>
            <SpanFigure span={span} heightCm={heightCm} width={figure} />
          </View>
          <Ruler on={measure === 'height'} style={[styles.upright, { height: heightCm * px }]} />
          <Ruler
            on={measure === 'ape'}
            faint
            flat
            style={[styles.tall, { width: heightCm * px, left: (figure - heightCm * px) / 2 }]}
          />
          <Ruler
            on={measure !== 'height'}
            flat
            style={[styles.reach, { width: reach * px, left: (figure - reach * px) / 2 }]}
          />
        </View>
      </View>
      <View role="radiogroup" aria-label="Show on the picture" style={styles.stats}>
        {stats.map(({ key, label, value }) => {
          const on = key === measure;
          return (
            <PressableScale
              key={key}
              accessibilityRole="radio"
              aria-checked={on}
              accessibilityLabel={`${label}: ${value}`}
              onPress={() => pick(key)}
              style={[
                styles.stat,
                { borderColor: on ? colors.tint : 'transparent' },
                on && { backgroundColor: withAlpha(colors.tint, 0.1) },
              ]}
            >
              <Text variant="footnote" color="textSecondary" style={styles.center}>
                {label}
              </Text>
              <Text variant="title3" style={[styles.center, styles.numbers]}>
                {value}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </Card>
  );
}

// A measuring line with a tick at each end.
function Ruler({
  on,
  flat = false,
  faint = false,
  style,
}: {
  on: boolean;
  flat?: boolean;
  faint?: boolean; // the line the other one is compared with
  style: React.ComponentProps<typeof Animated.View>['style'];
}) {
  const { colors } = useTheme();
  const color = { borderColor: faint ? colors.textSecondary : colors.tint };
  return (
    <Animated.View
      style={[
        styles.ruler,
        style,
        {
          opacity: on ? 1 : 0,
          transitionProperty: 'opacity',
          transitionDuration: motion.betaDotIn,
          transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
        },
      ]}
    >
      <View
        style={[
          color,
          flat ? styles.flatLine : styles.uprightLine,
          { borderStyle: faint ? 'dashed' : 'solid' },
        ]}
      />
      <View style={[color, flat ? styles.leftTick : styles.topTick]} />
      <View style={[color, flat ? styles.rightTick : styles.bottomTick]} />
    </Animated.View>
  );
}

const line = borderWidth.thick;
const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  scene: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.control,
  },
  figure: { position: 'absolute', left: 0, top: LINES },
  ruler: { position: 'absolute' },
  // Beside the fingertips, so it never crosses a hand.
  upright: { right: -TICK, top: LINES, width: TICK },
  tall: { top: 0, height: TICK },
  reach: { top: LINES / 2, height: TICK },
  flatLine: { position: 'absolute', left: 0, right: 0, top: TICK / 2 - 1, borderTopWidth: line },
  uprightLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: TICK / 2 - 1,
    borderLeftWidth: line,
  },
  leftTick: { position: 'absolute', left: 0, top: 0, bottom: 0, borderLeftWidth: line },
  rightTick: { position: 'absolute', right: 0, top: 0, bottom: 0, borderRightWidth: line },
  topTick: { position: 'absolute', top: 0, left: 0, right: 0, borderTopWidth: line },
  bottomTick: { position: 'absolute', bottom: 0, left: 0, right: 0, borderBottomWidth: line },
  stats: { flexDirection: 'row', gap: spacing.xxs },
  stat: {
    flex: 1,
    minHeight: touch.min,
    justifyContent: 'center',
    gap: spacing.xxs,
    padding: spacing.xs,
    borderRadius: radii.control,
    borderWidth: line,
  },
  center: { textAlign: 'center' },
  numbers: { fontVariant: ['tabular-nums'] },
});
