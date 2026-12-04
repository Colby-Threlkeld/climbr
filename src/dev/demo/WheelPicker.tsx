import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { PressableScale, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { radii, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const ROW = 44; // px: one row, Apple's wheel height
const VISIBLE = 5; // rows on show: the picked one and two either side
const SETTLE_MS = 110; // web has no momentum-end event: snap once scrolling has been quiet this long

// A scroll wheel like iOS's date picker, built from a ScrollView so it looks the same on web,
// iOS and Android (rule 2: no native pickers). Rows shrink and fade away from the middle, it
// snaps to a row, and it ticks as rows pass. Screen readers get an adjustable control, and
// tapping a row picks it, so scrolling is never the only way.
export function WheelPicker<T extends string | number>({
  items,
  value,
  onChange,
  label,
  format = String,
  width,
}: {
  items: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  format?: (v: T) => string;
  width?: number;
}) {
  const ref = useRef<{ scrollTo: (to: { y: number; animated: boolean }) => void }>(null);
  const index = Math.max(0, items.indexOf(value));
  const y = useSharedValue(index * ROW);
  const last = useRef(index);
  const quiet = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Follow changes from outside (and the first placement) without animating.
  useEffect(() => {
    ref.current?.scrollTo({ y: index * ROW, animated: false });
    last.current = index;
    // Only on mount: later changes come from this wheel itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = (i: number, scroll = true) => {
    const c = Math.min(items.length - 1, Math.max(0, i));
    if (scroll) ref.current?.scrollTo({ y: c * ROW, animated: true });
    if (c !== last.current) {
      last.current = c;
      onChange(items[c]);
    }
  };

  // Ticks as each row crosses the middle, and snaps when the scroll comes to rest.
  const lastTick = useRef(index);
  const settle = (offset: number) => {
    const at = Math.round(offset / ROW);
    if (at !== lastTick.current) {
      lastTick.current = at;
      haptics.selection();
    }
    if (quiet.current) clearTimeout(quiet.current);
    quiet.current = setTimeout(() => pick(at), SETTLE_MS);
  };

  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
    scheduleOnRN(settle, e.contentOffset.y);
  });

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      aria-valuetext={format(items[index])}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) =>
        pick(index + (e.nativeEvent.actionName === 'increment' ? 1 : -1))
      }
      style={[styles.wheel, width ? { width } : styles.grow]}
    >
      <Animated.ScrollView
        ref={ref as never}
        showsVerticalScrollIndicator={false}
        snapToInterval={ROW}
        decelerationRate="fast"
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingVertical: ROW * ((VISIBLE - 1) / 2) }}
        style={styles.scroll}
      >
        {items.map((item, i) => (
          <Row key={String(item)} i={i} y={y} label={format(item)} onPress={() => pick(i)} />
        ))}
      </Animated.ScrollView>
    </View>
  );
}

function Row({
  i,
  y,
  label,
  onPress,
}: {
  i: number;
  y: SharedValue<number>;
  label: string;
  onPress: () => void;
}) {
  // Like a drum seen side-on: rows shrink, fade and tilt away from the middle.
  const style = useAnimatedStyle(() => {
    const d = (i * ROW - y.get()) / ROW;
    return {
      opacity: interpolate(Math.abs(d), [0, 1, 2, 3], [1, 0.55, 0.25, 0], 'clamp'),
      transform: [
        { perspective: 400 },
        { rotateX: `${interpolate(d, [-3, 0, 3], [60, 0, -60], 'clamp')}deg` },
        { scale: interpolate(Math.abs(d), [0, 2], [1, 0.86], 'clamp') },
      ],
    };
  });
  return (
    <PressableScale accessible={false} pressScale={1} onPress={onPress} style={styles.row}>
      <Animated.View style={style}>
        <Text variant="title3" style={styles.rowText}>
          {label}
        </Text>
      </Animated.View>
    </PressableScale>
  );
}

// The band across the middle that marks the picked row. Put it behind one or more wheels.
export function WheelBand() {
  const { colors } = useTheme();
  return (
    <View
      pointerEvents="none"
      style={[styles.band, { top: ROW * ((VISIBLE - 1) / 2), backgroundColor: colors.surfaceAlt }]}
    />
  );
}

export const WHEEL_HEIGHT = ROW * VISIBLE;

const styles = StyleSheet.create({
  wheel: { height: ROW * VISIBLE },
  grow: { flex: 1 },
  scroll: { flex: 1 },
  row: { height: ROW, alignItems: 'center', justifyContent: 'center' },
  rowText: { fontVariant: ['tabular-nums'] },
  band: {
    position: 'absolute',
    left: spacing.xs,
    right: spacing.xs,
    height: ROW,
    borderRadius: radii.control,
  },
});
