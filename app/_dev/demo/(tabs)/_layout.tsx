import { Tabs } from 'expo-router/js-tabs';

import { DemoTabBar } from '@/dev/demo/DemoTabBar';
import { useTheme } from '@/theme/useTheme';

// Preview of the step-06 tab shell: Home · Capture · Profile, with our own glass tab bar.
export default function DemoTabs() {
  const { colors } = useTheme();
  return (
    <Tabs
      tabBar={(props) => <DemoTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="capture" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
