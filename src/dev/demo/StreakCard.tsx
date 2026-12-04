import { StyleSheet, View } from 'react-native';

import { Card, Icon, Text } from '@/components/ui';
import { borderWidth, radii, size, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { type Week } from './week';

// Home's streak, after Duolingo's and Strava's (the two most-copied streak cards), but WEEKLY:
// a streak counts weeks that hit your goal, so a rest day can never break it (D22). The seven
// days below show how this week is going, and the line under them says what keeps it alive.
export function StreakCard({ streak, week, goal }: { streak: number; week: Week; goal: number }) {
  const { colors } = useTheme();
  const met = week.sessions >= goal;
  const left = Math.max(goal - week.sessions, 0);
  // This week joins the streak once it hits the goal.
  const total = streak + (met ? 1 : 0);
  const headline = total === 0 ? 'Start a streak' : `${total}-week streak`;
  const note = met
    ? 'Goal met. This week counts.'
    : total === 0
      ? `Climb ${goal} times this week to start one.`
      : `${left} more ${left === 1 ? 'session' : 'sessions'} this week to keep it.`;

  return (
    <Card style={styles.card}>
      <View
        accessible
        aria-label={`${headline}. ${week.sessions} of ${goal} sessions this week. ${note}`}
        style={styles.head}
      >
        <View style={[styles.flame, { backgroundColor: colors.accent }]}>
          <Icon name="flame" size="lg" color={colors.onAccent} />
        </View>
        <View style={styles.headText}>
          <Text variant="title2" style={styles.numbers}>
            {headline}
          </Text>
          <Text variant="subhead" color="textSecondary">
            {note}
          </Text>
        </View>
      </View>

      <View aria-hidden style={styles.days}>
        {week.days.map((d) => (
          <View key={d.name} style={styles.day}>
            <Text
              variant="caption"
              dense
              color={d.isToday ? 'textPrimary' : 'textSecondary'}
              style={d.isToday ? styles.bold : null}
            >
              {d.letter}
            </Text>
            <View
              style={[
                styles.dot,
                d.climbed
                  ? { backgroundColor: colors.accent }
                  : { backgroundColor: d.isFuture ? 'transparent' : colors.surfaceAlt },
                d.isFuture &&
                  !d.climbed && { borderColor: colors.hairline, borderWidth: borderWidth.hairline },
                d.isToday &&
                  !d.climbed && { borderColor: colors.accent, borderWidth: borderWidth.thick },
              ]}
            >
              {d.climbed ? <Icon name="checkmark" size="sm" color={colors.onAccent} /> : null}
            </View>
          </View>
        ))}
      </View>

      {/* Goal progress: one segment per session. */}
      <View aria-hidden style={styles.goal}>
        {Array.from({ length: goal }, (_, i) => (
          <View
            key={i}
            style={[
              styles.seg,
              { backgroundColor: i < week.sessions ? colors.accent : colors.surfaceAlt },
            ]}
          />
        ))}
        <Text variant="footnote" color="textSecondary" style={styles.numbers}>
          {Math.min(week.sessions, goal)}/{goal}
        </Text>
      </View>
    </Card>
  );
}

const FLAME = 52; // the streak badge
const SEGMENT = 6; // one day's bar in the week strip

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flame: {
    width: FLAME,
    height: FLAME,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headText: { flex: 1, gap: spacing.hair },
  numbers: { fontVariant: ['tabular-nums'] },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: spacing.xxs },
  dot: {
    width: size.weekDot,
    height: size.weekDot,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bold: { fontWeight: '700' },
  goal: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  seg: { flex: 1, height: SEGMENT, borderRadius: radii.full },
});
