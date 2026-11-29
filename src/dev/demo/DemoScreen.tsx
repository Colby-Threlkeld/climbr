import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale, Text } from '@/components/ui';
import { borderWidth, layout, radii, size, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type DemoScreenProps = {
  title?: string;
  // Small line above the title, e.g. "Step 2 of 4" or "Route Reader".
  eyebrow?: string;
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
  eyebrow,
  back = true,
  children,
  footer,
  tabBarInset = false,
  headerRight,
}: DemoScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomGap = tabBarInset ? size.tabBar + insets.bottom : footer ? 0 : insets.bottom;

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
              <SampleTag />
            </View>
          </View>
          {title ? (
            <View style={styles.titleBlock}>
              {eyebrow ? (
                <Text variant="footnote" color="textSecondary">
                  {eyebrow}
                </Text>
              ) : null}
              <Text variant="largeTitle" role="heading" aria-level={1}>
                {title}
              </Text>
            </View>
          ) : null}
          {children}
        </View>
      </ScrollView>
      {footer ? (
        <View
          style={[
            styles.footer,
            {
              backgroundColor: colors.bg,
              borderColor: colors.hairline,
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

function BackButton() {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel="Back"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/_dev/demo'))}
      style={styles.back}
    >
      {/* A text chevron keeps the demo free of an icon dependency. */}
      <Text variant="headline" aria-hidden>
        ‹ Back
      </Text>
    </PressableScale>
  );
}

function SampleTag() {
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
  back: {
    minHeight: touch.min,
    paddingRight: spacing.md,
    justifyContent: 'center',
    borderRadius: radii.full,
  },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.full,
    borderWidth: borderWidth.hairline,
    borderStyle: 'dashed',
  },
  titleBlock: { gap: spacing.xxs },
  footer: {
    borderTopWidth: borderWidth.hairline,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.screen,
  },
  footerInner: { gap: spacing.xs },
});
