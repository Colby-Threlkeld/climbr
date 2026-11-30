import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptics } from '@/lib/haptics';
import { Material, PressableScale, Text } from '@/components/ui';
import { borderWidth, prominent, radii, size, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Preview of the step-06 tab bar: [ Home ] [ ◉ Capture ] [ Profile ]. Glass (decision D1 lists
// the tab bar), with capture as the raised orange ring in the middle.
const labels: Record<string, string> = { home: 'Home', capture: 'Capture', profile: 'Profile' };

export function DemoTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.wrap, { paddingBottom: insets.bottom, borderColor: colors.hairline }]}
      role="tablist"
    >
      <Material variant="regular" style={StyleSheet.absoluteFill} />
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const label = labels[route.name] ?? route.name;
          const go = () => {
            haptics.selection();
            if (!focused) navigateToTab(route.key);
          };
          if (route.name === 'capture') {
            return (
              <PressableScale
                key={route.key}
                role="tab"
                aria-selected={focused}
                accessibilityLabel="Capture"
                onPress={go}
                style={styles.captureSlot}
                hoverWash={false}
              >
                <View
                  style={[
                    styles.capture,
                    {
                      backgroundColor: colors.accent,
                      backgroundImage: prominent.light,
                      boxShadow: prominent.shadow[scheme],
                      borderColor: colors.bg,
                    },
                  ]}
                >
                  <View style={[styles.captureDot, { borderColor: colors.onAccent }]} />
                </View>
              </PressableScale>
            );
          }
          return (
            <PressableScale
              key={route.key}
              role="tab"
              aria-selected={focused}
              accessibilityLabel={label}
              onPress={go}
              style={styles.tab}
            >
              <View
                aria-hidden
                style={[
                  styles.indicator,
                  { backgroundColor: focused ? colors.textPrimary : 'transparent' },
                ]}
              />
              {/* textPrimary only on glass (D1): the active tab is shown by weight + indicator. */}
              <Text variant="footnote" style={focused ? styles.on : null}>
                {label}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: borderWidth.hairline,
  },
  row: {
    height: size.tabBar,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.md,
  },
  tab: {
    minWidth: touch.min * 2,
    minHeight: touch.min,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    borderRadius: radii.full,
  },
  indicator: { width: size.stageDot, height: size.sliderTrack, borderRadius: radii.full },
  on: { fontWeight: type.headline.fontWeight },
  captureSlot: { borderRadius: radii.full, marginTop: -spacing.xl },
  capture: {
    width: touch.capture,
    height: touch.capture,
    borderRadius: radii.full,
    borderWidth: borderWidth.thick * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureDot: {
    width: size.stageDot,
    height: size.stageDot,
    borderRadius: radii.full,
    borderWidth: borderWidth.thick * 2,
  },
});
