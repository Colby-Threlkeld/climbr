import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon, PressableScale, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { borderWidth, radii, shadow, spacing, touch, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Days a week as the actual days you climb (D22). Tapping real days is a small commitment (it's
// your week now), and it's what weekly goals and reminders need later. A weekly goal, never a
// daily streak: climbing needs rest days.
//
// Redesigned Dec 2 2026 (D32), after weekly planners in training apps (Fitbod, Strava's
// training calendar): the whole week as seven full-width rows that fill the screen, each one
// Climb or Rest. Tap a row, or drag down the list to paint several. Under it, a weekly load
// meter that fills as you add days and says what that week does for you.

const DAYS = [
  { short: 'Mon', name: 'Monday' },
  { short: 'Tue', name: 'Tuesday' },
  { short: 'Wed', name: 'Wednesday' },
  { short: 'Thu', name: 'Thursday' },
  { short: 'Fri', name: 'Friday' },
  { short: 'Sat', name: 'Saturday' },
  { short: 'Sun', name: 'Sunday' },
] as const;

const QUIET_MS = 350; // a drag's release can also land as a tap; ignore it for this long

type Zone = { label: string; note: string; tone: 'success' | 'warning' } | null;

// A coaching rule of thumb, not a diagnosis: 3–4 days is where most gym climbers progress
// steadily, and 5+ needs planned easy days because fingers recover slower than muscles.
export function weeklyZone(days: number): Zone {
  if (days === 0) return null;
  if (days <= 2) return { label: 'Maintain', note: 'Enough to hold your level.', tone: 'success' };
  if (days <= 4)
    return { label: 'Build', note: 'The sweet spot for steady progress.', tone: 'success' };
  return {
    label: 'High load',
    note: 'Fingers need rest days. We’ll keep some sessions easy.',
    tone: 'warning',
  };
}

export function WeekDays({
  value,
  onChange,
  footerSpace = 0,
}: {
  value: readonly number[]; // 0 = Monday
  onChange: (days: number[]) => void;
  footerSpace?: number; // what the floating button covers
}) {
  const { colors, scheme } = useTheme();
  const zone = weeklyZone(value.length);
  const [height, setHeight] = useState(0);

  // Painting: the first day you drag over decides whether the drag adds or removes days.
  // `latest` follows `value` in an effect (refs can't be written while rendering), and `set`
  // updates it straight away so a fast drag never works from a stale list.
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  const paint = useRef<{ on: boolean; last: number } | null>(null);
  // True for a moment after a drag, so its release doesn't also land as a tap. A timer instead
  // of Date.now(): React's compiler treats the clock as impure in anything render can reach.
  const quiet = useRef(false);
  const quietTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (quietTimer.current) clearTimeout(quietTimer.current);
    },
    [],
  );

  const set = (i: number, on: boolean) => {
    const now = latest.current;
    if (now.includes(i) === on) return;
    haptics.selection();
    const next = on ? [...now, i].sort((a, b) => a - b) : now.filter((x) => x !== i);
    latest.current = next;
    onChange(next);
  };
  const dayAt = (y: number) => Math.min(6, Math.max(0, Math.floor((y / Math.max(height, 1)) * 7)));
  const startPaint = (x: number) => {
    const i = dayAt(x);
    const on = !latest.current.includes(i);
    paint.current = { on, last: i };
    set(i, on);
  };
  const movePaint = (x: number) => {
    const p = paint.current;
    if (!p) return;
    const i = dayAt(x);
    if (i === p.last) return;
    // Fill any day a fast finger skipped over.
    const step = i > p.last ? 1 : -1;
    for (let d = p.last + step; d !== i + step; d += step) set(d, p.on);
    p.last = i;
  };
  const endPaint = () => {
    paint.current = null;
    quiet.current = true;
    if (quietTimer.current) clearTimeout(quietTimer.current);
    quietTimer.current = setTimeout(() => {
      quiet.current = false;
    }, QUIET_MS);
  };

  const pan = usePanGesture({
    // Down the list. The page doesn't scroll (the answer fills the screen), so it can't clash.
    activeOffsetY: [-6, 6],
    onActivate: (e) => {
      'worklet';
      scheduleOnRN(startPaint, e.y);
    },
    onUpdate: (e) => {
      'worklet';
      scheduleOnRN(movePaint, e.y);
    },
    onDeactivate: () => {
      'worklet';
      scheduleOnRN(endPaint);
    },
  });

  const n = value.length;
  // One color, like the rest of the app (D33): the meter fills in blue, the label says the zone.
  const meter = colors.tint;

  return (
    <View style={[styles.page, { paddingBottom: footerSpace }]}>
      <GestureDetector gesture={pan} touchAction="none">
        <View
          role="group"
          aria-label="Days you climb"
          onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
          style={styles.week}
        >
          {DAYS.map((d, i) => {
            const on = value.includes(i);
            return (
              <PressableScale
                key={d.name}
                accessibilityRole="checkbox"
                aria-checked={on}
                accessibilityLabel={`${d.name}: ${on ? 'climb' : 'rest'}`}
                onPress={() => {
                  if (quiet.current) return;
                  set(i, !on);
                }}
                style={[
                  styles.day,
                  {
                    backgroundColor: on ? withAlpha(colors.accent, 0.12) : colors.surface,
                    borderColor: on ? colors.tint : colors.hairline,
                    boxShadow: on ? undefined : shadow.card[scheme],
                  },
                ]}
              >
                <Text variant="headline" style={styles.dayName}>
                  {d.name}
                </Text>
                {/* The state in words and an icon, never color alone. */}
                <View
                  style={[styles.pill, { backgroundColor: on ? colors.accent : colors.surfaceAlt }]}
                >
                  <Icon
                    name={on ? 'trending-up' : 'moon-outline'}
                    size="sm"
                    color={on ? colors.onAccent : colors.textSecondary}
                  />
                  <Text
                    variant="footnote"
                    color={on ? 'onAccent' : 'textSecondary'}
                    style={styles.pillText}
                  >
                    {on ? 'Climb' : 'Rest'}
                  </Text>
                </View>
              </PressableScale>
            );
          })}
        </View>
      </GestureDetector>

      {/* Weekly load: seven cells that fill as you add days, in the zone's color. */}
      <View style={styles.load} aria-live="polite">
        <View style={styles.loadHead}>
          <Text variant="title3">
            {n} {n === 1 ? 'day' : 'days'} a week
          </Text>
          {zone ? (
            // Ink, not the meter's color: small colored text would miss contrast (rule 10).
            <Text variant="headline">{zone.label}</Text>
          ) : null}
        </View>
        <View style={styles.cells}>
          {DAYS.map((d, i) => (
            <View
              key={d.short}
              style={[styles.cell, { backgroundColor: i < n ? meter : colors.surfaceAlt }]}
            />
          ))}
        </View>
        <Text variant="footnote" color="textSecondary">
          {zone ? zone.note : 'Tap the days you usually climb, or drag down the list.'}
        </Text>
      </View>
    </View>
  );
}

const DAY_MAX = 64; // a day row stops growing on tall screens
const PILL_MIN = 84; // the zone label keeps its width as the text changes
const CELL = 10; // the mini week under the zone label

const styles = StyleSheet.create({
  page: { flex: 1, gap: spacing.lg, paddingTop: spacing.xs },
  week: { flex: 1, gap: spacing.xs },
  // Rows share the height, never shorter than a touch target or taller than a comfy row.
  day: {
    flex: 1,
    minHeight: touch.min,
    maxHeight: DAY_MAX,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    borderWidth: borderWidth.thick,
    borderRadius: radii.control,
    borderCurve: 'continuous',
  },
  dayName: { flexShrink: 1 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    minWidth: PILL_MIN,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 2,
    borderRadius: radii.full,
  },
  pillText: { fontWeight: '700' },
  load: { gap: spacing.xs },
  loadHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  cells: { flexDirection: 'row', gap: spacing.xxs },
  cell: { flex: 1, height: CELL, borderRadius: radii.full },
});
