import { useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { isFocusVisible } from '@/lib/focusVisible';
import { spaceToPress } from '@/lib/spaceToPress';
import { borderWidth, liquid, opacity, press, size, spring } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { radiusOf } from './MaterialSurface';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const RING_BAND = size.focusRingOffset * 2 + borderWidth.thick;

export type Interaction = { hovered: boolean; focused: boolean; pressed: boolean };

export type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children: ReactNode | ((state: Interaction) => ReactNode);
  // Glass surfaces paint their own hover (a wash on glass would fight the tint).
  hoverWash?: boolean;
  // Dim to the disabled opacity. Defaults to `disabled`; a loading button is disabled but
  // shouldn't look greyed out, so Button passes its own value. Never on glass (decision D1).
  dimmed?: boolean;
  // Glass controls press like iOS 26: they swell and brighten under the finger, then settle
  // with a small liquid wobble, instead of shrinking like a solid button.
  glass?: boolean;
  // Solid blue darkens under the finger instead of brightening, to keep its white
  // label's contrast.
  darkenOnPress?: boolean;
  // Override the press size. List rows pass 1: content highlights instead of moving.
  pressScale?: number;
  // Draw the focus ring just inside the edge, for controls whose parent clips (list rows).
  ringInside?: boolean;
};

// The one press behavior every control shares (apple-design: respond on touch-DOWN, not on
// release). A spring shrinks the control the instant a finger lands and springs it back on
// release; because it's a spring, a quick tap-tap re-targets from wherever it is, never jumps.
// It also owns the web-only states: a hairline wash on hover and an ink focus ring on keyboard
// focus (outline, so it never shifts layout). Disabled is dimmed here so every control matches.
export function PressableScale({
  style,
  children,
  disabled,
  glass = false,
  darkenOnPress = false,
  pressScale,
  ringInside = false,
  hoverWash = !glass && !darkenOnPress,
  dimmed = !!disabled && !glass,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  onFocus,
  onBlur,
  onKeyDown,
  ...rest
}: PressableScaleProps) {
  const { colors, scheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const [state, setState] = useState<Interaction>({
    hovered: false,
    focused: false,
    pressed: false,
  });
  const set = (patch: Partial<Interaction>) => setState((s) => ({ ...s, ...patch }));

  // Reduce Motion keeps the size change (it's feedback, and tiny) but drops the spring.
  const to = (v: number, release = false) =>
    reduceMotion ? v : withSpring(v, release && glass ? liquid.spring : spring.press);
  const pressedScale = pressScale ?? (glass ? liquid.press.scale : press.scale);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const corners = radiusOf(style);

  return (
    <AnimatedPressable
      disabled={disabled}
      onPressIn={(e) => {
        scale.set(to(pressedScale));
        set({ pressed: true });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(to(1, true));
        set({ pressed: false });
        onPressOut?.(e);
      }}
      onHoverIn={(e) => {
        set({ hovered: true });
        onHoverIn?.(e);
      }}
      onHoverOut={(e) => {
        set({ hovered: false });
        onHoverOut?.(e);
      }}
      onFocus={(e) => {
        set({ focused: isFocusVisible() });
        onFocus?.(e);
      }}
      onBlur={(e) => {
        set({ focused: false });
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (disabled) return;
        spaceToPress(e, rest.role ?? rest.accessibilityRole, () => rest.onPress?.(e as never));
      }}
      style={[
        style,
        dimmed && styles.disabled,
        state.focused && {
          outlineColor: colors.focusRing,
          outlineWidth: borderWidth.thick,
          outlineStyle: 'solid',
          outlineOffset: ringInside ? -borderWidth.thick : size.focusRingOffset,
          // A band in the page color on both sides of the ring, so it also shows up on photos.
          // It replaces the control's own shadow while it's focused.
          ...(ringInside ? null : { boxShadow: `0 0 0 ${RING_BAND}px ${colors.bg}` }),
        },
        animated,
      ]}
      {...rest}
    >
      {typeof children === 'function' ? children(state) : children}
      {/* Glass lights up from inside: a white wash, stronger while pressed. */}
      {(glass || darkenOnPress) && !disabled && (state.pressed || state.hovered) ? (
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            corners,
            {
              backgroundColor: (darkenOnPress ? liquid.darken : liquid.wash)[
                state.pressed ? 'press' : 'hover'
              ][scheme],
            },
          ]}
        />
      ) : null}
      {/* Solid controls and list rows: a faint gray highlight on hover and while pressed. */}
      {hoverWash && (state.hovered || state.pressed) && !disabled ? (
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, corners, { backgroundColor: colors.hairline }]}
        />
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  disabled: { opacity: opacity.disabled },
});
