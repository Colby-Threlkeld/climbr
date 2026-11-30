import { View, type ViewProps } from 'react-native';

import { radii, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// iOS grouped card: white (dark gray in dark mode) on the gray page, 26-pt continuous corners
// (the "squircle" Apple uses everywhere), no border and no shadow. The page/card contrast does
// the separating, as in Settings and Health. Cards are content, so they're always solid (D1).
export function Card({ style, ...rest }: ViewProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radii.card,
          borderCurve: 'continuous',
          padding: spacing.md,
        },
        style,
      ]}
      {...rest}
    />
  );
}
