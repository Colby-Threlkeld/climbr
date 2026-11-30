import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { liquid, motion, radii, size, spacing, spring } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Material } from './Material';
import { Text } from './Text';

export type SheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  // Glass by default (iOS 26, decision D1 amended): the dense `sheet` glass keeps even
  // secondary text at AA, because a sheet always sits over the scrim. 'solid' for long forms.
  material?: 'solid' | 'glass';
};

// Drag down further than this (pt) or flick faster than this (pt/s) to dismiss.
const DISMISS_DISTANCE = 80;
const DISMISS_VELOCITY = 800;
// How far above its resting spot the sheet can be pulled (it resists, then stops).
const RUBBER_BAND_LIMIT = 24;

// Apple's rubber-band: the further past the edge, the less the sheet follows the finger, so it
// reads as "responsive, but there's nothing more up here" instead of freezing at a hard stop.
function rubberBand(overshoot: number, limit: number): number {
  'worklet';
  const c = 0.55;
  return (overshoot * limit * c) / (limit + c * Math.abs(overshoot));
}

// Bottom sheet: springs up in ~300 ms, clears the home indicator, closes on backdrop tap,
// swipe down, Android back, or Esc on web. Reduce Motion → appears/disappears instantly.
export function Sheet({ visible, onClose, title, children, material = 'glass' }: SheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const reduceMotion = useReducedMotion();

  // Stay mounted while the close animation runs, then unmount. Mounting is adjusted during
  // render (React's recommended pattern) rather than in an effect, to avoid an extra render pass.
  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);
  if (!visible && mounted && reduceMotion) setMounted(false);

  // Shared values use .get()/.set() (not `.value =`) so React's compiler lint rules accept them.
  const translateY = useSharedValue(screenHeight);
  const backdrop = useSharedValue(0);
  // True while a flick is already carrying the sheet off-screen.
  const flung = useSharedValue(false);

  useEffect(() => {
    if (visible) {
      flung.set(false);
      translateY.set(reduceMotion ? 0 : withSpring(0, spring.settle));
      backdrop.set(reduceMotion ? 1 : withTiming(1, { duration: motion.sheet }));
      return;
    }
    if (reduceMotion) return;
    backdrop.set(withTiming(0, { duration: motion.screen }));
    if (flung.get()) return;
    translateY.set(
      withTiming(screenHeight, { duration: motion.screen }, (finished) => {
        if (finished) scheduleOnRN(setMounted, false);
      }),
    );
  }, [visible, reduceMotion, screenHeight, translateY, backdrop, flung]);

  const pan = usePanGesture({
    activeOffsetY: [-10, 10],
    onUpdate: (e) => {
      'worklet';
      // Down: 1:1 with the finger. Up: rubber-banded, so it gives a little and resists.
      const dy = e.translationY;
      translateY.set(dy >= 0 ? dy : rubberBand(dy, RUBBER_BAND_LIMIT));
    },
    onDeactivate: (e) => {
      'worklet';
      if (e.translationY > DISMISS_DISTANCE || e.velocityY > DISMISS_VELOCITY) {
        // Velocity handoff: keep moving at the finger's own speed so there's no seam between
        // dragging and the close animation. The close effect below sees `visible` go false and
        // only fades the scrim, because the sheet is already on its way out.
        flung.set(true);
        translateY.set(
          withSpring(screenHeight, { ...spring.settle, velocity: e.velocityY }, (finished) => {
            if (finished) scheduleOnRN(setMounted, false);
          }),
        );
        scheduleOnRN(onClose);
      } else {
        // Released short of dismissing: a dragged object carries momentum, so a little bounce
        // home is earned here (never on a plain open).
        translateY.set(withSpring(0, { ...spring.momentum, velocity: e.velocityY }));
      }
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.get() }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdrop.get() }));

  return (
    <Modal transparent visible={mounted} animationType="none" onRequestClose={onClose}>
      {/* Android Modals render outside the app root, so gestures need their own root here. */}
      <GestureHandlerRootView style={styles.fill}>
        <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={onClose}
            style={[styles.fill, { backgroundColor: colors.scrim }]}
          />
        </Animated.View>
        <GestureDetector gesture={pan}>
          <Animated.View
            testID="sheet"
            // On web, <Modal> already renders role="dialog" aria-modal; a second one would
            // nest dialogs for screen readers. On native, this view is the dialog.
            role={Platform.OS === 'web' ? undefined : 'dialog'}
            aria-label={title}
            accessibilityViewIsModal
            style={[
              styles.sheet,
              {
                backgroundColor: material === 'glass' ? 'transparent' : colors.surface,
                // Floats just above the bottom edge; padding clears the home indicator.
                paddingBottom: Math.max(insets.bottom - spacing.xs, 0) + spacing.md,
              },
              material === 'glass' && styles.clip,
              sheetStyle,
            ]}
          >
            {/* Android note: a Modal is its own window, so glass sheets show the tint only there. */}
            {material === 'glass' ? (
              <Material variant="sheet" style={[StyleSheet.absoluteFill, styles.corners]} />
            ) : null}
            <View style={[styles.handle, { backgroundColor: colors.textSecondary }]} aria-hidden />
            {title ? <Text variant="headline">{title}</Text> : null}
            {children}
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  clip: { overflow: 'hidden' },
  corners: { borderRadius: liquid.sheetRadius },
  // iOS 26 sheets float: inset from the screen edges, rounded on all four corners.
  sheet: {
    position: 'absolute',
    left: spacing.xs,
    right: spacing.xs,
    bottom: spacing.xs,
    gap: spacing.md,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.xs,
    borderRadius: liquid.sheetRadius,
  },
  handle: {
    alignSelf: 'center',
    width: size.sheetHandle.width,
    height: size.sheetHandle.height,
    borderRadius: radii.full,
  },
});
