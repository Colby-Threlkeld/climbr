import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import { PressableScale, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { borderWidth, motion, radii, size, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { moments } from './data';
import { formatTimestamp } from './format';

const CLIP_S = 26; // the sample clip, once it's trimmed

// Where the key moments are in the clip. Tap one to see it. Without `onPick`, it only shows
// which ones have been found so far.
export function MomentTimeline({
  count,
  active = null,
  onPick,
}: {
  count: number;
  active?: number | null;
  onPick?: (index: number) => void;
}) {
  const { colors } = useTheme();
  const dot = (i: number) => {
    const on = i === active;
    return (
      <View
        style={[
          styles.dot,
          { borderColor: colors.tint, backgroundColor: on ? colors.accent : colors.surface },
        ]}
      >
        <Text variant="headline" dense color={on ? 'onAccent' : 'textPrimary'}>
          {i + 1}
        </Text>
      </View>
    );
  };

  return (
    <View
      style={styles.timeline}
      accessible={!onPick}
      role={onPick ? 'group' : undefined}
      aria-label={onPick ? 'Key moments' : `${count} key moments found so far`}
    >
      <View style={[styles.track, { backgroundColor: colors.controlEdge }]} />
      {moments.slice(0, count).map((m, i) => (
        <Animated.View
          key={m.id}
          // They're found together, so they appear together.
          entering={FadeIn.duration(motion.screen).reduceMotion(ReduceMotion.System)}
          style={[styles.slot, { left: `${(m.at / CLIP_S) * 100}%` }]}
        >
          {onPick ? (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`Moment ${i + 1}, ${formatTimestamp(m.at)}: ${m.title}`}
              aria-pressed={i === active}
              onPress={() => {
                haptics.selection();
                onPick(i);
              }}
              style={styles.hit}
            >
              {dot(i)}
            </PressableScale>
          ) : (
            <View style={styles.hit}>{dot(i)}</View>
          )}
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  timeline: { height: touch.min, justifyContent: 'center', marginHorizontal: spacing.xs },
  track: { height: size.progressBar, borderRadius: radii.full },
  slot: { position: 'absolute', marginLeft: -touch.min / 2 },
  hit: {
    width: touch.min,
    height: touch.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
  },
  dot: {
    width: size.betaDot,
    height: size.betaDot,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
    borderWidth: borderWidth.thick,
  },
});
