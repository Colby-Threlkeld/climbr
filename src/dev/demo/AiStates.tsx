import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, Card, Chip, ProgressSteps, Text, type ProgressStage } from '@/components/ui';
import { borderWidth, radii, size, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// CLAUDE.md rule 11: every AI screen designs loading (real progress), low confidence,
// failure + retry, and empty. In the demo a picker switches between them.
export type AiState = 'ready' | 'loading' | 'low' | 'error' | 'empty';

const labels: Record<AiState, string> = {
  ready: 'Ready',
  loading: 'Loading',
  low: 'Low confidence',
  error: 'Error',
  empty: 'Empty',
};

export function useAiState(initial: AiState = 'ready') {
  return useState<AiState>(initial);
}

export function StatePicker({
  value,
  onChange,
  states = ['ready', 'loading', 'low', 'error', 'empty'],
}: {
  value: AiState;
  onChange: (s: AiState) => void;
  states?: AiState[];
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.picker, { borderColor: colors.controlEdge }]}>
      <Text variant="footnote" color="textSecondary">
        Preview state (demo only)
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {states.map((s) => (
          <Chip
            key={s}
            label={labels[s]}
            selected={value === s}
            accessibilityLabel={`Preview ${labels[s]} state`}
            onToggle={() => onChange(s)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

// Real progress: the stage the job is in plus its percent. The demo fakes the clock, not the UI.
export function useFakeJob(
  stages: readonly ProgressStage[],
  running: boolean,
  onDone?: () => void,
) {
  const [job, setJob] = useState({ index: 0, percent: 0 });
  useEffect(() => {
    // Starts from 0 because each LoadingPanel mounts fresh; no reset needed here.
    if (!running) return;
    const timer = setInterval(() => {
      setJob((j) => {
        if (j.percent < 100) return { ...j, percent: Math.min(100, j.percent + 20) };
        if (j.index < stages.length - 1) return { index: j.index + 1, percent: 0 };
        clearInterval(timer);
        return j;
      });
    }, 220);
    return () => clearInterval(timer);
  }, [running, stages.length]);
  const done = running && job.index === stages.length - 1 && job.percent === 100;
  useEffect(() => {
    if (done) onDone?.();
    // onDone is a fresh closure each render; only the transition to done matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
  return job;
}

export function LoadingPanel({
  stages,
  hint,
  onDone,
}: {
  stages: readonly ProgressStage[];
  hint: string;
  onDone?: () => void;
}) {
  const job = useFakeJob(stages, true, onDone);
  return (
    <Card style={styles.panel}>
      <ProgressSteps
        variant="stages"
        stages={stages}
        activeIndex={job.index}
        percent={job.percent}
        accessibilityLabel="Analysis progress"
      />
      <Text variant="subhead" color="textSecondary">
        {hint}
      </Text>
    </Card>
  );
}

export function LowConfidencePanel({
  message,
  primary,
  secondary,
}: {
  message: string;
  primary: { label: string; onPress: () => void };
  secondary?: { label: string; onPress: () => void };
}) {
  const { colors } = useTheme();
  return (
    <Card style={styles.panel}>
      <View style={styles.statusRow}>
        {/* Status color goes on the dot, never on text (design-system). */}
        <View aria-hidden style={[styles.dot, { backgroundColor: colors.warning }]} />
        <Text variant="headline">Not sure about this one</Text>
      </View>
      <Text variant="body" color="textSecondary">
        {message}
      </Text>
      <View style={styles.actions}>
        <Button label={primary.label} variant="secondary" onPress={primary.onPress} />
        {secondary ? (
          <Button label={secondary.label} variant="ghost" onPress={secondary.onPress} />
        ) : null}
      </View>
    </Card>
  );
}

export function ErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { colors } = useTheme();
  return (
    <Card style={styles.panel} role="alert">
      <View style={styles.statusRow}>
        <View aria-hidden style={[styles.dot, { backgroundColor: colors.danger }]} />
        <Text variant="headline">Something went wrong</Text>
      </View>
      <Text variant="body" color="textSecondary">
        {message}
      </Text>
      <View style={styles.actions}>
        <Button label="Try again" variant="secondary" onPress={onRetry} />
      </View>
    </Card>
  );
}

export function EmptyPanel({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: { label: string; onPress: () => void };
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.empty, { borderColor: colors.controlEdge }]}>
      <View aria-hidden style={[styles.ring, { borderColor: colors.textPrimary }]}>
        <View style={[styles.ringDot, { backgroundColor: colors.accent }]} />
      </View>
      <Text variant="headline">{title}</Text>
      <Text variant="subhead" color="textSecondary" style={styles.center}>
        {message}
      </Text>
      {action ? <Button label={action.label} variant="secondary" onPress={action.onPress} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  picker: {
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radii.card,
    borderWidth: borderWidth.hairline,
    borderStyle: 'dashed',
  },
  row: { gap: spacing.xs },
  panel: { gap: spacing.md },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dot: { width: spacing.sm, height: spacing.sm, borderRadius: radii.full },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  empty: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.xl,
    borderRadius: radii.card,
    borderWidth: borderWidth.hairline,
    borderStyle: 'dashed',
  },
  ring: {
    width: touch.capture,
    height: touch.capture,
    borderRadius: radii.full,
    borderWidth: borderWidth.thick,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  ringDot: { width: size.stageDot, height: size.stageDot, borderRadius: radii.full },
  center: { textAlign: 'center' },
});
