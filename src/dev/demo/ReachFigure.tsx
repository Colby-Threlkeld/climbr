import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { Text } from '@/components/ui';
import { radii, size, spacing, spring } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { formatApeIndex, formatLength, type Units } from './format';

// Stand-in for the step-11 avatar: a figure that grows with height and whose arm span follows
// the wingspan, so the climber sees *why* we ask. Springs on change (it's a live preview).
const TALLEST_CM = 210; // the figure fills the box at this height

export function ReachFigure({
  heightCm,
  wingspanCm,
  units,
}: {
  heightCm: number;
  wingspanCm: number;
  units: Units;
}) {
  const { colors } = useTheme();
  const h = (size.reachFigure * Math.min(heightCm, TALLEST_CM)) / TALLEST_CM;
  const span = (h * wingspanCm) / heightCm;

  // Body parts as fractions of height (standard segment proportions, rounded).
  const bodyStyle = useAnimatedStyle(() => ({ height: withSpring(h, spring.settle) }));
  const armStyle = useAnimatedStyle(() => ({ width: withSpring(span, spring.settle) }));

  return (
    <View
      accessible
      role="img"
      aria-label={`Preview: ${formatLength(heightCm, units)} tall, wingspan ${formatLength(wingspanCm, units)}, ape index ${formatApeIndex(heightCm, wingspanCm, units)}`}
      style={[styles.stage, { backgroundColor: colors.surfaceAlt }]}
    >
      <View style={styles.box}>
        <Animated.View style={[styles.figure, bodyStyle]}>
          <View style={[styles.head, { backgroundColor: colors.textPrimary }]} />
          {/* Arms: the orange bar is the wingspan, the one thing the climber is adjusting. */}
          <Animated.View style={[styles.arms, { backgroundColor: colors.accent }, armStyle]} />
          <View style={[styles.torso, { backgroundColor: colors.textPrimary }]} />
          <View style={styles.legs}>
            <View style={[styles.leg, { backgroundColor: colors.textPrimary }]} />
            <View style={[styles.leg, { backgroundColor: colors.textPrimary }]} />
          </View>
        </Animated.View>
      </View>
      <View style={styles.readout}>
        <Readout label="Height" value={formatLength(heightCm, units)} />
        <Readout label="Wingspan" value={formatLength(wingspanCm, units)} />
        <Readout label="Ape index" value={formatApeIndex(heightCm, wingspanCm, units)} />
      </View>
    </View>
  );
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.readoutItem}>
      <Text variant="footnote" color="textSecondary">
        {label}
      </Text>
      <Text variant="numeric">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { borderRadius: radii.card, padding: spacing.md, gap: spacing.md },
  box: { height: size.reachFigure, alignItems: 'center', justifyContent: 'flex-end' },
  figure: { alignItems: 'center' },
  head: { width: '13%', aspectRatio: 1, borderRadius: radii.full },
  arms: {
    height: size.sliderTrack * 2,
    borderRadius: radii.full,
    marginTop: '2%',
  },
  torso: { width: '9%', flex: 30, borderRadius: radii.full, marginTop: '-1%' },
  legs: { flex: 47, flexDirection: 'row', gap: spacing.xxs },
  leg: { width: size.sliderTrack * 2, borderRadius: radii.full },
  readout: { flexDirection: 'row', justifyContent: 'space-between' },
  readoutItem: { gap: spacing.xxs },
});
