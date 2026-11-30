import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BetaDots } from '@/components/overlay/BetaDots';
import { Button, Icon, Text, type IconName } from '@/components/ui';
import { sequences, WALL_ASPECT } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { WallPhoto } from '@/dev/demo/Overlays';
import { size, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Screen 1: value prop + Get started (screens.md), in the shape of Apple's own "Welcome to…"
// screens: a hero, a bold title, then three features, each a blue glyph with a short line.
const features: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'scan',
    title: 'Suggested beta',
    body: 'Photograph a problem and see a sequence that fits your reach.',
  },
  {
    icon: 'videocam',
    title: 'Technique review',
    body: 'Film an attempt and get three moments to work on.',
  },
  {
    icon: 'body',
    title: 'Made for your body',
    body: 'Your height and wingspan shape every suggestion.',
  },
];

export default function Welcome() {
  const { colors } = useTheme();
  return (
    <DemoScreen
      footer={
        <>
          <Button label="Get started" onPress={() => router.push('/_dev/demo/sign-in')} />
          <Text variant="footnote" color="textSecondary" style={styles.center}>
            Test version, thanks for helping.
          </Text>
        </>
      }
    >
      <WallPhoto label="A bouldering wall with numbered suggested beta drawn on it">
        <BetaDots moves={sequences[1].moves} imageAspect={WALL_ASPECT} />
      </WallPhoto>
      <Text variant="largeTitle" role="heading" aria-level={1} style={styles.center}>
        Welcome to Cruxshot
      </Text>
      <View style={styles.features}>
        {features.map((f) => (
          <View key={f.title} style={styles.feature}>
            <View style={styles.glyph}>
              <Icon name={f.icon} size="lg" color={colors.tint} />
            </View>
            <View style={styles.featureText}>
              <Text variant="headline">{f.title}</Text>
              <Text variant="subhead" color="textSecondary">
                {f.body}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  features: { gap: spacing.lg, paddingHorizontal: spacing.xs },
  feature: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  glyph: { width: size.rowIcon + spacing.sm, alignItems: 'center' },
  featureText: { flex: 1, gap: spacing.xxs },
});
