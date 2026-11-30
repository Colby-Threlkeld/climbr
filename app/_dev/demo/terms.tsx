import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Chip, PressableScale, Text, useToast } from '@/components/ui';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { borderWidth, radii, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Screen 2c: privacy policy + terms, then accept (records terms_accepted_at, G3a).
export default function Terms() {
  const toast = useToast();
  const [agreed, setAgreed] = useState(false);
  return (
    <DemoScreen
      title="The short version"
      footer={
        <Button
          label="Accept and continue"
          disabled={!agreed}
          onPress={() => router.push('/_dev/demo/onboarding/body')}
        />
      }
    >
      <Card style={styles.card}>
        <Point text="Your height and wingspan personalize your beta. They never go to analytics or ads." />
        <Point text="Videos are deleted after 30 days unless you choose to keep them." />
        <Point text="Suggestions are guidance, not guarantees. Climb within your limits." />
      </Card>
      <View>
        <LinkRow
          label="Privacy policy"
          onPress={() => toast({ message: 'Opens the policy (demo).' })}
          first
        />
        <LinkRow
          label="Terms of use"
          onPress={() => toast({ message: 'Opens the terms (demo).' })}
        />
      </View>
      <Chip
        label="I agree to the privacy policy and terms"
        selected={agreed}
        onToggle={setAgreed}
      />
    </DemoScreen>
  );
}

function Point({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.point}>
      <View aria-hidden style={[styles.bullet, { backgroundColor: colors.accent }]} />
      <Text variant="body" style={styles.pointText}>
        {text}
      </Text>
    </View>
  );
}

function LinkRow({
  label,
  onPress,
  first = false,
}: {
  label: string;
  onPress: () => void;
  first?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.row,
        !first && { borderTopWidth: borderWidth.hairline, borderColor: colors.hairline },
      ]}
    >
      <Text variant="body">{label}</Text>
      <Text variant="body" color="textSecondary" aria-hidden>
        ↗
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  point: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  bullet: {
    width: spacing.xs,
    height: spacing.xs,
    borderRadius: radii.full,
    marginTop: spacing.xs,
  },
  pointText: { flex: 1 },
  row: {
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
