import { useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutRectangle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { borderWidth, radii, spacing, spring, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type SegmentOption<T extends string> = { value: T; label: string };

export type SegmentedControlProps<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  // Names the whole group for screen readers, e.g. "Capture type".
  accessibilityLabel: string;
};

// Our own control instead of the native one so web and iOS look identical (design-system.md).
// The selected fill is ONE thumb that springs between segments (rather than each segment
// switching its own background), so the eye can follow where the selection went. Because it's
// a spring, tapping again mid-slide re-targets from where the thumb is, with no jump.
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const [frames, setFrames] = useState<Record<string, LayoutRectangle>>({});
  const x = useSharedValue(0);
  const width = useSharedValue(0);
  const [placed, setPlaced] = useState(false);

  const frame = frames[value];
  // onLayout's x is measured from the track's outer edge, but an absolute child is positioned
  // from inside the border, so subtract the border or the thumb sits 1 pt off.
  const left = frame ? frame.x - borderWidth.hairline : 0;
  // Later changes spring; Reduce Motion snaps. The first placement happens in onLayout below
  // (an event handler, so it can set state without an extra render pass).
  useEffect(() => {
    if (!frame || !placed) return;
    x.set(reduceMotion ? left : withSpring(left, spring.settle));
    width.set(reduceMotion ? frame.width : withSpring(frame.width, spring.settle));
  }, [frame, left, placed, reduceMotion, x, width]);

  const thumbStyle = useAnimatedStyle(() => ({
    width: width.get(),
    transform: [{ translateX: x.get() }],
  }));

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, { backgroundColor: colors.surfaceAlt, borderColor: colors.hairline }]}
    >
      {placed ? (
        <Animated.View
          pointerEvents="none"
          testID="segment-thumb"
          style={[styles.thumb, { backgroundColor: colors.textPrimary }, thumbStyle]}
        />
      ) : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressableScale
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            // aria-* so react-native-web emits the state to the DOM (it ignores accessibilityState).
            aria-checked={selected}
            onLayout={(e) => {
              const layout = e.nativeEvent.layout;
              setFrames((f) => ({ ...f, [option.value]: layout }));
              // First layout of the selected segment: snap the thumb there, no animation.
              if (selected && !placed) {
                x.set(layout.x - borderWidth.hairline);
                width.set(layout.width);
                setPlaced(true);
              }
            }}
            onPress={() => {
              if (selected) return;
              haptics.selection();
              onChange(option.value);
            }}
            // Before the first layout there's no thumb yet, so the selected segment fills itself.
            style={[styles.segment, selected && !placed && { backgroundColor: colors.textPrimary }]}
          >
            {/* One line: a segment that wraps loses its pill shape. Long labels truncate. */}
            <Text
              variant="subhead"
              color={selected ? 'inverse' : 'textPrimary'}
              numberOfLines={1}
              style={selected ? styles.selectedLabel : null}
            >
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: spacing.xxs,
    borderRadius: radii.full,
    borderWidth: borderWidth.hairline,
    gap: spacing.xxs,
  },
  thumb: {
    position: 'absolute',
    top: spacing.xxs,
    bottom: spacing.xxs,
    left: 0,
    borderRadius: radii.full,
  },
  // Same size, heavier weight: the selection reads even without color.
  selectedLabel: { fontWeight: type.headline.fontWeight },
  segment: {
    flex: 1,
    minHeight: touch.min,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
