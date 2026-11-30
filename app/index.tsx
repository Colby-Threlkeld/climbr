import { router } from 'expo-router';
import { Image, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BetaDots, type BetaMove } from '@/components/overlay/BetaDots';
import { Button, GlassBackdrop, GradeBadge, Material, Text, useToast } from '@/components/ui';
import { borderWidth, layout, radii, size, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Placeholder Home until the tab shell (step 06) and real history (step 38) exist.
// Chalk & Glass, sharpened (UI overhaul, Nov 2026): the hero shows what the app DOES (numbered
// suggested beta over a wall), glass chrome floats only over that photo (decision D1), and a
// three-step strip explains the flow. The wall photo is a dev-only, CC BY-SA asset
// (assets/dev/ATTRIBUTION.md), so production shows the designed empty state instead.
const sampleWall = require('../assets/dev/gym-wall.jpg');
const SAMPLE_ASPECT = 1440 / 960; // the photo's own width / height, for the dot crop maths

// Hand-placed example beta on the sample photo's yellow problem, normalized to the photo
// (rule 14). Example data only: it previews Route Reader and is labelled as such on screen.
const exampleBeta: readonly BetaMove[] = [
  { n: 1, limb: 'LF', x: 0.28, y: 0.822 },
  { n: 2, limb: 'RF', x: 0.41, y: 0.75 },
  { n: 3, limb: 'LH', x: 0.252, y: 0.5 },
  { n: 4, limb: 'RH', x: 0.366, y: 0.53 },
  { n: 5, limb: 'LH', x: 0.306, y: 0.334 },
  { n: 6, limb: 'RH', x: 0.266, y: 0.215 },
];

const steps = [
  { n: 1, title: 'Photo', note: 'Snap the problem' },
  { n: 2, title: 'Holds', note: 'We find them' },
  { n: 3, title: 'Beta', note: 'Suggested for your reach' },
] as const;

export default function Index() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  // Tablet landscape / desktop: hero beside the copy instead of a stretched phone column.
  const wide = useWindowDimensions().width >= layout.wideBreakpoint;

  return (
    // Glass controls need something to refract: a fixed, faint brand light behind the page.
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={[
          styles.page,
          wide && styles.pageWide,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl },
        ]}
      >
        <View style={[styles.column, wide && styles.columnWide]}>
          <View style={wide ? styles.heroSlotWide : null}>
            {__DEV__ ? <SampleWallHero /> : <EmptyWallHero />}
          </View>

          <View style={[styles.side, wide && styles.sideWide]}>
            <View style={styles.copy}>
              <Text variant="display" role="heading" aria-level={1}>
                Stuck on a problem?
              </Text>
              <Text variant="body" color="textSecondary" style={styles.lede}>
                Point your camera at the wall. Cruxshot finds the holds and suggests beta that fits
                your reach.
              </Text>
            </View>

            <HowItWorks />

            {/* Primary action at the bottom of the column, where a thumb reaches (design-system). */}
            <View style={[styles.actions, wide && styles.actionsWide]}>
              <Button
                label="Read a route"
                onPress={() =>
                  toast({ message: 'Route Reader arrives in a later build.', tone: 'info' })
                }
              />
              {/* Dev-only entry point: Expo Go has no URL bar to type /_dev/gallery into. */}
              {__DEV__ ? (
                <>
                  <Button
                    label="Product demo"
                    variant="ghost"
                    onPress={() => router.push('/_dev/demo')}
                  />
                  <Button
                    label="Component gallery"
                    variant="ghost"
                    onPress={() => router.push('/_dev/gallery')}
                  />
                </>
              ) : null}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// Photo → Holds → Beta, as three numbered stops on a hairline, like stages on a route card.
function HowItWorks() {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="list"
      aria-label="How it works"
      style={[styles.steps, { borderColor: colors.hairline }]}
    >
      {steps.map((s) => (
        <View key={s.n} accessibilityRole="listitem" style={styles.step}>
          <View aria-hidden style={[styles.stepNumber, { borderColor: colors.textPrimary }]}>
            <Text variant="footnote" dense style={styles.stepNumberText}>
              {s.n}
            </Text>
          </View>
          <Text variant="headline">{s.title}</Text>
          <Text variant="footnote" color="textSecondary">
            {s.note}
          </Text>
        </View>
      ))}
    </View>
  );
}

// Dev: a real wall with example suggested beta under glass chrome, labelled as a sample so
// nobody mistakes it for a scan.
function SampleWallHero() {
  return (
    <View style={styles.heroGroup}>
      <GlassBackdrop
        style={styles.hero}
        // One image to screen readers (VoiceOver reads it as a single element), but not a
        // keyboard tab stop: on web `accessible` alone makes a View focusable with no ring.
        accessible
        focusable={false}
        role="img"
        aria-label="Example: suggested beta for a V4 on a sample wall, six numbered moves"
      >
        <Image
          source={sampleWall}
          // width/height 100%: absoluteFill alone leaves react-native-web drawing the photo at
          // its natural 1280×720 and clipping it, so "cover" never happened on web.
          style={[StyleSheet.absoluteFill, styles.fill]}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
          alt=""
        />
        <BetaDots moves={exampleBeta} imageAspect={SAMPLE_ASPECT} />
        <View style={styles.heroChrome}>
          <GradeBadge grade="V4" size="lg" material="glass" />
          {/* Radius on the Material itself, or web blur corners stay square (CLAUDE.md). */}
          <Material variant="regular" style={styles.heroLabel}>
            <Text variant="headline">Sample wall</Text>
            {/* textPrimary only on glass (D1). */}
            <Text variant="footnote">Example beta · 6 moves</Text>
          </Material>
        </View>
      </GlassBackdrop>
      <Text variant="footnote" color="textSecondary">
        Dev preview, not a real scan. Photo: Strubbl, CC BY-SA 4.0 (Wikimedia Commons)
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
  // Desktop: center the two-column block vertically instead of pinning it to the top.
  pageWide: { justifyContent: 'center', paddingHorizontal: spacing.xxxl },
  // One readable column on phones and portrait tablets; left-aligned text inside it.
  column: {
    flexGrow: 1,
    width: '100%',
    maxWidth: layout.maxContent,
    alignSelf: 'center',
    gap: spacing.xl,
  },
  columnWide: {
    flexGrow: 0,
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: layout.maxWide,
    gap: spacing.xxxl,
  },
  // The photo gets a bit more room than the copy; the copy keeps a readable measure.
  heroSlotWide: { flexGrow: 6, flexShrink: 1, flexBasis: 0 },
  side: { flexGrow: 1, gap: spacing.xl },
  sideWide: { flexGrow: 5, flexShrink: 1, flexBasis: 0, maxWidth: layout.maxContent },
  heroGroup: { gap: spacing.xs },
  hero: {
    aspectRatio: 4 / 3,
    borderRadius: radii.hero,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  fill: { width: '100%', height: '100%' },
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
  steps: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: borderWidth.hairline,
  },
  step: { flex: 1, gap: spacing.xxs },
  stepNumber: {
    width: size.stageDot,
    height: size.stageDot,
    borderRadius: radii.full,
    borderWidth: borderWidth.thick,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxs,
  },
  stepNumberText: { fontVariant: ['tabular-nums'] },
  // marginTop auto pushes the actions to the bottom on tall phones.
  actions: { marginTop: 'auto', gap: spacing.xs },
  // Side by side on desktop there's no thumb zone to reach for, so the action follows the copy.
  // Side by side on desktop so the ghost button's padding doesn't read as a stray indent.
  actionsWide: { marginTop: 0, flexDirection: 'row', alignItems: 'center' },
});
