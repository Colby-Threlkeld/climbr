import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Icon, Text } from '@/components/ui';
import { brand, radii, shadow, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { STUDY } from './analysis';
import { Figure } from './Figure';

// The research page (decision D31): a race. Two lanes fill at the study's real relative speeds,
// the climbers who already knew the moves finish first, and "17% faster" lands as they do.
// It plays once as the page arrives; with Reduce Motion it's the finished race.
const { first, known } = STUDY.seconds;
const RACE_MS = 2600; // the slower lane's run time on screen; the faster one is in proportion
const RIDER = 34; // px: the little climber riding each lane

// m:ss, rounding the whole time first (179.5 s is 3:00, not 2:60).
const clock = (s: number) => {
  const t = Math.round(s);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

export function Insight() {
  const { colors, scheme } = useTheme();
  const reduced = useReducedMotion();
  const [done, setDone] = useState(reduced);

  useEffect(() => {
    if (reduced) return;
    const t = setTimeout(() => setDone(true), (RACE_MS * known) / first + 120);
    return () => clearTimeout(t);
  }, [reduced]);

  return (
    <View style={styles.page}>
      <View
        accessible
        role="img"
        aria-label={`Climbers who already knew the moves finished in ${clock(known)}, ${STUDY.faster}% faster than their first try at ${clock(first)}, with fewer stops.`}
        style={[styles.card, { backgroundColor: colors.surface, boxShadow: shadow.card[scheme] }]}
      >
        <View style={styles.hero}>
          <Text variant="hero" dense color="tint">
            {STUDY.faster}%
          </Text>
          <Text variant="title3">faster up the same wall</Text>
        </View>

        <Lane
          label="First try"
          seconds={first}
          tint={colors.textSecondary}
          track={colors.surfaceAlt}
          reduced={reduced}
        />
        <Lane
          label="Knew the moves"
          seconds={known}
          tint={colors.tint}
          track={colors.surfaceAlt}
          reduced={reduced}
        />

        <View style={styles.perks}>
          {done ? (
            <Animated.View
              entering={FadeIn.duration(300).reduceMotion(ReduceMotion.System)}
              style={[styles.badge, { backgroundColor: colors.accent }]}
            >
              <Icon name="flash" size="sm" color={colors.onAccent} />
              <Text variant="footnote" style={styles.badgeText}>
                Fewer stops · less guessing
              </Text>
            </Animated.View>
          ) : (
            <View style={styles.badgeSpace} />
          )}
        </View>
      </View>

      <Text variant="caption" color="textSecondary" style={styles.source}>
        {STUDY.climbers} advanced climbers, same route. {STUDY.source}
      </Text>
    </View>
  );
}

// One lane of the race: a track, a fill that grows for `seconds` (scaled), a climber riding its
// front edge, and the time.
function Lane({
  label,
  seconds,
  tint,
  track,
  reduced,
}: {
  label: string;
  seconds: number;
  tint: string;
  track: string;
  reduced: boolean;
}) {
  const [w, setW] = useState(0);
  const run = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (!w || reduced) return;
    run.set(
      withTiming(1, {
        duration: (RACE_MS * seconds) / first,
        easing: Easing.bezier(0.4, 0, 0.6, 1),
      }),
    );
  }, [w, reduced, run, seconds]);
  // Transform only: the fill slides out from behind the track's start.
  const fill = useAnimatedStyle(() => ({ transform: [{ translateX: (run.get() - 1) * w }] }));
  const rider = useAnimatedStyle(() => ({
    transform: [{ translateX: run.get() * (w - RIDER) }],
  }));
  return (
    <View style={styles.lane}>
      <View style={styles.laneHead}>
        <Text variant="headline">{label}</Text>
        <Text variant="headline" style={styles.time}>
          {clock(seconds)}
        </Text>
      </View>
      <View>
        <Animated.View style={[styles.rider, rider]}>
          <Figure height={RIDER} />
        </Animated.View>
        <View
          onLayout={(e) => setW(e.nativeEvent.layout.width)}
          style={[styles.track, { backgroundColor: track }]}
        >
          <Animated.View style={[styles.fill, { backgroundColor: tint }, fill]} />
        </View>
      </View>
    </View>
  );
}

const TRACK = 14; // the comparison bars
const BADGE_ROW = 32; // kept for the badge so nothing jumps when it appears

const styles = StyleSheet.create({
  page: { flexGrow: 1, gap: spacing.sm, justifyContent: 'center' },
  card: {
    padding: spacing.lg,
    gap: spacing.lg,
    borderRadius: radii.card,
    borderCurve: 'continuous',
  },
  hero: { alignItems: 'center', gap: spacing.xxs },
  lane: { gap: spacing.xs },
  laneHead: { flexDirection: 'row', justifyContent: 'space-between' },
  time: { fontVariant: ['tabular-nums'] },
  rider: { width: RIDER, height: RIDER, marginBottom: -6, zIndex: 1 },
  track: { height: TRACK, borderRadius: radii.full, overflow: 'hidden' },
  fill: { ...StyleSheet.absoluteFill, borderRadius: radii.full },
  perks: { alignItems: 'center', minHeight: BADGE_ROW },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
  badgeText: { color: brand.white, fontWeight: '700' },
  badgeSpace: { height: BADGE_ROW },
  source: { textAlign: 'center' },
});
