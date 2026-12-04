import { StyleSheet } from 'react-native';

import { Icon, PressableScale, Text, type IconName } from '@/components/ui';
import { radii, spacing, touch, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// The small button at the end of a person row (D36), like Instagram's Follow and Confirm.
// Solid blue would need a 20 pt label (rule 10), too big for a row, so the strong one is a
// blue wash with a blue label (~5:1) and the quiet one is gray with ink. Short to look at, but
// the press area still reaches the 48 pt minimum.
const HEIGHT = 34;
const SLOP = (touch.min - HEIGHT) / 2;

export function SmallButton({
  label,
  accessibilityLabel,
  strong = false,
  icon,
  onPress,
}: {
  label: string;
  accessibilityLabel?: string;
  strong?: boolean;
  icon?: IconName;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      hitSlop={SLOP}
      style={[
        styles.button,
        { backgroundColor: strong ? withAlpha(colors.tint, 0.13) : colors.surfaceAlt },
      ]}
    >
      <Text variant="subhead" color={strong ? 'tint' : 'textPrimary'} style={styles.label}>
        {label}
      </Text>
      {icon ? <Icon name={icon} size="sm" color={colors.textSecondary} /> : null}
    </PressableScale>
  );
}

const MIN_W = 84; // "Follow" and "Following" end up the same width

const styles = StyleSheet.create({
  button: {
    height: HEIGHT,
    minWidth: MIN_W,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.hair,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
  },
  label: { fontWeight: '700' },
});
