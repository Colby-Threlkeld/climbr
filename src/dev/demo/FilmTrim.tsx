import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { isFocusVisible } from '@/lib/focusVisible';
import { borderWidth, brand, radii, size, spacing, touch, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { formatTimestamp } from './format';
import { PhotoCrop, type Crop } from './PhotoCrop';
import { moveEnd, moveStart } from './trim';

// Illustration sizes (px).
const FRAMES = 8;
const STRIP_H = 72;
const HANDLE = 24;
const EDGE = 4;
// Each handle's touch area grows outward from it, so the two never overlap, however short the
// selection. The strip leaves room for that at both ends (Android ignores touches outside a
// view's parent).
const REACH = touch.min - HANDLE;

export type Side = 'start' | 'end';

// Where the sample footage looks at each moment: up the problem, from the floor to the top.
// There's only one photo, so a close-up that moves up the wall stands in for the frames.
export function frameAt(seconds: number, length: number, zoom: number): Crop {
  const t = seconds / length;
  return { x: 0.34 - t * 0.07, y: 0.82 - t * 0.58, zoom };
}

// A filmstrip with a handle at each end, as in Photos. Each handle is its own slider for
// keyboards and screen readers. The strip follows the finger on the UI thread, and React only
// hears about whole seconds.
export function FilmTrim({
  start,
  end,
  length,
  onChange,
}: {
  start: number;
  end: number;
  length: number;
  onChange: (side: Side, seconds: number) => void;
}) {
  const { colors } = useTheme();
  const [box, setBox] = useState(0);
  const width = box - REACH * 2;
  const inner = Math.max(width - HANDLE * 2, 1); // what the clip's length covers
  const from = useSharedValue(start);
  const to = useSharedValue(end);

  const selection = useAnimatedStyle(() => ({
    left: REACH + (from.get() / length) * inner,
    width: ((to.get() - from.get()) / length) * inner + HANDLE * 2,
  }));
  const before = useAnimatedStyle(() => ({ width: (from.get() / length) * inner }));
  const after = useAnimatedStyle(() => ({ width: (1 - to.get() / length) * inner }));
  const cut = { backgroundColor: withAlpha(brand.ink, 0.65) };

  return (
    <View onLayout={(e) => setBox(e.nativeEvent.layout.width)} style={styles.strip}>
      {width > 0 ? (
        <>
          <View style={styles.frames}>
            {Array.from({ length: FRAMES }, (_, i) => (
              <PhotoCrop
                key={i}
                crop={frameAt(((i + 0.5) / FRAMES) * length, length, 2.6)}
                width={width / FRAMES}
                height={STRIP_H}
              />
            ))}
            <Animated.View style={[styles.cut, styles.cutLeft, cut, before]} />
            <Animated.View style={[styles.cut, styles.cutRight, cut, after]} />
          </View>
          <Animated.View
            pointerEvents="none"
            style={[styles.selection, { borderColor: colors.accent }, selection]}
          />
          <Handle
            side="start"
            at={from}
            other={to}
            value={start}
            length={length}
            inner={inner}
            onChange={onChange}
          />
          <Handle
            side="end"
            at={to}
            other={from}
            value={end}
            length={length}
            inner={inner}
            onChange={onChange}
          />
        </>
      ) : null}
    </View>
  );
}

function Handle({
  side,
  at,
  other,
  value,
  length,
  inner,
  onChange,
}: {
  side: Side;
  at: SharedValue<number>;
  other: SharedValue<number>;
  value: number;
  length: number;
  inner: number;
  onChange: (side: Side, seconds: number) => void;
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const isStart = side === 'start';
  const grabbed = useSharedValue(value);
  const dragging = useSharedValue(false);
  const last = useSharedValue(value); // the last second React heard about

  // Follows keys and screen readers, but never fights the finger.
  useEffect(() => {
    if (dragging.get()) return;
    last.set(value);
    at.set(value);
  }, [value, at, last, dragging]);

  const emit = (seconds: number) => {
    haptics.selection();
    onChange(side, seconds);
  };
  const pan = usePanGesture({
    activeOffsetX: [-2, 2],
    failOffsetY: [-16, 16],
    onActivate: () => {
      'worklet';
      dragging.set(true);
      grabbed.set(at.get());
    },
    onUpdate: (e) => {
      'worklet';
      const raw = grabbed.get() + (e.translationX / inner) * length;
      const next = isStart ? moveStart(raw, other.get()) : moveEnd(raw, other.get(), length);
      at.set(next);
      const whole = Math.round(next);
      if (whole !== last.get()) {
        last.set(whole);
        scheduleOnRN(emit, whole);
      }
    },
    onDeactivate: () => {
      'worklet';
      dragging.set(false);
      at.set(last.get()); // onto the second it shows: under half a second away
    },
  });

  const nudge = (by: 1 | -1) => {
    const raw = value + by;
    const next = isStart ? moveStart(raw, other.get()) : moveEnd(raw, other.get(), length);
    if (next !== value) emit(next);
  };
  const offset = isStart ? 0 : touch.min;
  const place = useAnimatedStyle(() => ({
    transform: [{ translateX: (at.get() / length) * inner + offset }],
  }));

  return (
    // On the web, the browser keeps up and down, so the page can still scroll.
    <GestureDetector gesture={pan} touchAction="pan-y">
      <Animated.View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={isStart ? 'Trim start' : 'Trim end'}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
        aria-valuemin={0}
        aria-valuemax={length}
        aria-valuenow={value}
        aria-valuetext={formatTimestamp(value)}
        focusable
        onFocus={() => setFocused(isFocusVisible())}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          const key = (e.nativeEvent as { key?: string }).key;
          const up = key === 'ArrowRight' || key === 'ArrowUp';
          if (!up && key !== 'ArrowLeft' && key !== 'ArrowDown') return;
          e.preventDefault(); // or the page scrolls too
          nudge(up ? 1 : -1);
        }}
        style={[styles.touch, isStart && styles.touchStart, place]}
      >
        <View
          style={[
            styles.handle,
            { backgroundColor: colors.accent },
            isStart ? styles.handleStart : styles.handleEnd,
            focused && {
              outlineColor: colors.focusRing,
              outlineWidth: borderWidth.thick,
              outlineStyle: 'solid',
              outlineOffset: size.focusRingOffset,
            },
          ]}
        >
          <Icon
            name={isStart ? 'chevron-back' : 'chevron-forward'}
            size="sm"
            color={colors.onAccent}
          />
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  // Into the page's margin, so the room for the touch areas barely narrows the strip.
  strip: { height: STRIP_H, marginHorizontal: -spacing.screen },
  frames: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: REACH,
    right: REACH,
    flexDirection: 'row',
    borderRadius: radii.control,
    overflow: 'hidden',
  },
  cut: { position: 'absolute', top: 0, bottom: 0 },
  cutLeft: { left: 0 },
  cutRight: { right: 0 },
  selection: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderWidth: EDGE,
    borderRadius: radii.control,
  },
  // The focus ring goes around the handle you can see, not around its wider touch area.
  touch: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: touch.min,
    outlineWidth: 0,
    outlineStyle: 'solid', // or browsers keep their own ring
  },
  touchStart: { alignItems: 'flex-end' },
  handle: { width: HANDLE, height: '100%', alignItems: 'center', justifyContent: 'center' },
  handleStart: { borderTopLeftRadius: radii.control, borderBottomLeftRadius: radii.control },
  handleEnd: { borderTopRightRadius: radii.control, borderBottomRightRadius: radii.control },
});
