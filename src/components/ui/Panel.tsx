import { StyleSheet, View } from 'react-native';

import { radii, shadow } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// The solid background behind a page's main boxes: cards, lists, Home tiles (decision D7). Put
// it first inside the box. Never see-through: glass is for controls, and boxes hold the content
// people came to read.
export function PanelLayer() {
  const { colors, scheme } = useTheme();
  return (
    <View
      testID="panel"
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          borderRadius: radii.card,
          borderCurve: 'continuous',
          backgroundColor: colors.surface,
          boxShadow: shadow.card[scheme],
        },
      ]}
    />
  );
}
