import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MountainBackdrop } from '@/components/scenery/MountainBackdrop';
import { SketchUnderline, Text } from '@/components/ui';
import { borderWidth, layout, radii, size, spacing, touch, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { CLIMB_SINK, panLeft } from './climb/fall';
import { useFinale } from './climb/Finale';
import { HeaderButton } from './HeaderButton';
import { ThemeToggle } from './ThemeToggle';

export type DemoScreenProps = {
  title?: string;
  systemTitle?: boolean; // the system font instead of the handwritten one (Home)
  // Context under the title (iOS 26 puts it below, so the title leads), e.g. "Yellow problem".
  subtitle?: string;
  // Sits beside the title, e.g. a grade tag.
  titleRight?: ReactNode;
  // A button at the right edge of the title row, e.g. Post.
  titleAction?: ReactNode;
  back?: boolean;
  children: ReactNode;
  // Bottom-anchored actions (design-system: primary actions at the bottom, in thumb reach).
  footer?: ReactNode;
  // Leaves room for the tab bar on tab screens.
  tabBarInset?: boolean;
  headerRight?: ReactNode;
  // Sign-up screens (D20): the header and title stay put, and only what's below them scrolls.
  // There's no "Sample data" tag, because there's no data on them yet.
  pinned?: boolean;
  // Home only: pans up into view at the end of onboarding (climb/Finale.tsx).
  arrival?: boolean;
};

// Every demo screen: back control, a "Sample data" tag so nobody mistakes mock results for real
// ones, one readable column, and a sticky footer for the main action.
export function DemoScreen({
  title,
  systemTitle = false,
  subtitle,
  titleRight,
  titleAction,
  back = true,
  children,
  footer,
  tabBarInset = false,
  headerRight,
  pinned = false,
  arrival = false,
}: DemoScreenProps) {
  const { clock, arrived } = useFinale();
  const { height } = useWindowDimensions();
  // The mountains move less than the page because they're further away. Both settle at 0.
  const sink = useDerivedValue(() => (arrival ? panLeft(clock.get()) * CLIMB_SINK : 0));
  const panStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: arrival ? panLeft(clock.get()) * height : 0 }],
  }));
  const { colors } = useTheme();
  // The mountains have faded into the sky by the bottom of the page (D17), so content does too.
  const ground = colors.bg;
  const insets = useSafeAreaInsets();
  // The footer floats over the content (iOS 26), so the scroll view reserves its height.
  const [footerHeight, setFooterHeight] = useState(0);
  const bottomGap = tabBarInset
    ? size.tabBar + Math.max(insets.bottom, spacing.sm) + spacing.sm
    : footer
      ? footerHeight
      : insets.bottom;

  const top = (
    <>
      <View style={styles.header}>
        {back ? <BackButton /> : <View />}
        <View style={styles.headerRight}>
          {headerRight}
          <ThemeToggle />
          {pinned ? null : <SampleTag />}
        </View>
      </View>
      {title ? (
        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            <Text
              variant="largeTitle"
              system={systemTitle}
              role="heading"
              aria-level={1}
              style={styles.title}
            >
              {title}
            </Text>
            {/* Own wrapper: GradeBadge aligns itself to the top, so center the box around it. */}
            {titleRight ? <View>{titleRight}</View> : null}
            {titleAction ? <View style={styles.titleAction}>{titleAction}</View> : null}
          </View>
          <SketchUnderline seed={title.length} />
          {subtitle ? (
            <Text variant="subhead" color="textSecondary">
              {subtitle}
            </Text>
          ) : null}
        </View>
      ) : null}
    </>
  );

  return (
    <View style={styles.root} onLayout={arrival ? arrived : undefined}>
      <MountainBackdrop sink={sink} />
      {/* Moved, never faded: this holds glass. */}
      <Animated.View style={[styles.page, panStyle]}>
        {pinned ? (
          <View style={[styles.pinned, { paddingTop: insets.top + spacing.xs }]}>
            <View style={[styles.column, styles.pinnedColumn]}>{top}</View>
          </View>
        ) : null}
        <ScrollView
          bounces={!pinned}
          overScrollMode={pinned ? 'never' : 'auto'}
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: pinned ? spacing.md : insets.top + spacing.xs,
              paddingBottom: bottomGap + (pinned ? spacing.sm : spacing.xl),
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.column, pinned && styles.fill]}>
            {pinned ? null : top}
            {children}
          </View>
        </ScrollView>
        {tabBarInset ? (
          // Scroll-edge effect behind the floating tab bar, so rows scrolling under the
          // glass fade out instead of showing through its labels.
          <View
            pointerEvents="none"
            style={[
              styles.tabEdge,
              {
                height: bottomGap,
                backgroundImage: `linear-gradient(0deg, ${withAlpha(ground, 1)} 35%, ${withAlpha(ground, 0)} 100%)`,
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
                backgroundImage: `linear-gradient(0deg, ${withAlpha(ground, 1)} 55%, ${withAlpha(ground, 0)} 100%)`,
                paddingBottom: insets.bottom + spacing.sm,
              },
            ]}
          >
            <View style={[styles.column, styles.footerInner]}>{footer}</View>
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}

// A round glass button with a chevron, not a text link.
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
  root: { flex: 1, overflow: 'hidden' },
  page: { flex: 1 },
  pinned: { paddingHorizontal: spacing.screen },
  pinnedColumn: { gap: spacing.sm },
  fill: { flexGrow: 1 },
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
  titleAction: { marginLeft: 'auto' },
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
