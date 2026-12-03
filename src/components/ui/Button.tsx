import { ActivityIndicator, StyleSheet, View, type ViewStyle } from 'react-native';

import { haptics } from '@/lib/haptics';
import { liquid, prominent, radii, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { GlassLayer, type GlassTone } from './GlassLayer';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { Text, type TextColor } from './Text';

// Liquid Glass buttons (decision D1, amended Nov 29 2026), modeled on iOS 26:
//   primary   - solid, flat blue (the icon blue), the one main action per screen
//   secondary - clear glass (Apple's `.glass` button style)
//   glass     - the same clear glass, for controls floating over a photo or video
//   ghost     - text only (Apple's plain button), for a quiet second option
//   destructive - red label on a gray fill, only inside a confirmation (Apple's delete style)
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'glass' | 'destructive';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  // Primary is the 56 pt prominent capsule by default. `compact` keeps it at 48 pt when it
  // shares a row with smaller controls (e.g. next to a glass button over a photo).
  compact?: boolean;
  // Shown after the label (e.g. a chevron on a picker). With `iconOnly` it replaces the label,
  // which stays the screen-reader name.
  icon?: IconName;
  iconOnly?: boolean;
  // Defaults to `label`; set it when the visible label is ambiguous out of context ("Edit").
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: ViewStyle;
};

// Primary is solid with WHITE text (CLAUDE.md rule 10). Its label is 20 pt bold, which counts
// as large text, because white on dark mode's brighter blue is ~3.3:1 (large text needs 3:1).
type Look = { glass: GlassTone | null; text: TextColor };
const variants: Record<ButtonVariant, Look> = {
  primary: { glass: null, text: 'onAccent' },
  secondary: { glass: 'clear', text: 'textPrimary' },
  glass: { glass: 'clear', text: 'textPrimary' },
  ghost: { glass: null, text: 'textPrimary' },
  // Solid, not glass: red has no contrast floor on glass. 20 pt bold = large text (3:1).
  destructive: { glass: null, text: 'danger' },
};
// Disabled is clear glass with a quiet label: glass is never faded (D1), and a faded blue
// reads as broken rather than unavailable. Inactive controls are exempt from WCAG contrast, so the secondary
// label is allowed here (and only here) on glass.
const disabledLook: Look = { glass: 'clear', text: 'textSecondary' };

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  compact = false,
  icon,
  iconOnly = false,
  accessibilityLabel,
  accessibilityHint,
  style,
}: ButtonProps) {
  const { colors, scheme } = useTheme();
  const inactive = disabled || loading;
  const v = disabled && variant !== 'ghost' ? disabledLook : variants[variant];
  const isPrimary = variant === 'primary';
  const solid = isPrimary && !disabled;
  const isDestructive = variant === 'destructive';
  const iconColor = colors[v.text === 'inverse' ? 'bg' : v.text];

  return (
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
      glass={v.glass !== null}
      darkenOnPress={solid}
      // Ghost dims when disabled (it's text, not glass); glass never does.
      dimmed={disabled && v.glass === null}
      style={[
        styles.base,
        isPrimary && !compact && styles.prominent,
        isPrimary && compact && styles.compact,
        iconOnly && styles.iconOnly,
        isDestructive && !disabled && { backgroundColor: colors.surfaceAlt },
        solid && { backgroundColor: colors.accent },
        // Only glass floats; the solid button is flat.
        !disabled && v.glass === 'clear' && { boxShadow: liquid.lift[scheme] },
        style,
      ]}
    >
      {v.glass ? <GlassLayer tone={v.glass} /> : null}
      {/* Label stays rendered (invisible) while loading so the button keeps its width. */}
      <View style={[styles.content, loading && styles.hidden]}>
        {/* Primary is bold so the label holds its own on the blue; ghost is regular weight so
            a text button next to it never competes with the main action. */}
        {iconOnly && icon ? null : (
          <Text
            variant={
              variant === 'ghost' ? 'body' : isPrimary || isDestructive ? 'title3' : 'headline'
            }
            color={v.text}
            // Beside an icon the label stays on one line, so the pair never breaks apart.
            numberOfLines={icon ? 1 : undefined}
            style={[styles.label, (isPrimary || isDestructive) && styles.prominentLabel]}
          >
            {label}
          </Text>
        )}
        {icon ? <Icon name={icon} size={iconOnly ? 'md' : 'sm'} color={iconColor} /> : null}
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
    maxWidth: '100%', // a long label shortens or wraps inside its parent, never spills out
    minHeight: touch.min,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prominent: {
    minHeight: prominent.height,
    minWidth: prominent.minWidth,
    paddingHorizontal: spacing.xxl,
  },
  // Tighter sides make room for the 20 pt label, so a row of controls still fits a phone.
  compact: { paddingHorizontal: spacing.md },
  iconOnly: { width: touch.min, paddingHorizontal: 0 },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    maxWidth: '100%',
  },
  label: { flexShrink: 1, textAlign: 'center' },
  prominentLabel: { fontWeight: type.title2.fontWeight },
  center: { alignItems: 'center', justifyContent: 'center' },
  hidden: { opacity: 0 },
});
