import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import {
  fontFamily,
  handwritten,
  roundedFamily,
  textScale,
  titleStyle,
  type,
  type ColorToken,
  type TypeVariant,
} from '@/theme/tokens';
import { useTitleFontReady } from '@/theme/TitleFont';
import { useTheme } from '@/theme/useTheme';

// Only colors meant for reading. `accent` is deliberately excluded: never blue body text.
// `inverse` is text on an ink/white-inverted fill (selected chips/segments).
// `danger` is only for form error messages; other status colors are icons and badges only.
const textColorToken = {
  textPrimary: 'textPrimary',
  textSecondary: 'textSecondary',
  onAccent: 'onAccent',
  inverse: 'bg',
  danger: 'danger',
  // Short links and labels only ("Edit", the active tab): never paragraphs (rule 10).
  tint: 'tint',
} as const satisfies Record<string, ColorToken>;

export type TextColor = keyof typeof textColorToken;

export type TextProps = RNTextProps & {
  variant?: TypeVariant;
  color?: TextColor;
  // Dense overlays (hold numbers, legends) cap accessibility scaling so labels don't collide.
  dense?: boolean;
  // Keeps the system font on a size that's normally handwritten (Home's greeting, D19).
  system?: boolean;
};

export function Text({
  variant = 'body',
  color = 'textPrimary',
  dense = false,
  system = false,
  style,
  ...rest
}: TextProps) {
  const theme = useTheme();
  const titleFont = useTitleFontReady() && !system && handwritten.includes(variant);
  return (
    <RNText
      maxFontSizeMultiplier={dense ? textScale.denseMax : undefined}
      style={[
        type[variant],
        { color: theme.colors[textColorToken[color]] },
        titleFont
          ? titleStyle
          : variant === 'stat' && roundedFamily
            ? { fontFamily: roundedFamily }
            : fontFamily
              ? { fontFamily }
              : null,
        style,
      ]}
      {...rest}
    />
  );
}
