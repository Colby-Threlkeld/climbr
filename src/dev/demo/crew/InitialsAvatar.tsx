import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { radii, size, touch, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// One style for everyone (D33's palette rule): blue initials on a soft blue circle. It used to
// give each climber a gym color, which put six extra colors on Crew.

// Initials, not photos: the demo has no real people. Decorative, since the name is beside it.
export function InitialsAvatar({
  name,
  large = false,
  px: sizePx,
}: {
  name: string;
  large?: boolean;
  px?: number; // any other size, e.g. stacked faces
}) {
  const { colors } = useTheme();
  const px = sizePx ?? (large ? size.avatar : touch.min);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
    .toUpperCase();
  return (
    <View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.circle,
        { width: px, height: px, backgroundColor: withAlpha(colors.tint, 0.14) },
      ]}
    >
      <Text
        variant={large ? 'title2' : sizePx && sizePx < touch.min ? 'caption' : 'headline'}
        dense
        color="tint"
        style={styles.initials}
      >
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  initials: { fontWeight: '800' },
  circle: { borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' },
});
