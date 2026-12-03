import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { borderWidth, fontFamily, radii, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Icon } from './Icon';
import { Text } from './Text';

export type TextFieldProps = Omit<TextInputProps, 'style' | 'keyboardType' | 'inputMode'> & {
  label: string;
  error?: string;
  // Number pad on phones (native keyboardType + web inputMode), e.g. height/wingspan in cm.
  numeric?: boolean;
  // Email keyboard (with @ and .) and no auto-capitals, autocorrect or spellcheck.
  email?: boolean;
};

export function TextField({
  label,
  error,
  numeric = false,
  email = false,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  // The focus ring is ink/mist, not blue: one ring color that reads on every surface.
  // Solid, not glass, so what you type is easy to read. 1 pt edge at rest, 2 pt ring on focus
  // or error. The padding gives back the difference, so the text never moves.
  const ringColor = error ? colors.danger : focused ? colors.focusRing : colors.controlEdge;
  const ring = error || focused ? borderWidth.thick : borderWidth.hairline;
  const ringInset = { borderWidth: ring, paddingHorizontal: spacing.md + borderWidth.thick - ring };

  return (
    <View style={styles.wrapper}>
      <Text variant="subhead" color="textSecondary">
        {label}
      </Text>
      <TextInput
        // Screen readers announce the label and, if present, the error with the field.
        accessibilityLabel={error ? `${label}, ${error}` : label}
        keyboardType={numeric ? 'decimal-pad' : email ? 'email-address' : 'default'}
        inputMode={numeric ? 'decimal' : email ? 'email' : 'text'}
        autoCapitalize={email ? 'none' : undefined}
        autoCorrect={email ? false : undefined}
        spellCheck={email ? false : undefined}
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
          ringInset,
          type.body,
          fontFamily ? { fontFamily } : null,
          {
            backgroundColor: colors.surface,
            color: colors.textPrimary,
            borderColor: ringColor,
          },
        ]}
        {...rest}
      />
      {error ? (
        // Red icon, normal text: red words fail AA over the front mountains (B3).
        <View style={styles.error}>
          <Icon name="alert-circle" size="sm" color={colors.danger} />
          <Text variant="footnote" style={styles.errorText}>
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  error: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  errorText: { flexShrink: 1 },
  input: {
    // Needed on web: react-native-web leaves inputs unpositioned, and browsers paint positioned
    // elements (like a card's glass layer) over those, which hides what you type.
    position: 'relative',
    minHeight: touch.min,
    borderRadius: radii.control,
    // The border is the focus ring. On web, the browser's own outline would cover it with a dark
    // line, which you can't see in dark mode.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});
