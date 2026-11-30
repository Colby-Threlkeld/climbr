import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { borderWidth, fontFamily, radii, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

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
  // Ink/mist focus ring, not blue: one ring color that reads on every surface.
  // At rest the field is a white (surface) well with a visible controlEdge, so it can't be
  // mistaken for a chalk-filled chip or button.
  const ringColor = error ? colors.danger : focused ? colors.focusRing : colors.controlEdge;
  // 1 pt edge at rest, 2 pt ring on focus/error. The padding gives back the difference so the
  // text never moves when the ring thickens.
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
          { backgroundColor: colors.surface, color: colors.textPrimary, borderColor: ringColor },
        ]}
        {...rest}
      />
      {error ? (
        <Text variant="footnote" color="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  input: {
    minHeight: touch.min,
    borderRadius: radii.control,
  },
});
