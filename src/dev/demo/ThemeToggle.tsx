import { haptics } from '@/lib/haptics';
import { setSchemeOverride } from '@/theme/schemeOverride';
import { useTheme } from '@/theme/useTheme';

import { HeaderButton } from './HeaderButton';

// Demo-only light/dark button. It shows where a tap takes you: a moon in light mode, a sun in
// dark. Starts on the device setting; the demo layout clears the choice when you leave.
export function ThemeToggle() {
  const { isDark } = useTheme();
  return (
    <HeaderButton
      icon={isDark ? 'sunny' : 'moon'}
      label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onPress={() => {
        haptics.selection();
        setSchemeOverride(isDark ? 'light' : 'dark');
      }}
    />
  );
}
