import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { size } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// One icon set for the whole app. Ionicons' iOS-style outline/filled pairs are the closest
// cross-platform match to SF Symbols, and they work on web, Android and Expo Go with no
// native build (SF Symbols via expo-symbols are iOS-only; a later step can swap them in there).
export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Icon({
  name,
  size: glyph = 'md',
  color,
  tint = false,
}: {
  name: IconName;
  size?: keyof typeof size.glyph;
  // A resolved color; defaults to the primary text color. Inside glass, prefer `tint` or the
  // default: they resolve inside the glass's light scope, a color passed in from outside won't.
  color?: string;
  tint?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Ionicons
      name={name}
      size={size.glyph[glyph]}
      color={color ?? (tint ? colors.tint : colors.textPrimary)}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
