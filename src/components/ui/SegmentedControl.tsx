import { useState } from 'react';
import { StyleSheet, View, type LayoutRectangle } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { liquid, radii, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { LiquidLens } from './LiquidLens';
import { Material } from './Material';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { useLiquidLens } from './useLiquidLens';

export type SegmentOption<T extends string> = { value: T; label: string };

export type SegmentedControlProps<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  // Names the whole group for screen readers, e.g. "Capture type".
  accessibilityLabel: string;
};

// Our own control instead of the native one so web and iOS look identical (design-system.md).
// Modelled on iOS 26's UISegmentedControl. The lens (selection) moves exactly like the tab
// bar's, from the same engine (`useLiquidLens`, decision D23): it drips toward a new choice,
// lifts into a clear magnifying lens when touched, and can be dragged.
// Native iOS could use Apple's own control (SwiftUI's segmented Picker via @expo/ui) later; this
// version is the one that also runs on the web and Android (rule 1).
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { scheme, colors } = useTheme();
  const [frames, setFrames] = useState<Record<string, LayoutRectangle>>({});
  const [trackW, setTrackW] = useState(0);
  const index = Math.max(
    options.findIndex((o) => o.value === value),
    0,
  );
  const lens = useLiquidLens({
    count: options.length,
    index,
    onPick: (i) => {
      const next = options[i];
      if (next && next.value !== value) onChange(next.value);
    },
  });
  const { left, right, lift, held } = lens;

  // The magnified labels: the same row of labels, enlarged about the lens's middle and clipped
  // to the lens, so whatever's under it looks bigger, as through a drop of water.
  const magnifierStyle = useAnimatedStyle(() => ({
    width: Math.max(right.get() - left.get(), 0),
    opacity: lift.get(),
    transform: [{ translateX: left.get() }],
  }));
  const magnifiedRowStyle = useAnimatedStyle(() => {
    const m = 1 + (liquid.held.magnify - 1) * lift.get();
    const centre = (left.get() + right.get()) / 2;
    // A point p on the track lands at centre + m(p − centre); the row's left edge is p = 0.
    return {
      transform: [
        { translateX: centre - left.get() - m * centre + (m - 1) * (trackW / 2) },
        { scale: m },
      ],
    };
  });

  return (
    <GestureDetector gesture={lens.gesture} touchAction="pan-y">
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={accessibilityLabel}
        onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}
        style={[styles.track, { boxShadow: liquid.lift[scheme] }]}
      >
        <Material
          pointerEvents="none"
          variant="thin"
          style={[StyleSheet.absoluteFill, styles.pill]}
        />
        {lens.ready ? (
          <Animated.View
            pointerEvents="none"
            testID="segment-thumb"
            style={[styles.thumb, lens.lensStyle]}
          >
            <LiquidLens lift={lift} />
          </Animated.View>
        ) : null}
        {options.map((option, i) => {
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
                lens.setSlot(i, layout.x, layout.width);
              }}
              onPress={() => {
                if (selected || !lens.tapAllowed()) return;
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
        {held ? (
          <Animated.View
            pointerEvents="none"
            aria-hidden
            // Covers the flat labels under the lens, so only the magnified ones show.
            style={[styles.magnifier, { backgroundColor: colors.surface }, magnifierStyle]}
          >
            <Animated.View style={[styles.magnifiedRow, { width: trackW }, magnifiedRowStyle]}>
              {options.map((option) => {
                const f = frames[option.value];
                return f ? (
                  <View
                    key={option.value}
                    style={[styles.magnifiedCell, { left: f.x, width: f.width }]}
                  >
                    <Text variant="subhead" numberOfLines={1} style={styles.selectedLabel}>
                      {option.label}
                    </Text>
                  </View>
                ) : null;
              })}
            </Animated.View>
          </Animated.View>
        ) : null}
      </View>
    </GestureDetector>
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
  magnifier: {
    position: 'absolute',
    top: spacing.xxs,
    bottom: spacing.xxs,
    left: 0,
    zIndex: 3,
    overflow: 'hidden',
    borderRadius: radii.full,
  },
  magnifiedRow: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  magnifiedCell: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
});
