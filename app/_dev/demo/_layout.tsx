import { Redirect, Stack } from 'expo-router';
import { useEffect } from 'react';

import { FinaleProvider, useFinale } from '@/dev/demo/climb/Finale';
import { CrewProvider } from '@/dev/demo/crew/CrewContext';
import { DemoProvider } from '@/dev/demo/DemoContext';
import { useBrowserColorScheme } from '@/lib/useBrowserColorScheme';
import { setSchemeOverride } from '@/theme/schemeOverride';
import { useTheme } from '@/theme/useTheme';

// Dev-only product demo: every Phase 1 screen with mock data, ahead of the steps that build them
// for real (approved exception to "don't pull work forward", Nov 29 2026). Production bundles
// redirect home, like the gallery.
export default function DemoLayout() {
  const { scheme } = useTheme();
  useBrowserColorScheme(scheme);
  // Leaving the demo goes back to following the device, so the choice can't leak into the app.
  useEffect(() => () => setSchemeOverride(null), []);
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <DemoProvider>
      <CrewProvider>
        <FinaleProvider>
          <DemoStack />
        </FinaleProvider>
      </CrewProvider>
    </DemoProvider>
  );
}

function DemoStack() {
  const { colors } = useTheme();
  const { active } = useFinale();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      {/* The finale is its own transition, so the normal screen slide is off while it plays. */}
      <Stack.Screen name="(tabs)" options={{ animation: active ? 'none' : 'default' }} />
    </Stack>
  );
}
