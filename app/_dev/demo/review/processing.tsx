import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui';
import { ErrorPanel, LoadingPanel, StatePicker, useAiState } from '@/dev/demo/AiStates';
import { climberCrop, climberPose, moments } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { MomentTimeline } from '@/dev/demo/MomentTimeline';
import { Skeleton, WallPhoto } from '@/dev/demo/Overlays';
import { spacing } from '@/theme/tokens';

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
            hint="About a minute. We'll tell you when it's ready."
            preview={(done) => <SoFar done={done} />}
            onDone={() => router.replace('/_dev/demo/review/results')}
          />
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

// The video, gaining each piece as its stage finishes and never before: the tracked climber,
// then the key moments.
function SoFar({ done }: { done: number }) {
  const tracked = done > stages.findIndex((s) => s.key === 'pose');
  const found = done > stages.findIndex((s) => s.key === 'moments');
  return (
    <View style={styles.soFar}>
      <WallPhoto
        crop={climberCrop}
        label={tracked ? 'Your video, with your movement tracked' : 'Your video'}
      >
        {tracked ? <Skeleton pose={climberPose} /> : null}
      </WallPhoto>
      <MomentTimeline count={found ? moments.length : 0} />
    </View>
  );
}

const styles = StyleSheet.create({ soFar: { gap: spacing.xs } });
