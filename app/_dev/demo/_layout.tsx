import { Redirect, Stack } from 'expo-router';
import { useEffect } from 'react';

import { DemoProvider } from '@/dev/demo/DemoContext';
import { useBrowserColorScheme } from '@/lib/useBrowserColorScheme';
import { setSchemeOverride } from '@/theme/schemeOverride';
import { useTheme } from '@/theme/useTheme';

// Dev-only product demo: every Phase 1 screen with mock data, ahead of the steps that build them
// for real (approved exception to "don't pull work forward", Nov 29 2026). Production bundles
// redirect home, like the gallery.
export default function DemoLayout() {
  const { colors, scheme } = useTheme();
  useBrowserColorScheme(scheme);
  // Leaving the demo goes back to following the device, so the choice can't leak into the app.
  useEffect(() => () => setSchemeOverride(null), []);
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <DemoProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </DemoProvider>
  );
}
