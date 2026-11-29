import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Text, TextField, useToast } from '@/components/ui';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { spacing } from '@/theme/tokens';

// Screen 2b (13–17 only): send a consent link. Until it's confirmed the account is limited:
// onboarding and browsing work, uploads don't (decision G2c, enforced server-side).
export default function Guardian() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const ok = /^\S+@\S+\.\S+$/.test(email.trim());
  return (
    <DemoScreen
      title="Ask a parent or guardian"
      footer={
        <Button
          label="Send consent link"
          disabled={!ok}
          onPress={() => {
            toast({ message: `Consent link sent to ${email.trim()}.`, tone: 'success' });
            router.push('/_dev/demo/terms');
          }}
        />
      }
    >
      <Text variant="body" color="textSecondary">
        Because you&apos;re under 18, a parent or guardian needs to say yes before you upload photos
        or videos.
      </Text>
      <TextField
        label="Their email"
        value={email}
        onChangeText={setEmail}
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        placeholder="parent@example.com"
      />
      <Card style={styles.card}>
        <Text variant="headline">Until they confirm</Text>
        <View style={styles.list}>
          <Text variant="subhead">✓ Finish setting up your profile</Text>
          <Text variant="subhead">✓ Look around the app</Text>
          <Text variant="subhead">✕ Upload wall photos or videos</Text>
        </View>
      </Card>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  list: { gap: spacing.xs },
});
