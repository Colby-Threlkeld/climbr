import { router } from 'expo-router';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, GlassBackdrop, GradeBadge, Material, Text, useToast } from '@/components/ui';
import { borderWidth, layout, radii, size, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Placeholder Home until the tab shell (step 06) and real history (step 38) exist.
// Chalk & Glass: the climber's wall is the hero, and glass chrome floats only over that photo
// (decision D1); everything else is solid. The wall photo is a dev-only, CC BY-SA asset
// (assets/dev/ATTRIBUTION.md), so production shows the empty state instead, which step 38
// needs anyway for a climber with no scans yet.
const sampleWall = require('../assets/dev/gym-wall.jpg');

export default function Index() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[
        styles.page,
        { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl },
      ]}
    >
      <View style={styles.column}>
        {__DEV__ ? <SampleWallHero /> : <EmptyWallHero />}

        <View style={styles.copy}>
          <Text variant="display" role="heading" aria-level={1}>
            Stuck on a problem?
          </Text>
          <Text variant="body" color="textSecondary" style={styles.lede}>
            Point your camera at the wall. Cruxshot finds the holds and suggests beta that fits your
            reach.
          </Text>
        </View>

        {/* Primary action at the bottom of the column, where a thumb reaches (design-system). */}
        <View style={styles.actions}>
          <Button
            label="Read a route"
            onPress={() =>
              toast({ message: 'Route Reader arrives in a later build.', tone: 'info' })
            }
          />
          {/* Dev-only entry point: Expo Go has no URL bar to type /_dev/gallery into. */}
          {__DEV__ ? (
            <Button
              label="Component gallery"
              variant="ghost"
              onPress={() => router.push('/_dev/gallery')}
            />
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}

// Dev: a real wall under glass chrome, labelled as a sample so nobody mistakes it for a scan.
function SampleWallHero() {
  return (
    <View style={styles.heroGroup}>
      <GlassBackdrop style={styles.hero}>
        <Image
          source={sampleWall}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
          alt="Sample bouldering wall with colorful holds"
        />
        <View style={styles.heroChrome}>
          <GradeBadge grade="V4" size="lg" material="glass" />
          {/* Radius on the Material itself, or web blur corners stay square (CLAUDE.md). */}
          <Material variant="regular" style={styles.heroLabel}>
            <Text variant="headline">Sample wall</Text>
            {/* textPrimary only on glass (D1). */}
            <Text variant="footnote">Dev preview · not a real scan</Text>
          </Material>
        </View>
      </GlassBackdrop>
      <Text variant="footnote" color="textSecondary">
        Photo: Ka23 13, CC BY-SA 4.0 (Wikimedia Commons)
      </Text>
    </View>
  );
}

// Production / no scans yet: a solid chalk-tinted frame with a capture-ring mark, so the hero
// slot is designed rather than blank. It's content (no media behind it), so it's solid, not glass.
function EmptyWallHero() {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.hero,
        styles.empty,
        { backgroundColor: colors.surfaceAlt, borderColor: colors.hairline },
      ]}
    >
      <View aria-hidden style={[styles.ring, { borderColor: colors.textPrimary }]}>
        <View style={[styles.ringDot, { backgroundColor: colors.accent }]} />
      </View>
      <Text variant="headline">Your first wall goes here</Text>
      <Text variant="subhead" color="textSecondary" style={styles.emptyNote}>
        Scan a problem and its holds and suggested beta show up on Home.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: spacing.screen },
  // One readable column on tablet/desktop; left-aligned text inside it.
  column: {
    flexGrow: 1,
    width: '100%',
    maxWidth: layout.maxContent,
    alignSelf: 'center',
    gap: spacing.xl,
  },
  heroGroup: { gap: spacing.xs },
  hero: {
    aspectRatio: 4 / 3,
    borderRadius: radii.hero,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  heroChrome: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  heroLabel: {
    flexShrink: 1,
    borderRadius: radii.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    minHeight: touch.min,
    justifyContent: 'center',
  },
  empty: {
    borderWidth: borderWidth.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.xl,
  },
  ring: {
    width: touch.capture,
    height: touch.capture,
    borderRadius: radii.full,
    borderWidth: borderWidth.thick,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  ringDot: {
    width: size.stageDot,
    height: size.stageDot,
    borderRadius: radii.full,
  },
  emptyNote: { textAlign: 'center' },
  copy: { gap: spacing.sm },
  lede: { maxWidth: layout.maxContent },
  // marginTop auto pushes the actions to the bottom on tall phones.
  actions: { marginTop: 'auto', gap: spacing.xs },
});
