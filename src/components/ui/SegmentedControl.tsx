import { useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutRectangle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { liquid, motion, radii, spacing, spring, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { GlassLayer } from './GlassLayer';
import { Material } from './Material';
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
// iOS 26 style: a glass track with ONE bright glass lens that slides to the selection, so the
// eye can follow where it went. The lens stretches toward its destination and settles with a
// small wobble (the "liquid" part). It's a spring, so tapping mid-slide re-targets smoothly.
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { scheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const [frames, setFrames] = useState<Record<string, LayoutRectangle>>({});
  const x = useSharedValue(0);
  const width = useSharedValue(0);
  const stretch = useSharedValue(1);
  const [placed, setPlaced] = useState(false);

  const frame = frames[value];
  const left = frame ? frame.x : 0;
  // Later changes spring; Reduce Motion snaps. The first placement happens in onLayout below
  // (an event handler, so it can set state without an extra render pass).
  useEffect(() => {
    if (!frame || !placed) return;
    x.set(reduceMotion ? left : withSpring(left, liquid.spring));
    width.set(reduceMotion ? frame.width : withSpring(frame.width, spring.settle));
    if (!reduceMotion) {
      stretch.set(
        withSequence(
          withTiming(liquid.segmentStretch, { duration: motion.betaDotIn }),
          withSpring(1, liquid.spring),
        ),
      );
    }
  }, [frame, left, placed, reduceMotion, x, width, stretch]);

  // Stretch wide and a little flat, like a drop of water pulled sideways.
  const thumbStyle = useAnimatedStyle(() => ({
    width: width.get(),
    transform: [{ translateX: x.get() }, { scaleX: stretch.get() }, { scaleY: 2 - stretch.get() }],
  }));

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, { boxShadow: liquid.lift[scheme] }]}
    >
      <Material
        pointerEvents="none"
        variant="thin"
        style={[StyleSheet.absoluteFill, styles.pill]}
      />
      {placed ? (
        <Animated.View
          pointerEvents="none"
          testID="segment-thumb"
          style={[styles.thumb, thumbStyle]}
        >
          <GlassLayer tone="lens" />
        </Animated.View>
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
                x.set(layout.x);
                width.set(layout.width);
                setPlaced(true);
              }
            }}
            onPress={() => {
              if (selected) return;
              haptics.selection();
              onChange(option.value);
            }}
            style={styles.segment}
          >
            {/* One line: a segment that wraps loses its pill shape. Long labels truncate. */}
            <Text
              variant="subhead"
              color="textPrimary"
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
    gap: spacing.xxs,
  },
  pill: { borderRadius: radii.full },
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
