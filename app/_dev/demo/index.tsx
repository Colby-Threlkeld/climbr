import { router, type Href } from 'expo-router';

import { Button, ListRow, ListSection, Text } from '@/components/ui';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { useDemo } from '@/dev/demo/DemoContext';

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
    note: 'The climb: one question per move, 11 moves to the top',
    screens: [
      { label: 'Start at the bottom', href: '/_dev/demo/onboarding' },
      { label: 'Jump to: grade (move 4)', href: '/_dev/demo/onboarding?step=3' },
      { label: 'Jump to: last move', href: '/_dev/demo/onboarding?step=10' },
      { label: 'Topped out', href: '/_dev/demo/onboarding?step=11' },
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
      subtitle="Cruxshot · dev only"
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
        Every Phase 1 screen with sample data: no camera, AI or account yet. On AI screens, the
        options button at the top shows loading, low confidence, error and empty.
      </Text>
      {sections.map((s) => (
        <ListSection key={s.title} header={s.title} footer={s.note}>
          {s.screens.map((screen) => (
            <ListRow
              key={screen.label}
              label={screen.label}
              accessibilityLabel={`Open ${screen.label}`}
              link="internal"
              onPress={() => router.push(screen.href)}
            />
          ))}
        </ListSection>
      ))}
    </DemoScreen>
  );
}
