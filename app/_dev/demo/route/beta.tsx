import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { BetaDots } from '@/components/overlay/BetaDots';
import {
  Button,
  Card,
  Chip,
  GradeBadge,
  Material,
  PressableScale,
  SegmentedControl,
  Text,
  useToast,
} from '@/components/ui';
import {
  EmptyPanel,
  ErrorPanel,
  LoadingPanel,
  LowConfidencePanel,
  StatePicker,
  useAiState,
} from '@/dev/demo/AiStates';
import { sequences, WALL_ASPECT, type Sequence } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { ChipRow, Group } from '@/dev/demo/Group';
import { WallPhoto } from '@/dev/demo/Overlays';
import { borderWidth, layout, motion, overlay, radii, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const stages = [
  { key: 'solve', label: 'Working out sequences' },
  { key: 'tips', label: 'Writing move tips' },
] as const;
const CARD_STRIDE = layout.maxContent / 2 + spacing.sm; // one move card plus its gap
const limbName = { LH: 'Left hand', RH: 'Right hand', LF: 'Left foot', RF: 'Right foot' } as const;

// Screen 10: suggested beta. Always "suggested", never "optimal" (rule 8).
export default function Beta() {
  const [state, setState] = useAiState('loading');
  const [seqKey, setSeqKey] = useState<Sequence['key']>('static');
  const seq = sequences.find((s) => s.key === seqKey)!;
  const retake = () => router.replace('/_dev/demo/capture');

  return (
    <DemoScreen
      title="Suggested beta"
      subtitle="Yellow problem"
      titleRight={<GradeBadge grade="V4" />}
      headerRight={<StatePicker value={state} onChange={setState} />}
      footer={
        state === 'ready' ? (
          <Button
            label="Try it, then film it"
            onPress={() => router.push('/_dev/demo/review/trim')}
          />
        ) : undefined
      }
    >
      {state === 'loading' ? (
        <>
          <WallPhoto label="Your wall photo; beta is being worked out" />
          <LoadingPanel
            stages={stages}
            hint="Holds first, then dots. Usually under 10 seconds."
            onDone={() => setState('ready')}
          />
        </>
      ) : null}
      {state === 'low' ? (
        <LowConfidencePanel
          message="Some holds were hard to see, so this beta may skip a hold you'd use. Check the dots before you try it."
          primary={{ label: 'Show it anyway', onPress: () => setState('ready') }}
          secondary={{ label: 'Retake photo', onPress: retake }}
        />
      ) : null}
      {state === 'error' ? (
        <ErrorPanel
          message="We couldn't work out a sequence this time. Your holds are saved, so trying again is quick."
          onRetry={() => setState('loading')}
        />
      ) : null}
      {state === 'empty' ? (
        <EmptyPanel
          icon="git-branch-outline"
          title="No sequence fits yet"
          message="We couldn't link the start and top holds with moves in your reach. Check the start and top holds, or add any we missed."
          action={{ label: 'Edit holds', onPress: () => router.back() }}
        />
      ) : null}

      {state === 'ready' ? (
        <>
          <SegmentedControl
            accessibilityLabel="Sequence"
            options={sequences.map((s) => ({ value: s.key, label: s.label }))}
            value={seqKey}
            onChange={setSeqKey}
          />
          <Text variant="subhead" color="textSecondary">
            {seq.blurb}
          </Text>
          {/* Remount per sequence so its dots land in order again. */}
          <Player key={seqKey} seq={seq} />
          <Rating />
        </>
      ) : null}
    </DemoScreen>
  );
}

function Player({ seq }: { seq: Sequence }) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const total = seq.moves.length;
  const [step, setStep] = useState(total); // start with the whole sequence shown
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<'0.5' | '1'>('1');

  // Auto-play one move per avatarMove ms (slower at 0.5×). Reduce Motion: step-through only.
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(
      () => {
        if (step >= total) setPlaying(false);
        else setStep(step + 1);
      },
      motion.avatarMove / Number(speed),
    );
    return () => clearTimeout(t);
  }, [playing, step, total, speed]);

  // Keep the current move's card in view. Skips the first render, so cards start at move 1.
  const cards = useRef<ComponentRef<typeof ScrollView>>(null);
  const settled = useRef(false);
  useEffect(() => {
    if (!settled.current) {
      settled.current = true;
      return;
    }
    cards.current?.scrollTo({ x: Math.max(step - 1, 0) * CARD_STRIDE, animated: !reduceMotion });
  }, [step, reduceMotion]);

  const current = seq.moves[Math.max(step, 1) - 1];

  return (
    <>
      <WallPhoto
        label={`Suggested ${seq.label.toLowerCase()} beta, showing ${step} of ${total} moves`}
      >
        <BetaDots moves={seq.moves.slice(0, step)} imageAspect={WALL_ASPECT} />
        <Material variant="regular" style={styles.moveLabel}>
          <Text variant="footnote">
            {step === 0 ? 'Start position' : `Move ${step} of ${total}`}
          </Text>
        </Material>
      </WallPhoto>

      <View style={styles.controls}>
        <Button
          label="Previous move"
          icon="chevron-back"
          iconOnly
          variant="secondary"
          disabled={step <= 1}
          compact
          onPress={() => {
            setPlaying(false);
            setStep(step - 1);
          }}
        />
        <Button
          label={playing ? 'Pause' : step >= total ? 'Replay' : 'Play'}
          // Not primary: the one blue button on this screen is "Try it, then film it".
          variant="secondary"
          compact
          disabled={reduceMotion === true}
          accessibilityHint={
            reduceMotion ? 'Auto-play is off because Reduce Motion is on' : undefined
          }
          onPress={() => {
            if (playing) return setPlaying(false);
            if (step >= total) setStep(0);
            setPlaying(true);
          }}
          style={styles.play}
        />
        <Button
          label="Next move"
          icon="chevron-forward"
          iconOnly
          variant="secondary"
          disabled={step >= total}
          compact
          onPress={() => {
            setPlaying(false);
            setStep(step + 1);
          }}
        />
        <Chip
          label="0.5× speed"
          selected={speed === '0.5'}
          onToggle={(on) => setSpeed(on ? '0.5' : '1')}
        />
      </View>
      {reduceMotion ? (
        <Text variant="footnote" color="textSecondary">
          Reduce Motion is on, so use the arrows to step through the moves.
        </Text>
      ) : null}

      {/* Move cards: swipe sideways; the card for the current move is outlined in ink. */}
      <ScrollView
        ref={cards}
        horizontal
        // The finger wins: swiping the cards pauses playback, so auto-scroll never fights it.
        onScrollBeginDrag={() => setPlaying(false)}
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_STRIDE}
        decelerationRate="fast"
        contentContainerStyle={styles.cards}
        accessibilityLabel="Move cards"
      >
        {seq.moves.map((m) => {
          const active = current?.n === m.n && step > 0;
          return (
            <PressableScale
              key={m.n}
              accessibilityRole="button"
              accessibilityLabel={`Move ${m.n}, ${limbName[m.limb]}. ${m.tip}`}
              onPress={() => {
                setPlaying(false);
                setStep(m.n);
              }}
              style={styles.cardSlot}
            >
              <Card
                style={[
                  styles.card,
                  // An inset ring, not a border: a border would nudge the text as it turns on.
                  active && {
                    boxShadow: `inset 0px 0px 0px ${borderWidth.thick}px ${colors.textPrimary}`,
                  },
                ]}
              >
                <View style={styles.cardHead}>
                  <View
                    aria-hidden
                    style={[
                      styles.limb,
                      {
                        backgroundColor: overlay.limb[m.limb],
                        borderRadius: m.limb.endsWith('H') ? radii.full : radii.swatch,
                      },
                    ]}
                  />
                  <Text variant="headline">
                    Move {m.n} · {limbName[m.limb]}
                  </Text>
                </View>
                <Text variant="subhead" color="textSecondary">
                  {m.tip}
                </Text>
              </Card>
            </PressableScale>
          );
        })}
      </ScrollView>

      {/* Legend: shape = hand/foot. Every marker is one cool white (D3), so left/right lives
          in the move cards' text, and the legend only needs the two shapes. */}
      <View
        style={styles.legend}
        accessible
        aria-label="Legend: circles are hands, squares are feet"
      >
        {(
          [
            { limb: 'LH', label: 'Hand' },
            { limb: 'LF', label: 'Foot' },
          ] as const
        ).map(({ limb, label }) => (
          <View key={label} style={styles.legendItem} aria-hidden>
            <View
              style={[
                styles.limb,
                {
                  backgroundColor: overlay.limb[limb],
                  borderRadius: limb.endsWith('H') ? radii.full : radii.swatch,
                },
              ]}
            />
            <Text variant="footnote" color="textSecondary">
              {label}
            </Text>
          </View>
        ))}
      </View>
    </>
  );
}

// Thumbs up/down on the sequence; thumbs down asks what was wrong. This feedback is the training signal (C6).
function Rating() {
  const toast = useToast();
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  return (
    <Group title="Did this beta work for you?">
      <ChipRow label="Rate this beta" single>
        <Chip
          label="Yes, it worked"
          icon="thumbs-up-outline"
          iconSelected="thumbs-up"
          single
          selected={vote === 'up'}
          onToggle={() => {
            setVote('up');
            toast({ message: 'Thanks, that helps the next climber.', tone: 'success' });
          }}
        />
        <Chip
          label="Not quite"
          icon="thumbs-down-outline"
          iconSelected="thumbs-down"
          single
          selected={vote === 'down'}
          onToggle={() => setVote('down')}
        />
      </ChipRow>
      {vote === 'down' ? (
        <ChipRow label="What was wrong?" single>
          {['Wrong holds', 'Impossible move', "Not how I'd do it"].map((r) => (
            <Chip
              key={r}
              label={r}
              single
              selected={reason === r}
              onToggle={() => {
                setReason(r);
                toast({ message: 'Thanks, we use this to improve suggestions.', tone: 'success' });
              }}
            />
          ))}
        </ChipRow>
      ) : null}
    </Group>
  );
}

const styles = StyleSheet.create({
  moveLabel: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' },
  play: { flexGrow: 1 },
  // Just enough padding that the scroller doesn't clip a card's keyboard focus ring.
  cards: { gap: spacing.sm, paddingRight: spacing.md, padding: spacing.xxs },
  cardSlot: { width: layout.maxContent / 2, borderRadius: radii.card },
  card: { gap: spacing.xs, flexGrow: 1 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  limb: {
    width: spacing.md,
    height: spacing.md,
    borderWidth: borderWidth.hairline,
    borderColor: overlay.outline,
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
});
