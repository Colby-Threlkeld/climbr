import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Chip, Material, Text, useToast } from '@/components/ui';
import {
  EmptyPanel,
  ErrorPanel,
  LoadingPanel,
  LowConfidencePanel,
  StatePicker,
  useAiState,
} from '@/dev/demo/AiStates';
import { crewAllowed } from '@/dev/demo/crew/state';
import { climberCrop, climberPose, drill, moments, wentWell, type Moment } from '@/dev/demo/data';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { formatTimestamp } from '@/dev/demo/format';
import { ChipRow, Group } from '@/dev/demo/Group';
import { MomentTimeline } from '@/dev/demo/MomentTimeline';
import { Skeleton, WallPhoto } from '@/dev/demo/Overlays';
import { borderWidth, overlay, radii, size, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const stages = [
  { key: 'pose', label: 'Tracking your movement' },
  { key: 'feedback', label: 'Writing your feedback' },
] as const;

// Screen 14: what went well first, then at most 3 key moments (no technique scores: a number
// out of 100 read as a rating of you, Dec 2026) with "Show me" ghost, one drill, thumbs up/down per point (rule 8, technique-review.md).
export default function Results() {
  const [state, setState] = useAiState('ready');
  const { age } = useDemo();
  const retake = () => router.replace('/_dev/demo/capture');

  return (
    <DemoScreen
      title="Your climb"
      subtitle="Yellow problem · V4"
      headerRight={<StatePicker value={state} onChange={setState} />}
    >
      {state === 'loading' ? (
        <LoadingPanel stages={stages} hint="Almost there." onDone={() => setState('ready')} />
      ) : null}
      {state === 'low' ? (
        <LowConfidencePanel
          message="We lost track of you halfway up. Try filming from further back so your whole body stays in frame?"
          primary={{ label: 'Film again', onPress: retake }}
          secondary={{ label: 'See partial feedback', onPress: () => setState('ready') }}
        />
      ) : null}
      {state === 'error' ? (
        <ErrorPanel
          message="We couldn't finish this review. It won't count against anything; try again in a moment."
          onRetry={() => setState('loading')}
        />
      ) : null}
      {state === 'empty' ? (
        <EmptyPanel
          icon="videocam-off-outline"
          title="No climber found"
          message="We couldn't spot anyone climbing in this video. Make sure you're in frame from the first move."
          action={{ label: 'Film again', onPress: retake }}
        />
      ) : null}
      {state === 'ready' ? <Review /> : null}
      {/* Opens New post with the clip, title, gym and grade. Nothing is shared until they tap Share. */}
      {state === 'ready' && crewAllowed(age) ? (
        <Button
          label="Share this climb"
          variant="secondary"
          onPress={() => router.push('/_dev/demo/crew/new?from=review')}
        />
      ) : null}
    </DemoScreen>
  );
}

function Review() {
  const [skeleton, setSkeleton] = useState(true);
  const [shown, setShown] = useState<Moment | null>(null);

  return (
    <>
      <View style={styles.videoGroup}>
        <Comparison moment={shown} skeleton={skeleton} />
        <MomentTimeline
          count={moments.length}
          active={shown ? moments.indexOf(shown) : null}
          onPick={(i) => setShown(shown === moments[i] ? null : moments[i])}
        />
        <View style={styles.videoBar}>
          <Chip label="Skeleton" selected={skeleton} onToggle={setSkeleton} />
          {shown ? <Legend /> : null}
        </View>
      </View>

      {/* Positive first: coaching that's only criticism makes people quit. */}
      <Group title="What went well">
        <Card>
          <Text variant="body">{wentWell}</Text>
        </Card>
      </Group>

      <Group title="3 things to try">
        {moments.map((m, i) => (
          <MomentCard key={m.id} number={i + 1} moment={m} />
        ))}
      </Group>

      <Group title="Drill for next session">
        <Card style={styles.card}>
          <Text variant="headline">{drill.title}</Text>
          <Text variant="body" color="textSecondary">
            {drill.detail}
          </Text>
        </Card>
      </Group>
    </>
  );
}

// One frame with the climber's pose in white. With a moment, a blue ghost starts in that pose
// and moves into the suggested one.
function Comparison({ moment, skeleton = true }: { moment: Moment | null; skeleton?: boolean }) {
  return (
    <WallPhoto
      crop={climberCrop}
      badge={
        <Material variant="regular" style={styles.time}>
          <Text variant="numeric">{formatTimestamp(moment?.at ?? 0)}</Text>
        </Material>
      }
      label={
        moment
          ? `Video at ${formatTimestamp(moment.at)}, your pose in white and the suggested position in blue`
          : `Your climbing video${skeleton ? ' with your movement drawn on it' : ''}`
      }
    >
      {skeleton || moment ? <Skeleton pose={climberPose} /> : null}
      {moment ? <Skeleton key={moment.id} pose={moment.ghost} from={climberPose} ghost /> : null}
    </WallPhoto>
  );
}

// The swatches use the overlay's own colors, so they match what's on the photo.
function Legend() {
  return (
    <View
      style={styles.legend}
      accessible
      aria-label="Legend: white is you, the blue ghost is the suggested position"
    >
      <View aria-hidden style={[styles.swatch, { backgroundColor: overlay.skeleton.color }]} />
      <Text variant="footnote" color="textSecondary">
        You
      </Text>
      <View aria-hidden style={[styles.swatch, { backgroundColor: overlay.ghost.color }]} />
      <Text variant="footnote" color="textSecondary">
        Suggested
      </Text>
    </View>
  );
}

// "Show me" opens the comparison inside the card, because by the time you get down here the
// video at the top is off screen.
function MomentCard({ moment, number }: { moment: Moment; number: number }) {
  const { colors } = useTheme();
  const toast = useToast();
  const [active, setActive] = useState(false);
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  return (
    <Card style={styles.card}>
      <View style={styles.momentHead}>
        {/* The same number as its dot on the timeline. */}
        <View aria-hidden style={[styles.number, { backgroundColor: colors.accent }]}>
          <Text variant="headline" dense color="onAccent">
            {number}
          </Text>
        </View>
        <Text variant="headline" style={styles.momentTitle}>
          {moment.title}
        </Text>
        <Text variant="numeric" color="textSecondary">
          {formatTimestamp(moment.at)}
        </Text>
      </View>
      <Text variant="body" color="textSecondary">
        {moment.detail}
      </Text>
      {active ? (
        <View style={styles.videoGroup}>
          <Comparison moment={moment} />
          <Legend />
        </View>
      ) : null}
      <View style={styles.momentActions}>
        <Button
          label={active ? 'Hide' : 'Show me'}
          variant="secondary"
          compact
          accessibilityLabel={
            active ? `Hide the suggested position for ${moment.title}` : `Show me: ${moment.title}`
          }
          onPress={() => setActive(!active)}
        />
        <ChipRow label="Was this right?" single>
          <Chip
            label="This was right"
            single
            icon="thumbs-up-outline"
            iconSelected="thumbs-up"
            selected={vote === 'up'}
            onToggle={() => {
              setVote('up');
              toast({ message: 'Thanks for the feedback.', tone: 'success' });
            }}
          />
          <Chip
            label="This was wrong"
            single
            icon="thumbs-down-outline"
            iconSelected="thumbs-down"
            selected={vote === 'down'}
            onToggle={() => {
              setVote('down');
              toast({ message: "Thanks. We'll use it to improve.", tone: 'success' });
            }}
          />
        </ChipRow>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  videoGroup: { gap: spacing.sm },
  videoBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  time: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  legend: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  swatch: {
    width: spacing.sm,
    height: spacing.sm,
    borderRadius: radii.full,
    borderWidth: borderWidth.hairline,
    borderColor: overlay.outline,
  },
  number: {
    width: size.betaDot,
    height: size.betaDot,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
  },
  card: { gap: spacing.xs },
  momentHead: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  momentTitle: { flex: 1 },
  momentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
});
