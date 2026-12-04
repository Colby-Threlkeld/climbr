import { router, type Href } from 'expo-router';

import { Button, ListRow, ListSection, Text } from '@/components/ui';
import { useCrew } from '@/dev/demo/crew/CrewContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { useDemo } from '@/dev/demo/DemoContext';
import { climbSteps } from '@/dev/demo/climb/questions';

// Worked out, so adding a question never leaves these pointing at the wrong screen.
const stepOf = (key: string) => climbSteps.findIndex((s) => s.key === key);
const CLIMB_STEP = climbSteps.length;

// Demo hub: start the full journey from Welcome, or jump straight to any screen.
const sections: { title: string; note: string; screens: { label: string; href: Href }[] }[] = [
  {
    title: 'Sign up',
    note: 'Welcome, sign in, age gate, terms',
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
    note: 'The questions, then a climb past your answers, then your report',
    screens: [
      { label: 'From the first question', href: '/_dev/demo/onboarding' },
      { label: 'Jump to: hardest grade', href: `/_dev/demo/onboarding?step=${stepOf('grade')}` },
      { label: 'Jump to: the climb', href: `/_dev/demo/onboarding?step=${CLIMB_STEP}` },
      { label: 'Report', href: `/_dev/demo/onboarding?step=${CLIMB_STEP + 1}` },
    ],
  },
  {
    title: 'App',
    note: 'Tabs: Home, Crew, Capture, Profile',
    screens: [
      { label: 'Home', href: '/_dev/demo/home' },
      { label: 'Crew', href: '/_dev/demo/crew' },
      { label: 'Capture', href: '/_dev/demo/capture' },
      { label: 'Profile', href: '/_dev/demo/profile' },
    ],
  },
  {
    title: 'Crew',
    note: 'A concept, not in Phase 1. Adults only, approved followers only.',
    screens: [
      { label: 'New post', href: '/_dev/demo/crew/new' },
      { label: 'Post and comments', href: '/_dev/demo/crew/post/p1' },
      { label: 'Find climbers', href: '/_dev/demo/crew/people' },
      { label: 'Follow requests', href: '/_dev/demo/crew/people?show=requests' },
      { label: 'Climber you follow', href: '/_dev/demo/crew/climber/maya' },
      { label: 'Private climber', href: '/_dev/demo/crew/climber/priya' },
      { label: 'Hidden post', href: '/_dev/demo/crew/post/p6' },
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
  const { dispatch } = useCrew();
  return (
    <DemoScreen
      title="Product demo"
      subtitle="Cruxshot · dev only"
      footer={
        <Button
          label="Start from Welcome"
          onPress={() => {
            reset();
            dispatch({ type: 'reset' });
            router.push('/_dev/demo/welcome');
          }}
        />
      }
    >
      <Text variant="body" color="textSecondary">
        Every Phase 1 screen, plus the Crew concept, with sample data: no camera, AI or account yet.
        On AI screens, the options button at the top shows loading, low confidence, error and empty.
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
