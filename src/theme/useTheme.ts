import { useColorScheme } from 'react-native';

import { useSchemeOverride } from './schemeOverride';
import { colors, type ColorScheme, type ThemeColors } from './tokens';

export type Theme = {
  scheme: ColorScheme;
  isDark: boolean;
  colors: ThemeColors;
};

// Pure helper so the light/dark mapping can be unit-tested without a device.
export function themeFor(scheme: ColorScheme): Theme {
  return { scheme, isDark: scheme === 'dark', colors: colors[scheme] };
}

// Follows the device setting (prefers-color-scheme on web). Anything other than
// "dark" (including unknown/null) falls back to light. A manual choice wins over the device;
// today only the dev demo's toggle sets one (schemeOverride.ts).
export function useTheme(): Theme {
  const device = useColorScheme() === 'dark' ? 'dark' : 'light';
  return themeFor(useSchemeOverride() ?? device);
}
