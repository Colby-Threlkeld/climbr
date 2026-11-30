import { router } from 'expo-router';

import { Button, Text } from '@/components/ui';
import { EmptyPanel } from '@/dev/demo/AiStates';
import { DemoScreen } from '@/dev/demo/DemoScreen';

// Under 13: a friendly stop. No account data is kept beyond what enforces the block (G2a).
export default function Blocked() {
  return (
    <DemoScreen
      back={false}
      footer={
        <Button
          label="Back to demo"
          variant="secondary"
          onPress={() => router.replace('/_dev/demo')}
        />
      }
    >
      <Text variant="largeTitle" role="heading" aria-level={1}>
        Cruxshot is for climbers 13 and up
      </Text>
      <Text variant="body" color="textSecondary">
        Thanks for wanting to climb with us. We can&apos;t make an account for you yet, and we
        haven&apos;t kept any of your details. See you on the wall in a few years.
      </Text>
      <EmptyPanel
        icon="people-outline"
        title="Keep climbing"
        message="Your gym's coaches are the best people to ask for beta in the meantime."
      />
    </DemoScreen>
  );
}
