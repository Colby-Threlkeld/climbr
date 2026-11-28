import { View, type ViewProps } from 'react-native';

import { borderWidth, radii, shadow, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// White on cream in light mode, `surface` (a tint of ink) in dark mode. Chalk & Glass: soft
// 20-pt corners, a hairline edge, and in light mode a resting shadow (shadows vanish on ink,
// so dark mode relies on the hairline). Cards are content, so they're always solid (D1).
export function Card({ style, ...rest }: ViewProps) {
  const { colors, isDark } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radii.card,
          borderWidth: borderWidth.hairline,
          borderColor: colors.hairline,
          padding: spacing.md,
          boxShadow: isDark ? undefined : shadow.card,
        },
        style,
      ]}
      {...rest}
    />
  );
}
