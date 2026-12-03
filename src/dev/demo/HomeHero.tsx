import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { GRADES, Text, type Grade } from '@/components/ui';
import { borderWidth, radii, shadow, spacing, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Figure } from './climb/Figure';
import { tierOf } from './climb/gradeTiers';
import type { Week } from './week';

// Home's hero (decision D33, alpine sky): no card, straight on the sky. The climber stands in a
// ring that fills with this week's sessions, the streak is the big number, and one line says
// what's next. Static: nothing on Home moves by itself (D21).
const RING = 188; // px
const STROKE = 7;

export function HomeHero({ streak, week, goal }: { streak: number; week: Week; goal: number }) {
  const { colors } = useTheme();
  const met = week.sessions >= goal;
  const left = Math.max(goal - week.sessions, 0);
  const total = streak + (met ? 1 : 0);
  const share = Math.min(week.sessions / goal, 1);
  const r = (RING - STROKE) / 2;
  const length = 2 * Math.PI * r;
  const note = met
    ? 'Goal met. This week counts.'
    : total === 0
      ? `Climb ${goal} times this week to start a streak.`
      : `${left} more ${left === 1 ? 'session' : 'sessions'} this week to keep it.`;

  return (
    <View
      accessible
      role="summary"
      aria-label={`${total === 0 ? 'No streak yet' : `${total}-week streak`}. ${week.sessions} of ${goal} sessions this week. ${note}`}
      style={styles.hero}
    >
      <View style={styles.ring}>
        <Svg width={RING} height={RING} style={StyleSheet.absoluteFill}>
          {/* A soft disc of sky-white behind the climber, so the drawing reads on the sky. */}
          <Circle
            cx={RING / 2}
            cy={RING / 2}
            r={r - STROKE}
            fill={withAlpha(colors.surface, 0.7)}
          />
          <Circle
            cx={RING / 2}
            cy={RING / 2}
            r={r}
            fill="none"
            stroke={withAlpha(colors.tint, 0.15)}
            strokeWidth={STROKE}
          />
          <Circle
            cx={RING / 2}
            cy={RING / 2}
            r={r}
            fill="none"
            stroke={colors.tint}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${length * share} ${length}`}
            transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
          />
        </Svg>
        <Figure height={RING * 0.62} />
      </View>
      <Text variant="display" dense style={styles.center}>
        {total === 0 ? 'Day one' : `${total} ${total === 1 ? 'week' : 'weeks'}`}
      </Text>
      <Text variant="subhead" color="textSecondary" style={styles.center}>
        {total === 0 ? note : `climbing streak · ${note}`}
      </Text>
    </View>
  );
}

// "Your route" (D33): your grades as holds up a wall, from what you flash to your goal, with
// the climber on your hardest send. Holds you've done are filled blue, the next ones are
// outlines, and every hold is labelled, so color is never the only clue.
const HOLD = 40;
const ROW = 64;
const SWAY = 54; // px the route zig-zags either side of the middle

export function RouteMap({
  flash,
  hardest,
  target,
}: {
  flash: Grade | null;
  hardest: Grade;
  target: Grade | null;
}) {
  const { colors, scheme } = useTheme();
  const lo = GRADES.indexOf(flash ?? hardest);
  const at = GRADES.indexOf(hardest);
  const hi = Math.max(GRADES.indexOf(target ?? hardest), at + 1);
  const steps = GRADES.slice(Math.max(lo, at - 2), Math.min(hi, GRADES.length - 1) + 1);
  // Top of the wall first: the goal sits highest.
  const holds = [...steps].reverse();
  const width = 300;
  const x = (i: number) => width / 2 + (i % 2 === 0 ? -1 : 1) * (SWAY / 2) * (i === 0 ? 0 : 1);
  const y = (i: number) => i * ROW + HOLD / 2;
  const height = holds.length * ROW;
  const line = holds.map((_, i) => `${i ? 'L' : 'M'}${x(i)} ${y(i)}`).join(' ');

  return (
    <View
      style={[styles.route, { backgroundColor: colors.surface, boxShadow: shadow.card[scheme] }]}
    >
      <View style={styles.routeHead}>
        <Text variant="title3">Your route</Text>
        <Text variant="footnote" color="textSecondary">
          {target && target !== hardest ? `Goal ${target}` : 'Next grade up'}
        </Text>
      </View>
      <View style={styles.routeBody}>
        <View style={{ width, height }}>
          <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
            <Path
              d={line}
              stroke={withAlpha(colors.tint, 0.35)}
              strokeWidth={3}
              strokeDasharray="2 8"
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
          {holds.map((g, i) => {
            const gi = GRADES.indexOf(g);
            const done = gi <= at;
            const here = gi === at;
            const label =
              g === target && g !== hardest
                ? 'goal'
                : here
                  ? 'you'
                  : gi === at + 1
                    ? 'next'
                    : g === flash
                      ? 'you flash'
                      : 'sent';
            return (
              <View
                key={g}
                accessible
                aria-label={`${g}, ${tierOf(g).name}: ${label}`}
                style={[styles.holdRow, { top: y(i) - HOLD / 2, left: x(i) - HOLD / 2 }]}
              >
                <View
                  style={[
                    styles.hold,
                    done
                      ? { backgroundColor: colors.accent, borderColor: colors.accent }
                      : { backgroundColor: colors.surface, borderColor: colors.tint },
                    here && { boxShadow: `0px 0px 0px 6px ${withAlpha(colors.tint, 0.18)}` },
                  ]}
                >
                  <Text
                    variant="footnote"
                    style={[styles.holdText, { color: done ? colors.onAccent : colors.tint }]}
                  >
                    {g}
                  </Text>
                </View>
                {here ? (
                  <View style={styles.climber}>
                    <Figure height={52} />
                  </View>
                ) : null}
                <Text
                  variant="footnote"
                  color={here ? 'textPrimary' : 'textSecondary'}
                  style={[styles.tag, here && styles.bold]}
                >
                  {label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.sm },
  ring: {
    width: RING,
    height: RING,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: RING * 0.1,
    marginBottom: spacing.xs,
  },
  center: { textAlign: 'center' },
  route: {
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: radii.card,
    borderCurve: 'continuous',
  },
  routeHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  routeBody: { alignItems: 'center' },
  holdRow: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  hold: {
    width: HOLD,
    height: HOLD,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
    borderWidth: borderWidth.thick,
  },
  holdText: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  climber: { position: 'absolute', left: -46, top: -14 },
  tag: { minWidth: 64 },
  bold: { fontWeight: '700' },
});
