import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { Card, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { pillarHistory, pillars } from './data';

// Profile's progress (D34, replaces the pillar chips and the tappable ridge). One row per
// technique pillar, like the trend list in a fitness app: the name, a small line of your last
// reviews, the latest score and the change since your first. Nothing to tap: it's a read-out.
const SPARK = { w: 64, h: 22, pad: 3 };

function Spark({ scores }: { scores: readonly number[] }) {
  const { colors } = useTheme();
  const lo = Math.min(...scores) - 2;
  const hi = Math.max(...scores) + 2;
  const pts = scores.map((s, i) => [
    SPARK.pad + (i / (scores.length - 1)) * (SPARK.w - 2 * SPARK.pad),
    SPARK.pad + (1 - (s - lo) / (hi - lo)) * (SPARK.h - 2 * SPARK.pad),
  ]);
  const [lx, ly] = pts[pts.length - 1];
  return (
    <Svg width={SPARK.w} height={SPARK.h} aria-hidden>
      <Polyline
        points={pts.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke={colors.tint}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={lx} cy={ly} r={3} fill={colors.accent} />
    </Svg>
  );
}

export function TechniqueTrends() {
  const { colors } = useTheme();
  return (
    <Card style={styles.card}>
      {pillars.map((p, i) => {
        const scores = pillarHistory[p.key];
        const latest = scores[scores.length - 1];
        const change = latest - scores[0];
        return (
          <View
            key={p.key}
            accessible
            aria-label={`${p.label}: ${latest} out of 100, ${change >= 0 ? 'up' : 'down'} ${Math.abs(change)} since your first review.`}
            style={[
              styles.row,
              i > 0
                ? { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.hairline }
                : null,
            ]}
          >
            <Text variant="body" style={styles.label} numberOfLines={1}>
              {p.label}
            </Text>
            <Spark scores={scores} />
            <Text variant="headline" style={styles.score}>
              {latest}
            </Text>
            <Text
              variant="footnote"
              color={change > 0 ? 'textPrimary' : 'textSecondary'}
              style={styles.change}
            >
              {change > 0 ? '+' : change < 0 ? '−' : ''}
              {Math.abs(change)}
            </Text>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: spacing.xxs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48 },
  label: { flex: 1 },
  score: { width: 28, textAlign: 'right', fontVariant: ['tabular-nums'] },
  change: { width: 30, textAlign: 'right', fontWeight: '700', fontVariant: ['tabular-nums'] },
});
