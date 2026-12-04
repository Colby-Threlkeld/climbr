import { View, type ViewProps } from 'react-native';

import { radii, spacing } from '@/theme/tokens';

import { PanelLayer } from './Panel';

// A solid box with clean 26-pt corners (decision D7).
export function Card({ style, children, ...rest }: ViewProps) {
  return (
    <View style={[{ borderRadius: radii.card, padding: spacing.md }, style]} {...rest}>
      <PanelLayer />
      {children}
    </View>
  );
}
