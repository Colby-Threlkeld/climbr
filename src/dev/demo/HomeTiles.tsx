import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Icon, Text, type Grade } from '@/components/ui';
import { borderWidth, opacity, radii, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { RankCard } from './climb/RankCard';
import { tierOf } from './climb/gradeTiers';
import { weeklyZone } from './climb/answers/WeekDays';
import { climbsTop, gradeTop, topText } from './percentile';
import { type Week } from './week';

// Home's two stat tiles, side by side (D9). Each says where you stand among other climbers,
// the way Strava and Whoop rank an effort: "Top 28%", with a plain line under it.

// "Top 28%" on a small blue-tinted pill, or an encouraging line when you're not in the top half.
function Standing({ share, fallback }: { share: number; fallback: string }) {
  const { colors } = useTheme();
  const text = topText(share);
  if (!text)
    return (
      <Text variant="footnote" color="textSecondary">
        {fallback}
      </Text>
    );
  return (
    <View style={styles.standing}>
      <View style={[styles.pill, { backgroundColor: colors.surfaceAlt }]}>
        <Icon name="trending-up" size="sm" tint />
        <Text variant="footnote" style={styles.pillText}>
          {text}
        </Text>
      </View>
      <Text variant="caption" color="textSecondary">
        of climbers
      </Text>
    </View>
  );
}

// Your hardest grade as the same rank card you picked in onboarding (D22).
export function HardestTile({ grade }: { grade: Grade }) {
  const [w, setW] = useState(0);
  const share = gradeTop(grade);
  return (
    <Card
      style={styles.tile}
      accessible
      aria-label={`Hardest climb: ${grade}, ${tierOf(grade).name} tier. ${topText(share) ?? ''} of climbers.`}
    >
      <Text variant="subhead" color="textSecondary">
        Hardest climb
      </Text>
      <View style={styles.cardSlot} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        {w ? <RankCard grade={grade} width={w} height={w * 1.34} /> : null}
      </View>
      <Standing share={share} fallback="Every grade starts here." />
    </Card>
  );
}

// This week's climbs: the number, a bar per day, and your standing.
export function ClimbsTile({ week }: { week: Week }) {
  const { colors } = useTheme();
  const share = climbsTop(week.climbs);
  const most = Math.max(...week.days.map((d) => d.climbs), 1);
  return (
    <Card
      style={styles.tile}
      accessible
      aria-label={`${week.climbs} climbs this week. ${topText(share) ?? ''} of climbers.`}
    >
      <View style={styles.climbs}>
        <Text variant="subhead" color="textSecondary">
          Climbs this week
        </Text>
        <Text variant="hero" dense style={styles.number}>
          {week.climbs}
        </Text>
        <View aria-hidden style={styles.bars}>
          {week.days.map((d) => (
            <View key={d.name} style={styles.barCol}>
              <View style={styles.barWell}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: d.climbs ? `${Math.max((d.climbs / most) * 100, 12)}%` : 4,
                      backgroundColor: d.climbs ? colors.accent : colors.surfaceAlt,
                    },
                  ]}
                />
              </View>
              <Text
                variant="caption"
                dense
                color={d.isToday ? 'textPrimary' : 'textSecondary'}
                style={d.isToday ? styles.bold : null}
              >
                {d.letter}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <Standing share={share} fallback="Every climb counts." />
    </Card>
  );
}

// Profile's climbing days, beside the grade card (D34, replaces the ring of D24): the last four
// weeks as a calendar heatmap, the way Strava and GitHub show a habit. Climbed days are solid
// blue; the days you planned to climb (from onboarding) are outlined, so the plan and what
// happened sit in one picture. Today has an ink ring. Static: nothing on Profile moves (D21).
const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
export function DaysTile({ days, weeks }: { days: readonly number[]; weeks: Week[] }) {
  const { colors } = useTheme();
  const zone = weeklyZone(days.length);
  const climbed = weeks.reduce((n, w) => n + w.sessions, 0);
  return (
    <Card
      style={styles.tile}
      accessible
      aria-label={`Climbed ${climbed} days in the last ${weeks.length} weeks. Plan: ${days
        .map((d) => DAY_NAMES[d])
        .join(', ')}.${zone ? ` ${zone.label}.` : ''}`}
    >
      <Text variant="subhead" color="textSecondary">
        Climbing days
      </Text>
      <View style={styles.daysHead}>
        <Text variant="title1" dense style={styles.number}>
          {climbed}
        </Text>
        <Text variant="caption" dense color="textSecondary">
          in {weeks.length} weeks
        </Text>
      </View>
      <View aria-hidden style={styles.grid}>
        <View style={styles.gridRow}>
          {LETTERS.map((l, i) => (
            <View key={i} style={styles.cell}>
              <Text
                variant="caption"
                dense
                style={[
                  styles.bold,
                  { color: days.includes(i) ? colors.tint : colors.textSecondary },
                ]}
              >
                {l}
              </Text>
            </View>
          ))}
        </View>
        {weeks.map((w, row) => (
          <View key={row} style={styles.gridRow}>
            {w.days.map((d, i) => {
              const planned = days.includes(i);
              return (
                <View
                  key={i}
                  style={[
                    styles.cell,
                    styles.day,
                    d.climbed
                      ? { backgroundColor: colors.accent }
                      : planned
                        ? { borderWidth: borderWidth.medium, borderColor: colors.tint }
                        : { backgroundColor: colors.surfaceAlt },
                    d.isFuture && !planned ? styles.future : null,
                    d.isToday
                      ? {
                          boxShadow: `0 0 0 2px ${colors.surface}, 0 0 0 3.5px ${colors.textPrimary}`,
                        }
                      : null,
                  ]}
                />
              );
            })}
          </View>
        ))}
      </View>
      {zone ? (
        <View style={[styles.pill, styles.zone, { backgroundColor: colors.surfaceAlt }]}>
          <Icon name={zone.tone === 'warning' ? 'alert-circle' : 'flame'} size="sm" tint />
          <Text variant="footnote" style={styles.pillText}>
            {days.length}/wk · {zone.label}
          </Text>
        </View>
      ) : null}
    </Card>
  );
}

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
// px. 7 cells of 16 + 6 gaps of 4 = 136, which fits a half-width tile on a 320 pt phone.
const CELL = 16;

const BARS_MIN = 64; // the bar chart never squashes below this
const BAR_GAP = 3;
const DAY_RADIUS = 5; // a heatmap day: square-ish, like a calendar cell
const PILL_PAD = 3;

const styles = StyleSheet.create({
  tile: { flex: 1, gap: spacing.sm },
  cardSlot: { flex: 1, justifyContent: 'center' },
  climbs: { flex: 1, gap: spacing.xxs },
  number: { fontVariant: ['tabular-nums'] },
  bars: { flex: 1, minHeight: BARS_MIN, flexDirection: 'row', gap: BAR_GAP, marginTop: spacing.xs },
  barCol: { flex: 1, alignItems: 'center', gap: spacing.xxs },
  barWell: { flex: 1, alignSelf: 'stretch', justifyContent: 'flex-end' },
  bar: { alignSelf: 'stretch', borderRadius: radii.full },
  bold: { fontWeight: '700' },
  daysHead: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xxs },
  grid: { gap: spacing.xxs, alignSelf: 'center', marginVertical: 'auto' },
  gridRow: { flexDirection: 'row', gap: spacing.xxs },
  cell: { width: CELL, height: CELL, alignItems: 'center', justifyContent: 'center' },
  day: { borderRadius: DAY_RADIUS, borderCurve: 'continuous' },
  future: { opacity: opacity.faint },
  zone: { alignSelf: 'center' },
  standing: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xxs },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    paddingVertical: PILL_PAD,
    borderRadius: radii.full,
  },
  pillText: { fontWeight: '700', fontVariant: ['tabular-nums'] },
});
