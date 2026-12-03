import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { Card, Icon, Text, type Grade } from '@/components/ui';
import { radii, spacing } from '@/theme/tokens';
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

// Profile's climbing week, beside the grade card: how many days, and which ones. The days fill
// the tile, so it never sits half empty next to the taller card.
const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
// The week as a ring (D24): seven equal segments, Monday at the top, going clockwise like a
// clock. Climbing days glow blue; rest days stay a quiet track, so the ring reads at a glance
// and never wraps unevenly like a row of dots did. The letters sit evenly around the outside,
// and the weekly zone (Maintain / Build / High load, from onboarding) sits under it.
// Static on purpose: nothing on Profile moves by itself (D21).
export function DaysTile({ days }: { days: readonly number[] }) {
  const { colors } = useTheme();
  const n = days.length;
  const zone = weeklyZone(n);
  const c = RING.size / 2;
  const seg = 360 / 7;
  return (
    <Card
      style={styles.tile}
      accessible
      aria-label={`Climbs ${n} ${n === 1 ? 'day' : 'days'} a week: ${days
        .map((d) => DAY_NAMES[d])
        .join(', ')}.${zone ? ` ${zone.label}.` : ''}`}
    >
      <Text variant="subhead" color="textSecondary">
        Climbing days
      </Text>
      <View aria-hidden style={styles.ringBox}>
        <Svg width={RING.size} height={RING.size}>
          <Defs>
            <LinearGradient id="dayOn" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors.tint} stopOpacity={0.75} />
              <Stop offset="1" stopColor={colors.accent} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          {LETTERS.map((_, i) => {
            const on = days.includes(i);
            const a0 = i * seg + RING.gap / 2;
            const a1 = (i + 1) * seg - RING.gap / 2;
            return (
              <Path
                key={i}
                d={arc(c, c, RING.r, a0, a1)}
                stroke={on ? 'url(#dayOn)' : colors.surfaceAlt}
                strokeWidth={RING.stroke}
                strokeLinecap="round"
                fill="none"
              />
            );
          })}
        </Svg>
        {/* Letters as app text (SVG text falls back to a serif font on the web). */}
        {LETTERS.map((l, i) => {
          const on = days.includes(i);
          const [x, y] = polar(c, c, RING.label, (i + 0.5) * seg);
          return (
            <View key={i} style={[styles.letter, { left: x - LETTER / 2, top: y - LETTER / 2 }]}>
              <Text
                variant="caption"
                dense
                style={[styles.bold, { color: on ? colors.tint : colors.textSecondary }]}
              >
                {l}
              </Text>
            </View>
          );
        })}
        <View style={styles.ringCentre}>
          <Text variant="title1" dense style={styles.number}>
            {n}
          </Text>
          <Text variant="caption" dense color="textSecondary">
            a week
          </Text>
        </View>
      </View>
      {zone ? (
        <View style={[styles.pill, styles.zone, { backgroundColor: colors.surfaceAlt }]}>
          <Icon name={zone.tone === 'warning' ? 'alert-circle' : 'flame'} size="sm" tint />
          <Text variant="footnote" style={styles.pillText}>
            {zone.label}
          </Text>
        </View>
      ) : null}
    </Card>
  );
}

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
// px. The letters sit just outside the ring, so the whole thing fits a half-width tile at 320.
const LETTER = 16;
const RING = { size: 140, r: 48, stroke: 13, gap: 7, label: 65 };

// A point on a circle, 0° at the top, clockwise.
function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const [x0, y0] = polar(cx, cy, r, from);
  const [x1, y1] = polar(cx, cy, r, to);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1} ${y1}`;
}

const styles = StyleSheet.create({
  tile: { flex: 1, gap: spacing.sm },
  cardSlot: { flex: 1, justifyContent: 'center' },
  climbs: { flex: 1, gap: spacing.xxs },
  number: { fontVariant: ['tabular-nums'] },
  bars: { flex: 1, minHeight: 64, flexDirection: 'row', gap: 3, marginTop: spacing.xs },
  barCol: { flex: 1, alignItems: 'center', gap: spacing.xxs },
  barWell: { flex: 1, alignSelf: 'stretch', justifyContent: 'flex-end' },
  bar: { alignSelf: 'stretch', borderRadius: radii.full },
  bold: { fontWeight: '700' },
  ringBox: {
    width: RING.size,
    height: RING.size,
    marginVertical: 'auto',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCentre: { position: 'absolute', alignItems: 'center' },
  letter: {
    position: 'absolute',
    width: LETTER,
    height: LETTER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zone: { alignSelf: 'center' },
  standing: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xxs },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    borderRadius: radii.full,
  },
  pillText: { fontWeight: '700', fontVariant: ['tabular-nums'] },
});
