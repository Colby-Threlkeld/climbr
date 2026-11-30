import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassLayer, Icon, Material, PressableScale, Text, type IconName } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { liquid, radii, size, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Preview of the step-06 tab bar, iOS 26 style: a floating glass capsule inset from the screen
// edges. Each tab is an icon over a small label, like every Apple app; the active tab sits on a
// glass lens with a filled, blue icon (outline when inactive, Apple's SF Symbols convention).
const tabs: Record<string, { label: string; icon: IconName; active: IconName }> = {
  home: { label: 'Home', icon: 'home-outline', active: 'home' },
  capture: { label: 'Capture', icon: 'camera-outline', active: 'camera' },
  profile: { label: 'Profile', icon: 'person-circle-outline', active: 'person-circle' },
};

export function DemoTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    // Outer row spans the screen (and lets taps through) so the capsule can center on desktop.
    <View
      pointerEvents="box-none"
      style={[styles.dock, { bottom: Math.max(insets.bottom, spacing.sm) }]}
    >
      <View style={[styles.bar, { boxShadow: liquid.lift[scheme] }]} role="tablist">
        <Material variant="regular" style={[StyleSheet.absoluteFill, styles.pill]} />
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const tab = tabs[route.name] ?? { label: route.name, icon: 'ellipse', active: 'ellipse' };
          // Tab switches don't animate (they're peers, used 100+ times a day); only the press.
          const go = () => {
            haptics.selection();
            if (!focused) navigateToTab(route.key);
          };
          return (
            <PressableScale
              key={route.key}
              role="tab"
              aria-selected={focused}
              accessibilityLabel={tab.label}
              onPress={go}
              glass
              style={styles.tab}
            >
              {focused ? <GlassLayer tone="lens" /> : null}
              <Icon
                name={focused ? tab.active : tab.icon}
                color={focused ? colors.tint : colors.textPrimary}
              />
              <Text variant="caption" style={focused ? styles.labelOn : null}>
                {tab.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  bar: {
    width: '100%',
    height: size.tabBar,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xxs,
    borderRadius: radii.full,
    maxWidth: touch.capture * 5,
  },
  pill: { borderRadius: radii.full },
  tab: {
    flex: 1,
    minHeight: size.tabBar - spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs / 2,
    borderRadius: radii.full,
  },
  // Bold, not blue: small blue text misses 4.5:1 on glass. The icon (3:1) carries the blue.
  labelOn: { fontWeight: type.headline.fontWeight },
});
