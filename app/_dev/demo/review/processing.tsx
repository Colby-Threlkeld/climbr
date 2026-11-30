import { router } from 'expo-router';

import { Button, Text } from '@/components/ui';
import { ErrorPanel, LoadingPanel, StatePicker, useAiState } from '@/dev/demo/AiStates';
import { DemoScreen } from '@/dev/demo/DemoScreen';

const stages = [
  { key: 'upload', label: 'Uploading video' },
  { key: 'pose', label: 'Tracking your movement' },
  { key: 'moments', label: 'Finding key moments' },
  { key: 'feedback', label: 'Writing your feedback' },
] as const;

// Screen 13: live stage progress (rule 11). The climber can leave; an in-app notice says when
// it's ready (push is Phase 2, C8).
export default function Processing() {
  const [state, setState] = useAiState('loading');
  return (
    <DemoScreen
      title="Analyzing your climb"
      subtitle="Technique Review"
      headerRight={<StatePicker value={state} onChange={setState} states={['loading', 'error']} />}
      footer={
        <Button
          label="Keep climbing"
          variant="secondary"
          onPress={() => router.replace('/_dev/demo/home')}
        />
      }
    >
      {state === 'loading' ? (
        <>
          <LoadingPanel
            stages={stages}
            hint="Usually about a minute."
            onDone={() => router.replace('/_dev/demo/review/results')}
          />
          <Text variant="body" color="textSecondary">
            We&apos;ll let you know when it&apos;s ready, so go try your next problem.
          </Text>
        </>
      ) : (
        <ErrorPanel
          message="The upload stopped partway. Your video is still on this phone, so nothing is lost."
          onRetry={() => setState('loading')}
        />
      )}
    </DemoScreen>
  );
}
