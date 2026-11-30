import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Text, TextField, useToast } from '@/components/ui';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { spacing } from '@/theme/tokens';

// Screen 2: email → 6-digit code. In the demo any well-formed email and any 6 digits work.
export default function SignIn() {
  const { profile, update } = useDemo();
  const toast = useToast();
  const [email, setEmail] = useState(profile.email);
  // Only flag a bad email after they leave the field, never while they're still typing it.
  const [leftEmail, setLeftEmail] = useState(false);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [sending, setSending] = useState(false);

  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const codeOk = /^\d{6}$/.test(code);

  return (
    <DemoScreen
      title={sent ? 'Check your email' : 'Sign in'}
      footer={
        sent ? (
          <>
            <Button
              label="Continue"
              disabled={!codeOk}
              onPress={() => router.push('/_dev/demo/birth-date')}
            />
            <Button
              label="Send a new code"
              variant="ghost"
              onPress={() => toast({ message: 'New code sent (demo).', tone: 'info' })}
            />
          </>
        ) : (
          <Button
            label="Email me a code"
            disabled={!emailOk}
            loading={sending}
            onPress={() => {
              setSending(true);
              update({ email: email.trim() });
              // Pretend network round-trip so the loading state is visible.
              setTimeout(() => {
                setSending(false);
                setSent(true);
              }, 700);
            }}
          />
        )
      }
    >
      {sent ? (
        <View style={styles.group}>
          <Text variant="body" color="textSecondary">
            We sent a 6-digit code to {email.trim()}. It expires in 10 minutes.
          </Text>
          <TextField
            label="6-digit code"
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
            numeric
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            placeholder="123456"
            maxLength={6}
          />
        </View>
      ) : (
        <View style={styles.group}>
          <Text variant="body" color="textSecondary">
            No password. We email you a code each time you sign in.
          </Text>
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoComplete="email"
            textContentType="emailAddress"
            email
            onBlur={() => setLeftEmail(true)}
            placeholder="you@example.com"
            error={
              leftEmail && email && !emailOk ? 'Enter an email like you@example.com' : undefined
            }
          />
        </View>
      )}
    </DemoScreen>
  );
}

const styles = StyleSheet.create({ group: { gap: spacing.md } });
