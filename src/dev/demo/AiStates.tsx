import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  Icon,
  ListRow,
  ListSection,
  ProgressSteps,
  Sheet,
  Text,
  type IconName,
  type ProgressStage,
} from '@/components/ui';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { HeaderButton } from './HeaderButton';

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

// Demo-only. Lives in the header (DemoScreen headerRight) and opens a sheet, so the screen below
// shows the real layout instead of starting with a demo control.
export function StatePicker({
  value,
  onChange,
  states = ['ready', 'loading', 'low', 'error', 'empty'],
}: {
  value: AiState;
  onChange: (s: AiState) => void;
  states?: AiState[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <HeaderButton
        icon="options-outline"
        label={`Preview state: ${labels[value]}`}
        onPress={() => setOpen(true)}
      />
      <Sheet visible={open} onClose={() => setOpen(false)} title="Preview state">
        <Text variant="subhead" color="textSecondary">
          Demo only. See how this screen looks in each state.
        </Text>
        <View role="radiogroup" aria-label="Preview state">
          <ListSection>
            {states.map((s) => (
              <ListRow
                key={s}
                label={labels[s]}
                accessibilityLabel={`Preview ${labels[s]} state`}
                choice={{ role: 'radio', on: value === s }}
                onPress={() => {
                  onChange(s);
                  setOpen(false);
                }}
              />
            ))}
          </ListSection>
        </View>
      </Sheet>
    </>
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
  preview,
}: {
  stages: readonly ProgressStage[];
  hint: string;
  onDone?: () => void;
  preview?: (done: number) => ReactNode; // what's ready, once `done` stages have finished
}) {
  const job = useFakeJob(stages, true, onDone);
  return (
    <>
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
      {/* After the stages: real progress has to be on screen at every size (rule 11). */}
      {preview?.(job.index)}
    </>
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
        {/* Status color goes on the icon, never on text, and the shape says it too. */}
        <Icon name="warning" size="md" color={colors.warning} />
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
        <Icon name="alert-circle" size="md" color={colors.danger} />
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

// Apple's "content unavailable" layout: a large quiet symbol, a title, one line, one action.
export function EmptyPanel({
  icon,
  title,
  message,
  action,
}: {
  icon: IconName;
  title: string;
  message: string;
  action?: { label: string; onPress: () => void };
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.empty}>
      <Icon name={icon} size="xl" color={colors.textSecondary} />
      <Text variant="title2" role="heading" aria-level={2} style={styles.center}>
        {title}
      </Text>
      <Text variant="subhead" color="textSecondary" style={styles.center}>
        {message}
      </Text>
      {action ? (
        <Button
          label={action.label}
          variant="secondary"
          onPress={action.onPress}
          style={styles.emptyAction}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: spacing.md },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  empty: { alignItems: 'center', gap: spacing.xs, padding: spacing.xl },
  emptyAction: { marginTop: spacing.sm },
  center: { textAlign: 'center' },
});
