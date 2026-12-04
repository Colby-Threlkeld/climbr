import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Icon,
  LiquidLens,
  Material,
  PressableScale,
  Text,
  useLiquidLens,
  type IconName,
} from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { liquid, radii, size, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { panLeft } from './climb/fall';
import { useFinale } from './climb/Finale';

// Preview of the step-06 tab bar, iOS 26 style: a floating glass capsule inset from the screen
// edges. Each tab is an icon over a small label, like every Apple app; the active tab sits on a
// glass lens with a blue icon. The lens is the same engine as every segmented control
// (`useLiquidLens`, decision D23): it drips from tab to tab, lifts when touched, and can be
// dragged across the bar, lighting up the tab under it. Letting go opens that tab.
const TAB_LIFT_X = 1.12; // a tab is already tall, so it grows less than a segment does
const TAB_LIFT_Y = 1.16;
// Rendering a new tab blocks the page for a moment (worst on web), and a spring that's running
// during that block just jumps. So a tap starts the drip first and opens the tab once the
// lens's head has arrived. It's short enough not to feel like waiting.
const OPEN_AFTER_MS = 140;
const tabs: Record<string, { label: string; icon: IconName; active: IconName }> = {
  home: { label: 'Home', icon: 'home-outline', active: 'home' },
  crew: { label: 'Crew', icon: 'people-outline', active: 'people' },
  capture: { label: 'Capture', icon: 'camera-outline', active: 'camera' },
  profile: { label: 'Profile', icon: 'person-circle-outline', active: 'person-circle' },
};

export function DemoTabBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // Rides in with Home at the end of onboarding, as part of the same page.
  const { clock } = useFinale();
  const panStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: panLeft(clock.get()) * height }],
  }));

  // The tab a tap is heading to, until it opens. It remembers which tab was open when tapped,
  // so it lapses by itself once the tab changes (no effect resetting state, which renders twice).
  const [tapped, setTapped] = useState<{ to: number; from: number } | null>(null);
  const pending = tapped && tapped.from === state.index ? tapped.to : null;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const lens = useLiquidLens({
    count: state.routes.length,
    index: pending ?? state.index,
    liftX: TAB_LIFT_X,
    liftY: TAB_LIFT_Y,
    onPick: (i) => {
      const route = state.routes[i];
      if (route && i !== state.index) navigateToTab(route.key);
    },
  });

  // Capture hides the bar while it records.
  const { tabBarStyle } = descriptors[state.routes[state.index].key].options;
  if (tabBarStyle && 'display' in tabBarStyle && tabBarStyle.display === 'none') return null;

  return (
    // Outer row spans the screen (and lets taps through) so the capsule can center on desktop.
    <Animated.View
      pointerEvents="box-none"
      style={[styles.dock, { bottom: Math.max(insets.bottom, spacing.sm) }, panStyle]}
    >
      <GestureDetector gesture={lens.gesture} touchAction="pan-y">
        <View style={[styles.bar, { boxShadow: liquid.lift[scheme] }]} role="tablist">
          <Material variant="regular" style={[StyleSheet.absoluteFill, styles.pill]} />
          {lens.ready ? (
            <Animated.View pointerEvents="none" style={[styles.lens, lens.lensStyle]}>
              <LiquidLens lift={lens.lift} />
            </Animated.View>
          ) : null}
          {state.routes.map((route, index) => {
            // While dragging, the tab under the lens lights up instead of the open one.
            const focused = (lens.hovered ?? pending ?? state.index) === index;
            const tab = tabs[route.name] ?? {
              label: route.name,
              icon: 'ellipse',
              active: 'ellipse',
            };
            const go = () => {
              if (!lens.tapAllowed()) return;
              haptics.selection();
              if (state.index === index) return;
              setTapped({ to: index, from: state.index });
              if (timer.current) clearTimeout(timer.current);
              timer.current = setTimeout(() => navigateToTab(route.key), OPEN_AFTER_MS);
            };
            return (
              <PressableScale
                key={route.key}
                role="tab"
                aria-selected={state.index === index}
                onLayout={(e) => {
                  const { x, width } = e.nativeEvent.layout;
                  lens.setSlot(index, x, width);
                }}
                accessibilityLabel={tab.label}
                onPress={go}
                glass
                style={styles.tab}
              >
                <Icon
                  name={focused ? tab.active : tab.icon}
                  color={focused ? colors.tint : colors.textPrimary}
                />
                <Text variant="caption" dense style={focused ? styles.labelOn : null}>
                  {tab.label}
                </Text>
              </PressableScale>
            );
          })}
        </View>
      </GestureDetector>
    </Animated.View>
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
  lens: {
    position: 'absolute',
    left: 0,
    top: spacing.xxs,
    bottom: spacing.xxs,
    borderRadius: radii.full,
  },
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
