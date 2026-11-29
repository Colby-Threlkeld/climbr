import { Redirect, Stack } from 'expo-router';

import { DemoProvider } from '@/dev/demo/DemoContext';
import { useTheme } from '@/theme/useTheme';

// Dev-only product demo: every Phase 1 screen with mock data, ahead of the steps that build them
// for real (approved exception to "don't pull work forward", Nov 29 2026). Production bundles
// redirect home, like the gallery.
export default function DemoLayout() {
  const { colors } = useTheme();
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <DemoProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </DemoProvider>
  );
}
