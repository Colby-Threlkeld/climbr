import { StyleSheet } from 'react-native';

import { haptics } from '@/lib/haptics';
import { borderWidth, radii, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type ChipProps = {
  label: string;
  selected: boolean;
  // Receives the next state so a parent can keep a Set of picks for multi-select.
  onToggle: (next: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function Chip({
  label,
  selected,
  onToggle,
  disabled = false,
  accessibilityLabel,
}: ChipProps) {
  const { colors } = useTheme();
  return (
    <PressableScale
      // "checkbox" tells screen readers each chip toggles independently (multi-select).
      accessibilityRole="checkbox"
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
      style={[
        styles.base,
        // Selected inverts (ink fill in light mode) instead of using orange, which is for actions.
        // Unselected sits on surfaceAlt with a hairline edge so it reads on white cards too.
        selected
          ? { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary }
          : { backgroundColor: colors.surfaceAlt, borderColor: colors.hairline },
      ]}
    >
      <Text variant="subhead" color={selected ? 'inverse' : 'textPrimary'}>
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touch.min,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    borderWidth: borderWidth.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
