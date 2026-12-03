import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Icon, Text } from '@/components/ui';
import { spacing, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Ridge, RIDGE } from './Ridge';
import { dayText, goalText, weekLabel, type Week } from './week';

// Home's week: each day's height is how much you climbed. It starts on today.
export function WeekRidge({ week, goal }: { week: Week; goal: number }) {
  const { colors } = useTheme();
  const [day, setDay] = useState(
    Math.max(
      week.days.findIndex((d) => d.isToday),
      0,
    ),
  );
  const most = Math.max(...week.days.map((d) => d.climbs), 1);

  return (
    <Card style={styles.card}>
      <View accessible aria-label={weekLabel(week, goal)} style={styles.head}>
        <Text variant="headline">This week</Text>
        <Text variant="subhead" color="textSecondary" style={styles.numbers}>
          {goalText(week.sessions, goal)}
        </Text>
      </View>
      <Text variant="title2" aria-live="polite" style={styles.numbers}>
        {dayText(week.days[day])}
      </Text>
      <Ridge
        heights={week.days.map((d) => RIDGE.base + (d.climbs / most) * (RIDGE.peak - RIDGE.base))}
        value={day}
        onChange={setDay}
        label="Day"
        format={(i) => dayText(week.days[i])}
        mark={(i) => {
          const d = week.days[i];
          return {
            filled: d.climbed,
            // A check as well as the color, so it doesn't rely on seeing blue.
            content: d.climbed ? (
              <Icon name="checkmark" size="sm" color={colors.onAccent} />
            ) : (
              <Text
                variant="footnote"
                dense
                color={i === day || d.isToday ? 'textPrimary' : 'textSecondary'}
                style={d.isToday && styles.bold}
              >
                {d.letter}
              </Text>
            ),
          };
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xxs, overflow: 'hidden' },
  head: {
    flexDirection: 'row',
    flexWrap: 'wrap', // big text sizes: the count drops below the title
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: spacing.sm,
  },
  numbers: { fontVariant: ['tabular-nums'] },
  bold: { fontWeight: type.title2.fontWeight },
});
