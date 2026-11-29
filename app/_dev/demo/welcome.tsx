import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BetaDots } from '@/components/overlay/BetaDots';
import { Button, Text } from '@/components/ui';
import { sequences, WALL_ASPECT } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { WallPhoto } from '@/dev/demo/Overlays';
import { overlay, spacing } from '@/theme/tokens';

// Screen 1: value prop + Get started (screens.md).
export default function Welcome() {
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
        <BetaDots moves={sequences[1].moves} imageAspect={WALL_ASPECT} color={overlay.monoDot} />
      </WallPhoto>
      <View style={styles.copy}>
        <Text variant="display" role="heading" aria-level={1}>
          See the beta.{'\n'}Fix your technique.
        </Text>
        <Text variant="body" color="textSecondary">
          An AI coach for indoor bouldering. Photograph a problem for suggested beta that fits your
          reach, or film an attempt for three things to work on.
        </Text>
      </View>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  copy: { gap: spacing.sm },
  center: { textAlign: 'center' },
});
