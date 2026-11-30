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
import { climberPose, drill, moments, pillars, wentWell, type Moment } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { formatTimestamp } from '@/dev/demo/format';
import { ChipRow, Group } from '@/dev/demo/Group';
import { Skeleton, WallPhoto } from '@/dev/demo/Overlays';
import { borderWidth, overlay, radii, size, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const stages = [
  { key: 'pose', label: 'Tracking your movement' },
  { key: 'feedback', label: 'Writing your feedback' },
] as const;

// Screen 14: what went well first, pillar bars (never one overall grade), at most 3 key
// moments with "Show me" ghost, one drill, 👍/👎 per point (rule 8, technique-review.md).
export default function Results() {
  const [state, setState] = useAiState('ready');
  const retake = () => router.replace('/_dev/demo/capture');

  return (
    <DemoScreen title="Your climb" eyebrow="Technique Review · yellow V4">
      <StatePicker value={state} onChange={setState} />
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
          title="No climber found"
          message="We couldn't spot anyone climbing in this video. Make sure you're in frame from the first move."
          action={{ label: 'Film again', onPress: retake }}
        />
      ) : null}
      {state === 'ready' ? <Review /> : null}
    </DemoScreen>
  );
}

function Review() {
  const [skeleton, setSkeleton] = useState(true);
  const [shown, setShown] = useState<Moment | null>(null);

  return (
    <>
      <View style={styles.videoGroup}>
        <WallPhoto
          label={
            shown
              ? `Video at ${formatTimestamp(shown.at)}, your pose in white and the suggested position in orange`
              : 'Your climbing video with a skeleton overlay'
          }
        >
          {skeleton || shown ? <Skeleton pose={climberPose} /> : null}
          {shown ? <Skeleton key={shown.id} pose={shown.ghost} ghost /> : null}
          <Material variant="regular" style={styles.time}>
            <Text variant="numeric">{formatTimestamp(shown?.at ?? 0)}</Text>
          </Material>
        </WallPhoto>
        <View style={styles.videoBar}>
          <Chip label="Skeleton" selected={skeleton} onToggle={setSkeleton} />
          {shown ? (
            <View
              style={styles.legend}
              accessible
              aria-label="Legend: white is you, orange ghost is the suggested position"
            >
              {/* Swatches use the overlay's own colors, so they match what's on the photo. */}
              <View
                aria-hidden
                style={[styles.swatch, { backgroundColor: overlay.skeleton.color }]}
              />
              <Text variant="footnote" color="textSecondary">
                You
              </Text>
              <View aria-hidden style={[styles.swatch, { backgroundColor: overlay.ghost.color }]} />
              <Text variant="footnote" color="textSecondary">
                Better
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Positive first: coaching that's only criticism makes people quit. */}
      <Card style={styles.card}>
        <Text variant="footnote" color="textSecondary">
          What went well
        </Text>
        <Text variant="headline">{wentWell}</Text>
      </Card>

      <Group title="Technique" note="Scored from your movement, 0–100. Not a grade on you.">
        <Card style={styles.card}>
          {pillars.map((p) => (
            <PillarBar key={p.key} label={p.label} score={p.score} />
          ))}
        </Card>
      </Group>

      <Group title="3 things to try">
        {moments.map((m, i) => (
          <MomentCard
            key={m.id}
            index={i + 1}
            moment={m}
            active={shown?.id === m.id}
            onShow={() => setShown(shown?.id === m.id ? null : m)}
          />
        ))}
      </Group>

      <Card style={styles.card}>
        <Text variant="footnote" color="textSecondary">
          Drill for next session
        </Text>
        <Text variant="title2">{drill.title}</Text>
        <Text variant="body" color="textSecondary">
          {drill.detail}
        </Text>
      </Card>
    </>
  );
}

function PillarBar({ label, score }: { label: string; score: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={styles.pillar}
      accessible
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={score}
    >
      <View style={styles.pillarHead}>
        <Text variant="subhead">{label}</Text>
        <Text variant="numeric">{score}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
        {/* Ink, not orange: these are data, and orange is reserved for actions. */}
        <View style={[styles.fill, { width: `${score}%`, backgroundColor: colors.textPrimary }]} />
      </View>
    </View>
  );
}

function MomentCard({
  index,
  moment,
  active,
  onShow,
}: {
  index: number;
  moment: Moment;
  active: boolean;
  onShow: () => void;
}) {
  const toast = useToast();
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  return (
    <Card style={styles.card}>
      <Text variant="footnote" color="textSecondary">
        {index} · at {formatTimestamp(moment.at)}
      </Text>
      <Text variant="headline">{moment.title}</Text>
      <Text variant="body" color="textSecondary">
        {moment.detail}
      </Text>
      <View style={styles.momentActions}>
        <Button
          label={active ? 'Hide' : 'Show me'}
          variant="secondary"
          compact
          accessibilityLabel={
            active ? `Hide the suggested position for ${moment.title}` : `Show me: ${moment.title}`
          }
          onPress={onShow}
        />
        <ChipRow label="Was this right?">
          <Chip
            label="👍"
            accessibilityLabel="This was right"
            selected={vote === 'up'}
            onToggle={() => {
              setVote('up');
              toast({ message: 'Thanks for the feedback.', tone: 'success' });
            }}
          />
          <Chip
            label="👎"
            accessibilityLabel="This was wrong"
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
  card: { gap: spacing.xs },
  pillar: { gap: spacing.xxs },
  pillarHead: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: size.pillarBar, borderRadius: radii.full, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radii.full },
  momentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
});
