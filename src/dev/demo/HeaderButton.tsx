import { StyleSheet } from 'react-native';

import { GlassLayer, Icon, PressableScale, type IconName } from '@/components/ui';
import { liquid, radii, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// The round glass button every demo header control shares (back, preview state, light/dark).
export function HeaderButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  const { scheme } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      glass
      style={[styles.button, { boxShadow: liquid.lift[scheme] }]}
    >
      <GlassLayer />
      <Icon name={icon} size="md" />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: touch.min,
    height: touch.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
  },
});
