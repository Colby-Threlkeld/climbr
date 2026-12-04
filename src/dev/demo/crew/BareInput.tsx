import { useState, type ComponentRef, type Ref } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { borderWidth, fontFamily, spacing, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// A borderless text field for composers (Log a session, comments), the way Instagram and
// Strava write a caption: the text sits right in the card. Focus shows as an ink underline,
// since there's no box to ring (CLAUDE.md: draw your own focus, hide the browser's).
export function BareInput({
  large = false,
  ref,
  style,
  onFocus,
  onBlur,
  ...rest
}: Omit<TextInputProps, 'style'> & {
  large?: boolean;
  style?: TextInputProps['style'];
  ref?: Ref<ComponentRef<typeof TextInput>>; // React 19: ref is a plain prop
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const t = large ? type.title3 : type.body;
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={colors.textSecondary}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[
        styles.input,
        {
          fontFamily,
          fontSize: t.fontSize,
          lineHeight: t.lineHeight,
          fontWeight: t.fontWeight,
          letterSpacing: t.letterSpacing,
          color: colors.textPrimary,
          borderBottomColor: focused ? colors.focusRing : 'transparent',
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    position: 'relative',
    paddingVertical: spacing.xs,
    borderBottomWidth: borderWidth.thick,
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});
