import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Icon, PanelLayer, Text } from '@/components/ui';
import { ageOn, useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { WheelBand, WheelPicker, WHEEL_HEIGHT } from '@/dev/demo/WheelPicker';
import { radii, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const START_AGE = 25; // where the year wheel starts: a typical gym climber, not a default answer
const OLDEST = 100;
const YEAR_W = 120; // px

// Screen 2a: month + year only (decision G2a). Under 13 → block; 13–17 → guardian (G2b).
// The real check runs server-side; this screen only collects the answer.
//
// Redesigned Dec 2026: two scroll wheels, like the iPhone's own date picker (and Hinge's and
// Duolingo's age steps), instead of twelve month chips and a year to type. One thumb flick
// does it, and the age it adds up to shows above, so a slip is easy to spot.
export default function BirthDate() {
  const { colors } = useTheme();
  const { profile, update } = useDemo();
  const thisYear = new Date().getFullYear();
  const years = useMemo(
    () => Array.from({ length: OLDEST + 1 }, (_, i) => thisYear - OLDEST + i),
    [thisYear],
  );
  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) =>
        new Intl.DateTimeFormat(undefined, { month: 'long' }).format(new Date(2026, i, 1)),
      ),
    [],
  );
  const [month, setMonth] = useState(profile.birthMonth ?? 1);
  const [year, setYear] = useState(profile.birthYear ?? thisYear - START_AGE);
  // Nothing counts until they've moved a wheel: the starting year isn't their answer.
  const [touched, setTouched] = useState(profile.birthYear !== null);
  const age = ageOn(new Date(), year, month);

  return (
    <DemoScreen
      pinned
      title="When were you born?"
      footer={
        touched ? (
          <Button
            label="Continue"
            onPress={() => {
              update({ birthMonth: month, birthYear: year });
              router.push(
                age < 13
                  ? '/_dev/demo/blocked'
                  : age < 18
                    ? '/_dev/demo/guardian'
                    : '/_dev/demo/terms',
              );
            }}
          />
        ) : undefined
      }
    >
      <View style={styles.readout} aria-live="polite">
        <Text
          variant="hero"
          dense
          style={[styles.center, !touched && { color: colors.textSecondary }]}
        >
          {touched ? age : '–'}
        </Text>
        <Text variant="headline" color="textSecondary">
          {touched ? 'years old' : 'Scroll to your birth month and year'}
        </Text>
      </View>

      <View style={styles.card}>
        <PanelLayer />
        <View style={styles.wheels}>
          <WheelBand />
          <WheelPicker
            label="Birth month"
            items={months.map((_, i) => i + 1)}
            value={month}
            format={(m) => months[m - 1]}
            onChange={(m) => {
              setMonth(m);
              setTouched(true);
            }}
          />
          <WheelPicker
            label="Birth year"
            items={years}
            value={year}
            width={YEAR_W}
            onChange={(y) => {
              setYear(y);
              setTouched(true);
            }}
          />
        </View>
      </View>

      <View style={styles.privacy}>
        <Icon name="lock-closed" size="sm" color={colors.textSecondary} />
        <Text variant="footnote" color="textSecondary" style={styles.flex}>
          Only used to check your age. Climbers under 18 need a guardian&apos;s OK. It never shows
          on your profile.
        </Text>
      </View>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  readout: { alignItems: 'center', gap: spacing.xxs, paddingVertical: spacing.lg },
  center: { textAlign: 'center' },
  card: { padding: spacing.md, borderRadius: radii.card },
  wheels: { height: WHEEL_HEIGHT, flexDirection: 'row' },
  privacy: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  flex: { flex: 1 },
});
