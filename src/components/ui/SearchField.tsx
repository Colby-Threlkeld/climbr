import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { borderWidth, fontFamily, radii, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

export type SearchFieldProps = {
  label: string; // for screen readers: the magnifying glass is the visible label
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

// An iOS-style search bar: a solid capsule with a magnifying glass, and a button to clear it.
export function SearchField({ label, value, onChangeText, placeholder }: SearchFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const ring = focused ? borderWidth.thick : borderWidth.hairline;
  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.surface,
          borderColor: focused ? colors.focusRing : colors.controlEdge,
          borderWidth: ring,
          // Gives back the thicker ring's width, so the text doesn't shift on focus.
          paddingLeft: spacing.md + borderWidth.thick - ring,
        },
      ]}
    >
      <Icon name="search" size="md" color={colors.textSecondary} />
      <TextInput
        accessibilityLabel={label}
        role="searchbox"
        inputMode="search"
        enterKeyHint="search"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          type.body,
          fontFamily ? { fontFamily } : null,
          { color: colors.textPrimary },
        ]}
      />
      {value ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText('')}
          style={styles.clear}
        >
          <Icon name="close" size="sm" color={colors.textSecondary} />
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: touch.min,
    borderRadius: radii.full,
  },
  input: {
    position: 'relative', // see TextField: otherwise web can paint a layer over the text
    flex: 1,
    minWidth: 0, // or a long placeholder pushes the clear button out
    minHeight: touch.min,
    paddingRight: spacing.md,
    // The whole bar shows the focus ring. Browsers ignore a width of 0 on their own ring unless
    // the style is set too.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  clear: {
    width: touch.min,
    height: touch.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
  },
});
