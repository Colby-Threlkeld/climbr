import { router } from 'expo-router';
import { useState } from 'react';

import { Button, ListRow, ListSection, Text, TextField, useToast } from '@/components/ui';
import { DemoScreen } from '@/dev/demo/DemoScreen';

// Screen 2b (13–17 only): send a consent link. Until it's confirmed the account is limited:
// onboarding and browsing work, uploads don't (decision G2c, enforced server-side).
export default function Guardian() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [leftEmail, setLeftEmail] = useState(false);
  const ok = /^\S+@\S+\.\S+$/.test(email.trim());
  return (
    <DemoScreen
      pinned
      title="Ask a parent or guardian"
      footer={
        ok ? (
          <Button
            label="Send consent link"
            onPress={() => {
              toast({ message: `Consent link sent to ${email.trim()}.`, tone: 'success' });
              router.push('/_dev/demo/terms');
            }}
          />
        ) : undefined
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
        email
        onBlur={() => setLeftEmail(true)}
        placeholder="parent@example.com"
        error={leftEmail && email && !ok ? 'Enter an email like parent@example.com' : undefined}
      />
      {/* The words carry allowed/locked too: the icons are hidden from screen readers. */}
      <ListSection header="Until they confirm">
        <ListRow
          icon="checkmark"
          iconColor="green"
          label="Finish setting up your profile"
          detail="Available now"
        />
        <ListRow
          icon="checkmark"
          iconColor="green"
          label="Look around the app"
          detail="Available now"
        />
        <ListRow
          icon="lock-closed"
          iconColor="gray"
          label="Upload wall photos or videos"
          detail="Locked until they confirm"
        />
      </ListSection>
    </DemoScreen>
  );
}
