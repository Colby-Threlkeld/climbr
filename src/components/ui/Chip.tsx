import { StyleSheet, type ViewStyle } from 'react-native';

import { haptics } from '@/lib/haptics';
import { liquid, radii, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { GlassLayer } from './GlassLayer';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type ChipProps = {
  label: string;
  selected: boolean;
  // Receives the next state so a parent can keep a Set of picks for multi-select.
  onToggle: (next: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  // Icon-only chip (e.g. thumbs up/down). `label` is still the screen-reader name.
  icon?: IconName;
  iconSelected?: IconName;
  // Pick-one groups: announces "radio" instead of "checkbox". Put it inside a radiogroup.
  single?: boolean;
  // Layout only (e.g. an equal-width grid cell).
  style?: ViewStyle;
};

export function Chip({
  label,
  selected,
  onToggle,
  disabled = false,
  accessibilityLabel,
  icon,
  iconSelected,
  single = false,
  style,
}: ChipProps) {
  const { scheme } = useTheme();
  return (
    <PressableScale
      // "checkbox" tells screen readers each chip toggles independently (multi-select);
      // "radio" says picking one clears the others.
      accessibilityRole={single ? 'radio' : 'checkbox'}
      accessibilityLabel={accessibilityLabel ?? label}
      // aria-* so react-native-web emits the state to the DOM (it ignores accessibilityState).
      aria-checked={selected}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={() => {
        if (disabled) return;
        haptics.selection();
        onToggle(!selected);
      }}
      glass
      style={[styles.base, !disabled && { boxShadow: liquid.lift[scheme] }, style]}
    >
      {/* Clear glass; selected adds a blue wash and blue edge (iOS 26 "tinted"), with the
          label kept ink so it never loses contrast. Bold weight is the second cue. */}
      <GlassLayer tone={selected ? 'selected' : 'clear'} />
      {icon ? (
        <Icon name={selected && iconSelected ? iconSelected : icon} size="sm" tint={selected} />
      ) : (
        <Text
          variant="subhead"
          color={disabled ? 'textSecondary' : 'textPrimary'}
          style={selected ? styles.selected : null}
        >
          {label}
        </Text>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touch.min,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { fontWeight: type.headline.fontWeight },
});
