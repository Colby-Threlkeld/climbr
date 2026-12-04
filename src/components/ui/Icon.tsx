import Ionicons from '@expo/vector-icons/Ionicons';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { size, sketch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { customGlyphs, type IconName } from './glyphs';

export type { IconName };

// One clean icon set for the whole app (Ionicons, plus our chalk bag). Screens only ever use
// <Icon name=…/>, so the set can change again without touching them.
export function Icon({
  name,
  size: glyph = 'md',
  color,
  tint = false,
}: {
  name: IconName;
  size?: keyof typeof size.glyph;
  // A resolved color; defaults to the primary text color.
  color?: string;
  tint?: boolean;
}) {
  const { colors } = useTheme();
  const px = size.glyph[glyph];
  const ink = color ?? (tint ? colors.tint : colors.textPrimary);
  const custom: { d: string; wash?: string } | null =
    name in customGlyphs ? customGlyphs[name as keyof typeof customGlyphs] : null;
  return (
    <View aria-hidden accessibilityElementsHidden importantForAccessibility="no">
      {custom ? (
        <Svg width={px} height={px} viewBox={`0 0 ${sketch.icon.grid} ${sketch.icon.grid}`}>
          {custom.wash ? <Path d={custom.wash} fill={ink} /> : null}
          <Path
            d={custom.d}
            fill="none"
            stroke={ink}
            strokeWidth={(sketch.icon.line * sketch.icon.grid) / px}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : (
        <Ionicons
          name={name as Exclude<IconName, keyof typeof customGlyphs>}
          size={px}
          color={ink}
        />
      )}
    </View>
  );
}
