import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  Icon,
  ListRow,
  ListSection,
  Text,
  useToast,
  type IconName,
} from '@/components/ui';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { size, spacing } from '@/theme/tokens';

// Screen 2c: privacy policy + terms, then accept (records terms_accepted_at, G3a).
export default function Terms() {
  const toast = useToast();
  const [agreed, setAgreed] = useState(false);
  return (
    <DemoScreen
      pinned
      title="The short version"
      footer={
        agreed ? (
          <Button
            label="Accept and continue"
            onPress={() => router.push('/_dev/demo/onboarding')}
          />
        ) : undefined
      }
    >
      <Card style={styles.card}>
        <Point
          icon="body"
          text="Your height and wingspan personalize your beta. They never go to analytics or ads."
        />
        <Point
          icon="time"
          text="Videos are deleted after 30 days unless you choose to keep them."
        />
        <Point
          icon="shield-checkmark"
          text="Suggestions are guidance, not guarantees. Climb within your limits."
        />
      </Card>
      <ListSection>
        <ListRow
          label="Privacy policy"
          link="external"
          onPress={() => toast({ message: 'Opens the policy (demo).' })}
        />
        <ListRow
          label="Terms of use"
          link="external"
          onPress={() => toast({ message: 'Opens the terms (demo).' })}
        />
      </ListSection>
      <ListSection>
        <ListRow
          label="I agree to the privacy policy and terms"
          choice={{ role: 'checkbox', on: agreed }}
          onPress={() => setAgreed(!agreed)}
        />
      </ListSection>
    </DemoScreen>
  );
}

function Point({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={styles.point}>
      <View style={styles.glyph}>
        <Icon name={icon} size="md" tint />
      </View>
      <Text variant="body" style={styles.pointText}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  point: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  glyph: { width: size.rowIcon, alignItems: 'center' },
  pointText: { flex: 1 },
});
