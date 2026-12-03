import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useReducedMotion,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { haptics } from '@/lib/haptics';
import { isFocusVisible } from '@/lib/focusVisible';
import { borderWidth, radii, size, spring } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { nudge, releaseSpeed, rubberBand, snapTo, type Range } from './drag';

const FLICK = 0.12; // seconds of the release speed to carry on for

// A picture you drag to change a number. Like Slider, it's an adjustable control for screen
// readers and arrow keys. The picture follows `live` on the UI thread, and React only hears
// about whole steps. Tapping a mark or a card picks it, for anyone who can't drag (WCAG 2.5.7).
export function DragValue({
  value,
  live,
  range,
  onChange,
  label,
  format,
  axis,
  pxPerUnit,
  valueAt,
  onTouch,
  flick = false,
  style,
  children,
}: {
  value: number;
  live: SharedValue<number>; // the picture's value: continuous while dragging
  range: Range;
  onChange: (value: number) => void;
  label: string;
  format: (value: number) => string;
  // What you drag follows the finger. x: dragging left adds. y: dragging down adds, because a
  // ruler's bigger numbers are further up.
  axis: 'x' | 'y';
  pxPerUnit: number;
  // The value at a tapped point, measured from the picture's top-left corner. Return the current
  // value for a spot that isn't a mark.
  valueAt: (point: { x: number; y: number }) => number;
  onTouch?: () => void; // any drag, tap or key press, even if the value stays the same
  flick?: boolean; // a quick release carries on to a later step
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const { min, max, step } = range;
  const sign = axis === 'y' ? 1 : -1;
  const last = useSharedValue(value); // the last step React heard about
  const dragging = useSharedValue(false);
  const from = useSharedValue(value);
  const movedAt = useSharedValue(0); // when the finger last moved (ms)

  // Follow changes from taps and keys, but never fight the finger.
  useEffect(() => {
    if (dragging.get() || last.get() === value) return;
    last.set(value);
    live.set(reduced ? value : withSpring(value, spring.settle));
  }, [value, live, last, dragging, reduced]);

  const emit = (v: number) => {
    haptics.selection();
    onChange(v);
  };

  const touched = () => onTouch?.();

  const pan = usePanGesture({
    // Written out, not spread: the worklets compiler can't read spreads in a gesture's options.
    // Only the picture's own direction starts a drag, so the page still scrolls the other way.
    activeOffsetX: axis === 'x' ? [-4, 4] : undefined,
    failOffsetY: axis === 'x' ? [-16, 16] : undefined,
    activeOffsetY: axis === 'y' ? [-4, 4] : undefined,
    failOffsetX: axis === 'y' ? [-24, 24] : undefined,
    onActivate: () => {
      'worklet';
      dragging.set(true);
      from.set(live.get());
      movedAt.set(performance.now());
      scheduleOnRN(touched);
    },
    onUpdate: (e) => {
      'worklet';
      movedAt.set(performance.now());
      const moved = axis === 'y' ? e.translationY : e.translationX;
      const raw = from.get() + (sign * moved) / pxPerUnit;
      live.set(rubberBand(raw, min, max));
      const next = snapTo(raw, { min, max, step });
      if (next !== last.get()) {
        last.set(next);
        scheduleOnRN(emit, next);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      dragging.set(false);
      const speed = releaseSpeed(
        (sign * (axis === 'y' ? e.velocityY : e.velocityX)) / pxPerUnit,
        performance.now() - movedAt.get(),
      );
      const target = snapTo(live.get() + (flick ? speed * FLICK : 0), { min, max, step });
      live.set(
        reduced
          ? target
          : withSpring(target, flick ? { ...spring.momentum, velocity: speed } : spring.settle),
      );
      if (target !== last.get()) {
        last.set(target);
        scheduleOnRN(emit, target);
      }
    },
  });

  const goTo = (x: number, y: number) => {
    touched();
    const next = snapTo(valueAt({ x, y }), range);
    if (next !== value) emit(next);
  };
  const tap = useTapGesture({
    onActivate: (e) => {
      'worklet';
      scheduleOnRN(goTo, e.x, e.y);
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  const press = (dir: 1 | -1) => {
    touched();
    const next = nudge(value, dir, range);
    if (next !== value) emit(next);
  };

  return (
    // On the web, the browser keeps the other direction, so the page can still scroll.
    <GestureDetector gesture={gesture} touchAction={axis === 'x' ? 'pan-y' : 'pan-x'}>
      <Animated.View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => press(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={format(value)}
        focusable
        onFocus={() => setFocused(isFocusVisible())}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          const key = (e.nativeEvent as { key?: string }).key;
          const dir =
            key === 'ArrowRight' || key === 'ArrowUp'
              ? 1
              : key === 'ArrowLeft' || key === 'ArrowDown'
                ? -1
                : 0;
          if (!dir) return;
          e.preventDefault(); // or the page scrolls too
          press(dir);
        }}
        style={[
          styles.drag,
          style,
          focused && {
            outlineColor: colors.focusRing,
            outlineWidth: borderWidth.thick,
            outlineStyle: 'solid',
          },
        ]}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  drag: { borderRadius: radii.card, outlineOffset: size.focusRingOffset },
});
