import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui';
import { borderWidth, layout, radii, size, spacing, touch, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { HeaderButton } from './HeaderButton';
import { ThemeToggle } from './ThemeToggle';

export type DemoScreenProps = {
  title?: string;
  // Context under the title (iOS 26 puts it below, so the title leads), e.g. "Yellow problem".
  subtitle?: string;
  // Sits beside the title, e.g. a grade tag.
  titleRight?: ReactNode;
  back?: boolean;
  children: ReactNode;
  // Bottom-anchored actions (design-system: primary actions at the bottom, in thumb reach).
  footer?: ReactNode;
  // Leaves room for the tab bar on tab screens.
  tabBarInset?: boolean;
  headerRight?: ReactNode;
};

// Every demo screen: back control, a "Sample data" tag so nobody mistakes mock results for real
// ones, one readable column, and a sticky footer for the main action.
export function DemoScreen({
  title,
  subtitle,
  titleRight,
  back = true,
  children,
  footer,
  tabBarInset = false,
  headerRight,
}: DemoScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  // The footer floats over the content (iOS 26), so the scroll view reserves its height.
  const [footerHeight, setFooterHeight] = useState(0);
  const bottomGap = tabBarInset
    ? size.tabBar + Math.max(insets.bottom, spacing.sm) + spacing.sm
    : footer
      ? footerHeight
      : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.xs, paddingBottom: bottomGap + spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.column}>
          <View style={styles.header}>
            {back ? <BackButton /> : <View />}
            <View style={styles.headerRight}>
              {headerRight}
              <ThemeToggle />
              <SampleTag />
            </View>
          </View>
          {title ? (
            <View style={styles.titleBlock}>
              <View style={styles.titleRow}>
                <Text variant="largeTitle" role="heading" aria-level={1} style={styles.title}>
                  {title}
                </Text>
                {/* Own wrapper: GradeBadge aligns itself to the top, so center the box around it. */}
                {titleRight ? <View>{titleRight}</View> : null}
              </View>
              {subtitle ? (
                <Text variant="subhead" color="textSecondary">
                  {subtitle}
                </Text>
              ) : null}
            </View>
          ) : null}
          {children}
        </View>
      </ScrollView>
      {tabBarInset ? (
        // Scroll-edge effect behind the floating tab bar, so rows scrolling under the glass
        // fade out instead of showing through its labels.
        <View
          pointerEvents="none"
          style={[
            styles.tabEdge,
            {
              height: bottomGap,
              backgroundImage: `linear-gradient(0deg, ${withAlpha(colors.bg, 1)} 35%, ${withAlpha(colors.bg, 0)} 100%)`,
            },
          ]}
        />
      ) : null}
      {footer ? (
        <View
          onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}
          style={[
            styles.footer,
            {
              // Scroll-edge effect: content fades out under the floating buttons instead of
              // being cut by a hard bar.
              backgroundImage: `linear-gradient(0deg, ${withAlpha(colors.bg, 1)} 55%, ${withAlpha(colors.bg, 0)} 100%)`,
              paddingBottom: insets.bottom + spacing.sm,
            },
          ]}
        >
          <View style={[styles.column, styles.footerInner]}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}

// iOS 26 navigation: a round glass button with a chevron, not a text link.
export function BackButton({ onPress, label = 'Back' }: { onPress?: () => void; label?: string }) {
  return (
    <HeaderButton
      icon="chevron-back"
      label={label}
      onPress={
        onPress ?? (() => (router.canGoBack() ? router.back() : router.replace('/_dev/demo')))
      }
    />
  );
}

export function SampleTag() {
  const { colors } = useTheme();
  return (
    <View style={[styles.tag, { borderColor: colors.controlEdge }]}>
      <Text variant="footnote" color="textSecondary">
        Sample data
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.screen },
  column: { width: '100%', maxWidth: layout.maxContent, alignSelf: 'center', gap: spacing.xl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touch.min,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.full,
    borderWidth: borderWidth.hairline,
    borderStyle: 'dashed',
  },
  titleBlock: { gap: spacing.xxs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flexShrink: 1 },
  tabEdge: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.screen,
  },
  footerInner: { gap: spacing.xs },
});
