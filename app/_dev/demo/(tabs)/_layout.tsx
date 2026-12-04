import { Tabs } from 'expo-router/js-tabs';

import { DemoTabBar } from '@/dev/demo/DemoTabBar';
import { useTheme } from '@/theme/useTheme';

// Home · Crew · Capture · Profile, with our own glass tab bar. Crew is a demo-only concept
// (decision S1); step 06 still builds three tabs.
export default function DemoTabs() {
  const { colors } = useTheme();
  return (
    <Tabs
      tabBar={(props) => <DemoTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="crew" />
      <Tabs.Screen name="capture" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
