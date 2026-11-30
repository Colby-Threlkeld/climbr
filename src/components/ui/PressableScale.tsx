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
import { borderWidth, opacity, press, size, spring } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { radiusOf } from './MaterialSurface';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type Interaction = { hovered: boolean; focused: boolean; pressed: boolean };

export type PressableScaleProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children: ReactNode | ((state: Interaction) => ReactNode);
  // Glass surfaces paint their own hover (a wash on glass would fight the tint).
  hoverWash?: boolean;
  // Dim to the disabled opacity. Defaults to `disabled`; a loading button is disabled but
  // shouldn't look greyed out, so Button passes its own value.
  dimmed?: boolean;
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
  hoverWash = true,
  dimmed = !!disabled,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  onFocus,
  onBlur,
  ...rest
}: PressableScaleProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const [state, setState] = useState<Interaction>({
    hovered: false,
    focused: false,
    pressed: false,
  });
  const set = (patch: Partial<Interaction>) => setState((s) => ({ ...s, ...patch }));

  // Reduce Motion keeps the shrink (it's feedback, and tiny) but drops the spring.
  const to = (v: number) => (reduceMotion ? v : withSpring(v, spring.press));
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const corners = radiusOf(style);

  return (
    <AnimatedPressable
      disabled={disabled}
      onPressIn={(e) => {
        scale.set(to(press.scale));
        set({ pressed: true });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(to(1));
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
      style={[
        style,
        dimmed && styles.disabled,
        state.focused && {
          outlineColor: colors.focusRing,
          outlineWidth: borderWidth.thick,
          outlineStyle: 'solid',
          outlineOffset: size.focusRingOffset,
        },
        animated,
      ]}
      {...rest}
    >
      {typeof children === 'function' ? children(state) : children}
      {hoverWash && state.hovered && !disabled ? (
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
