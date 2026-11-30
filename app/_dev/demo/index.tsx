import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Card, PressableScale, Text } from '@/components/ui';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { useDemo } from '@/dev/demo/DemoContext';
import { borderWidth, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Demo hub: start the full journey from Welcome, or jump straight to any screen.
const sections: { title: string; note: string; screens: { label: string; href: Href }[] }[] = [
  {
    title: 'Sign up',
    note: 'Welcome, email code, age gate, terms',
    screens: [
      { label: 'Welcome', href: '/_dev/demo/welcome' },
      { label: 'Sign in', href: '/_dev/demo/sign-in' },
      { label: 'Birth date', href: '/_dev/demo/birth-date' },
      { label: 'Guardian email (13–17)', href: '/_dev/demo/guardian' },
      { label: 'Under 13 block', href: '/_dev/demo/blocked' },
      { label: 'Terms', href: '/_dev/demo/terms' },
    ],
  },
  {
    title: 'Onboarding',
    note: '4 short screens, everything editable later',
    screens: [
      { label: '① Body', href: '/_dev/demo/onboarding/body' },
      { label: '② Level', href: '/_dev/demo/onboarding/level' },
      { label: '③ Style', href: '/_dev/demo/onboarding/style' },
      { label: '④ Optional', href: '/_dev/demo/onboarding/optional' },
    ],
  },
  {
    title: 'App',
    note: 'Tabs: Home, Capture, Profile',
    screens: [
      { label: 'Home', href: '/_dev/demo/home' },
      { label: 'Capture', href: '/_dev/demo/capture' },
      { label: 'Profile', href: '/_dev/demo/profile' },
    ],
  },
  {
    title: 'Route Reader',
    note: 'Photo → holds → suggested beta',
    screens: [
      { label: 'Holds detected', href: '/_dev/demo/route/holds' },
      { label: 'Suggested beta', href: '/_dev/demo/route/beta' },
    ],
  },
  {
    title: 'Technique Review',
    note: 'Video → key moments → ghost',
    screens: [
      { label: 'Trim & link', href: '/_dev/demo/review/trim' },
      { label: 'Processing', href: '/_dev/demo/review/processing' },
      { label: 'Results', href: '/_dev/demo/review/results' },
    ],
  },
];

export default function DemoHub() {
  const { reset } = useDemo();
  return (
    <DemoScreen
      title="Product demo"
      eyebrow="Cruxshot · dev only"
      footer={
        <Button
          label="Start from Welcome"
          onPress={() => {
            reset();
            router.push('/_dev/demo/welcome');
          }}
        />
      }
    >
      <Text variant="body" color="textSecondary">
        Every Phase 1 screen with sample data: no camera, AI or account yet. AI screens have a
        Preview state switch so you can see loading, low confidence, error and empty.
      </Text>
      {sections.map((s) => (
        <Card key={s.title} style={styles.card}>
          <View style={styles.cardHead}>
            <Text variant="title2" role="heading" aria-level={2}>
              {s.title}
            </Text>
            <Text variant="subhead" color="textSecondary">
              {s.note}
            </Text>
          </View>
          <View>
            {s.screens.map((screen, i) => (
              <Row key={screen.label} label={screen.label} href={screen.href} first={i === 0} />
            ))}
          </View>
        </Card>
      ))}
    </DemoScreen>
  );
}

function Row({ label, href, first }: { label: string; href: Href; first: boolean }) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={`Open ${label}`}
      onPress={() => router.push(href)}
      style={[
        styles.row,
        !first && { borderTopWidth: borderWidth.hairline, borderColor: colors.hairline },
      ]}
    >
      <Text variant="body">{label}</Text>
      <Text variant="body" color="textSecondary" aria-hidden>
        ›
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  cardHead: { gap: spacing.xxs },
  row: {
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
