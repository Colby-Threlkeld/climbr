import { ActivityIndicator, StyleSheet, View, type ViewStyle } from 'react-native';

import { haptics } from '@/lib/haptics';
import {
  borderWidth,
  prominent,
  radii,
  spacing,
  touch,
  type,
  type ThemeColors,
} from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Material } from './Material';
import { PressableScale } from './PressableScale';
import { Text, type TextColor } from './Text';

// `glass` is for controls floating over a photo or video (decision D1), never in forms.
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'glass';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  // Primary is the 56 pt lit capsule by default. `compact` keeps it at 48 pt when it shares a
  // row with smaller controls (e.g. next to a glass button over a photo), so the row lines up.
  compact?: boolean;
  // Defaults to `label`; set it when the visible label is ambiguous out of context ("Edit").
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: ViewStyle;
};

// Primary = orange fill with INK text (white on orange fails contrast, CLAUDE.md rule 10).
// Secondary is an OUTLINED pill, not a beige fill: chips and fields already use fills, and a
// third look-alike fill made every control family read the same (UI overhaul, Nov 2026).
type Look = { bg: keyof ThemeColors | null; text: TextColor; edge?: keyof ThemeColors };
const variants: Record<ButtonVariant, Look> = {
  primary: { bg: 'accent', text: 'onAccent' },
  secondary: { bg: null, text: 'textPrimary', edge: 'controlEdge' },
  ghost: { bg: null, text: 'textPrimary' },
  glass: { bg: null, text: 'textPrimary' },
};
// Disabled is its own designed look (quiet chalk fill, secondary text) rather than a faded
// version of the variant: 40% orange read as an off-brand salmon. Glass keeps its own look.
const disabledLook: Look = { bg: 'surfaceAlt', text: 'textSecondary' };

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  compact = false,
  accessibilityLabel,
  accessibilityHint,
  style,
}: ButtonProps) {
  const { colors, scheme } = useTheme();
  const inactive = disabled || loading;
  const v = disabled && variant !== 'glass' ? disabledLook : variants[variant];
  const isPrimary = variant === 'primary';

  return (
    // Every variant presses the same way: a spring shrink on touch-down (PressableScale).
    // Glass can't be dimmed (decision D1), and one rule for all buttons feels like one material.
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      // aria-* (not accessibilityState): react-native-web only maps aria-* to the DOM,
      // and React Native reads both, so this is the one form screen readers get everywhere.
      aria-disabled={inactive}
      aria-busy={loading}
      disabled={inactive}
      onPress={() => {
        if (inactive) return;
        haptics.tap();
        onPress();
      }}
      dimmed={disabled && variant === 'glass'}
      hoverWash={variant !== 'glass'}
      style={[
        styles.base,
        { backgroundColor: v.bg ? colors[v.bg] : 'transparent' },
        v.edge && { borderWidth: borderWidth.hairline, borderColor: colors[v.edge] },
        // The one orange action per screen is taller and lit from above, resting on a soft orange
        // shadow (decision D1, amended): solid and opaque, never blurred or translucent.
        isPrimary && !compact && styles.prominent,
        isPrimary &&
          !disabled && { backgroundImage: prominent.light, boxShadow: prominent.shadow[scheme] },
        variant === 'glass' && styles.clip,
        style,
      ]}
    >
      {variant === 'glass' ? (
        <Material variant="thin" style={[StyleSheet.absoluteFill, styles.glassShape]} />
      ) : null}
      {/* Label stays rendered (invisible) while loading so the button keeps its width. */}
      <View style={loading ? styles.hidden : null}>
        {/* Primary is bold so ink holds its own on bright orange; ghost is regular weight so
            a text button next to it never competes with the main action. */}
        <Text
          variant={variant === 'ghost' ? 'body' : 'headline'}
          color={v.text}
          style={isPrimary ? styles.prominentLabel : null}
        >
          {label}
        </Text>
      </View>
      {loading ? (
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <ActivityIndicator color={colors[v.text === 'onAccent' ? 'onAccent' : 'textPrimary']} />
        </View>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touch.min,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.full, // pills: Chalk & Glass
    alignItems: 'center',
    justifyContent: 'center',
  },
  prominent: {
    minHeight: prominent.height,
    minWidth: prominent.minWidth,
    paddingHorizontal: spacing.xxl,
  },
  prominentLabel: { fontWeight: type.title2.fontWeight },
  center: { alignItems: 'center', justifyContent: 'center' },
  hidden: { opacity: 0 },
  clip: { overflow: 'hidden' },
  // Material needs the radius itself (not just the parent clip) so web blur corners round.
  glassShape: { borderRadius: radii.full },
});
