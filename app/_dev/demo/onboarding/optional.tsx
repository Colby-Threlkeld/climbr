import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Button, Card, Chip, ProgressSteps, Text, TextField } from '@/components/ui';
import { useDemo } from '@/dev/demo/DemoContext';
import { injuryOptions } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { ChipRow, Group } from '@/dev/demo/Group';
import { spacing } from '@/theme/tokens';

// Onboarding ④: injuries with a clear "why we ask", the one-time injury disclaimer, and the
// training-data opt-in, which is hidden for under-18s (rule 9, enforced server-side too).
export default function Optional() {
  const { profile, update, age } = useDemo();
  const minor = age !== null && age < 18;

  return (
    <DemoScreen
      title="Anything to work around?"
      eyebrow="Step 4 of 4 · optional"
      footer={
        <Button
          label="Finish"
          disabled={!profile.disclaimerAccepted}
          onPress={() => router.replace('/_dev/demo/home')}
        />
      }
    >
      <ProgressSteps variant="bar" total={4} current={4} accessibilityLabel="Onboarding" />
      <Group
        title="Injuries or limitations"
        note="So we never suggest moves that load an injury, like deep drop-knees on a sore knee. Only used for your suggestions."
      >
        <ChipRow label="Injuries">
          {injuryOptions.map((o) => (
            <Chip
              key={o}
              label={o}
              selected={profile.injuries.includes(o)}
              onToggle={(on) =>
                update({
                  injuries: on ? [...profile.injuries, o] : profile.injuries.filter((x) => x !== o),
                })
              }
            />
          ))}
        </ChipRow>
        <TextField
          label="Anything else? (optional)"
          value={profile.injuryNote}
          onChangeText={(injuryNote) => update({ injuryNote })}
          placeholder="e.g. healing A2 pulley, left ring finger…"
          autoComplete="off"
          multiline
        />
      </Group>

      <Card style={styles.card}>
        <Text variant="headline">Before you climb</Text>
        <Text variant="body" color="textSecondary">
          Climbing has risk. Suggestions are guidance, not guarantees. Climb within your limits.
        </Text>
        <Chip
          label="I understand"
          selected={profile.disclaimerAccepted}
          onToggle={(disclaimerAccepted) => update({ disclaimerAccepted })}
        />
      </Card>

      {minor ? null : (
        <Group
          title="Help improve Cruxshot"
          note="Let us use your photos and videos to train our models. Off unless you turn it on, and you can change it any time."
        >
          <Chip
            label="Use my uploads for training"
            selected={profile.trainingOptIn}
            onToggle={(trainingOptIn) => update({ trainingOptIn })}
          />
        </Group>
      )}
    </DemoScreen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.sm } });
