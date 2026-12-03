import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Text, TextField, useToast } from '@/components/ui';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { RankCard } from '@/dev/demo/climb/RankCard';
import { SignInButtons, type Provider } from '@/dev/demo/SignInButtons';
import { borderWidth, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Redesigned Dec 2026: a fan of grade cards and one welcoming line on top, the three one-tap
// buttons, and email folded behind its own button, like Strava's and Duolingo's sign-up.
// Screen 2: Apple, Google or Facebook (UI only, D19), or email → 6-digit code. In the demo every
// button works, and so do any well-formed email and any 6 digits. Nothing is sent anywhere.
export default function SignIn() {
  const { colors } = useTheme();
  const { profile, update } = useDemo();
  const toast = useToast();
  const [email, setEmail] = useState(profile.email);
  // Only flag a bad email after they leave the field, never while they're still typing it.
  const [leftEmail, setLeftEmail] = useState(false);
  const [sent, setSent] = useState(false);
  const [useEmail, setUseEmail] = useState(profile.email !== '');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState<Provider | 'email' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current); // left before it finished
    },
    [],
  );

  // Pretend network round-trip, so the loading state is visible.
  const pretend = (what: Provider | 'email', done: () => void) => {
    setBusy(what);
    timer.current = setTimeout(() => {
      setBusy(null);
      done();
    }, 700);
  };

  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const codeOk = /^\d{6}$/.test(code);

  return (
    <DemoScreen
      pinned
      title={sent ? 'Check your email' : undefined}
      footer={
        sent ? (
          <>
            {codeOk ? (
              <Button label="Continue" onPress={() => router.push('/_dev/demo/birth-date')} />
            ) : null}
            <Button
              label="Send a new code"
              variant="secondary"
              onPress={() => toast({ message: 'New code sent (demo).', tone: 'info' })}
            />
          </>
        ) : emailOk ? (
          <Button
            label="Email me a code"
            disabled={busy !== null && busy !== 'email'}
            loading={busy === 'email'}
            onPress={() => {
              update({ email: email.trim() });
              pretend('email', () => setSent(true));
            }}
          />
        ) : undefined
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
          {/* A fan of grade cards: the first thing they'll unlock, and the brand in one look. */}
          <View style={styles.hero} aria-hidden>
            {FAN.map((c) => (
              <RankCard
                key={c.grade}
                grade={c.grade}
                width={c.w}
                height={c.h}
                style={[
                  styles.fanCard,
                  {
                    transform: [{ translateX: c.x }, { translateY: c.y }, { rotate: `${c.r}deg` }],
                    zIndex: c.z,
                  },
                ]}
              />
            ))}
          </View>
          <View style={styles.intro}>
            <Text variant="largeTitle" role="heading" aria-level={1} style={styles.center}>
              Save your climbs
            </Text>
            <Text variant="body" color="textSecondary" style={styles.center}>
              One account for your beta, your reviews and every grade you send.
            </Text>
          </View>
          <SignInButtons
            busy={busy === 'email' ? null : busy}
            disabled={busy !== null}
            onPick={(provider) => pretend(provider, () => router.push('/_dev/demo/birth-date'))}
          />
          <View style={styles.or}>
            <View style={[styles.rule, { backgroundColor: colors.controlEdge }]} />
            <Text variant="subhead" color="textSecondary">
              or
            </Text>
            <View style={[styles.rule, { backgroundColor: colors.controlEdge }]} />
          </View>
          {/* Email stays folded until it's wanted, so the page leads with one-tap sign-in. */}
          {useEmail ? (
            <>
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
              <Text variant="footnote" color="textSecondary">
                No password. We email you a code each time you sign in.
              </Text>
            </>
          ) : (
            <Button
              label="Continue with email"
              icon="mail-outline"
              variant="secondary"
              onPress={() => setUseEmail(true)}
            />
          )}
          <Text variant="caption" color="textSecondary" style={styles.center}>
            By continuing you agree to the Terms and Privacy Policy.
          </Text>
        </View>
      )}
    </DemoScreen>
  );
}

// The fanned cards (px, degrees): middle one up front, the others tucked behind.
const FAN = [
  { grade: 'V2', w: 100, h: 160, x: -84, y: 16, r: -12, z: 1 },
  { grade: 'V8', w: 100, h: 160, x: 84, y: 16, r: 12, z: 1 },
  { grade: 'V5', w: 116, h: 180, x: 0, y: 0, r: 0, z: 2 },
] as const;

const styles = StyleSheet.create({
  group: { gap: spacing.md },
  hero: { height: 210, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm },
  fanCard: { position: 'absolute' },
  intro: { gap: spacing.xs, marginBottom: spacing.sm },
  center: { textAlign: 'center' },
  or: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rule: { flex: 1, height: borderWidth.hairline },
});
