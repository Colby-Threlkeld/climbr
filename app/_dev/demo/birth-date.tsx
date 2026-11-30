import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Chip, Text, TextField } from '@/components/ui';
import { ageOn, useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { chipGridCell, ChipRow } from '@/dev/demo/Group';
import { spacing } from '@/theme/tokens';

// Screen 2a: month + year only (decision G2a). Under 13 → block; 13–17 → guardian (G2b).
// The real check runs server-side; this screen only collects the answer.
export default function BirthDate() {
  const { profile, update } = useDemo();
  const [month, setMonth] = useState<number | null>(profile.birthMonth);
  const [year, setYear] = useState(profile.birthYear ? String(profile.birthYear) : '');
  const monthNames = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) =>
        new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(2026, i, 1)),
      ),
    [],
  );

  const thisYear = new Date().getFullYear();
  const y = Number(year);
  const yearOk = /^\d{4}$/.test(year) && y > thisYear - 110 && y <= thisYear;

  return (
    <DemoScreen
      title="When were you born?"
      footer={
        <Button
          label="Continue"
          disabled={!month || !yearOk}
          onPress={() => {
            update({ birthMonth: month, birthYear: y });
            const age = ageOn(new Date(), y, month!);
            router.push(
              age < 13
                ? '/_dev/demo/blocked'
                : age < 18
                  ? '/_dev/demo/guardian'
                  : '/_dev/demo/terms',
            );
          }}
        />
      }
    >
      <Text variant="body" color="textSecondary">
        Month and year only. We ask because climbers under 18 need a guardian&apos;s OK, and we
        never show it on your profile.
      </Text>
      <View style={styles.group}>
        <Text variant="subhead" color="textSecondary">
          Month
        </Text>
        <ChipRow label="Birth month" single>
          {monthNames.map((name, i) => (
            <Chip
              key={name}
              label={name}
              selected={month === i + 1}
              onToggle={() => setMonth(i + 1)}
              single
              style={chipGridCell}
            />
          ))}
        </ChipRow>
      </View>
      <TextField
        label="Year"
        value={year}
        onChangeText={(t) => setYear(t.replace(/\D/g, '').slice(0, 4))}
        numeric
        placeholder="1998"
        autoComplete="birthdate-year"
        error={year.length === 4 && !yearOk ? 'Enter the year you were born' : undefined}
      />
      <Text variant="footnote" color="textSecondary">
        Demo tip: try a year from the last 12 years to see the under-13 screen, or 15 years ago for
        the guardian step.
      </Text>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
});
