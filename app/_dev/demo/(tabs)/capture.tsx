import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  Material,
  PressableScale,
  SegmentedControl,
  Text,
  useToast,
} from '@/components/ui';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { WallPhoto } from '@/dev/demo/Overlays';
import { borderWidth, overlay, prominent, radii, size, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type Mode = 'photo' | 'video';

// Capture tab (screens 8 and 11): Route photo by default, Video in the same place. The
// viewfinder is the sample wall; the real camera arrives in steps 28 and 33.
export default function Capture() {
  const { profile, age } = useDemo();
  const toast = useToast();
  const { colors, scheme } = useTheme();
  const [mode, setMode] = useState<Mode>('photo');
  // Rule 9: under-18s can't upload until a guardian says yes (server-enforced in the real app).
  const waitingForGuardian = age !== null && age < 18;

  const shoot = () =>
    router.push(mode === 'photo' ? '/_dev/demo/route/holds' : '/_dev/demo/review/trim');

  return (
    <DemoScreen title="Capture" back={false} tabBarInset>
      <SegmentedControl
        accessibilityLabel="Capture type"
        options={[
          { value: 'photo', label: 'Route photo' },
          { value: 'video', label: 'Video' },
        ]}
        value={mode}
        onChange={setMode}
      />

      <WallPhoto label="Camera preview with a framing guide">
        <FramingGuide />
        <View style={styles.topChrome}>
          {/* Glass chrome over the camera (D1): the gym picker and the framing tip. */}
          <Button
            label={`${profile.gym ?? 'Pick a gym'} ▾`}
            variant="glass"
            onPress={() => toast({ message: 'Gym picker (demo): Chalk Yard, Granite Room…' })}
          />
        </View>
        <Material variant="regular" style={styles.tip}>
          <Text variant="footnote">
            {mode === 'photo'
              ? 'Stand back and face the wall. Get the whole problem in, floor included.'
              : 'Prop the phone 3–5 m back with the whole wall in frame. Film only yourself.'}
          </Text>
        </Material>
      </WallPhoto>

      {waitingForGuardian ? (
        <Card style={styles.notice}>
          <Text variant="headline">Waiting for your guardian</Text>
          <Text variant="subhead" color="textSecondary">
            Uploads unlock once they confirm the email we sent.
          </Text>
        </Card>
      ) : null}

      <View style={styles.controls}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={mode === 'photo' ? 'Take photo' : 'Start recording'}
          disabled={waitingForGuardian}
          aria-disabled={waitingForGuardian}
          onPress={shoot}
          style={styles.shutterSlot}
          hoverWash={false}
        >
          <View
            style={[
              styles.shutter,
              { borderColor: colors.textPrimary },
              waitingForGuardian && { borderColor: colors.controlEdge },
            ]}
          >
            <View
              style={[
                styles.shutterCore,
                waitingForGuardian
                  ? { backgroundColor: colors.surfaceAlt }
                  : {
                      backgroundColor: colors.accent,
                      backgroundImage: prominent.light,
                      boxShadow: prominent.shadow[scheme],
                    },
                mode === 'video' && styles.recordCore,
              ]}
            />
          </View>
        </PressableScale>
        <Button
          label={mode === 'photo' ? 'Choose a photo' : 'Choose a video'}
          variant="ghost"
          disabled={waitingForGuardian}
          onPress={shoot}
        />
      </View>
    </DemoScreen>
  );
}

// Corner brackets: where the problem should sit. White with an ink halo, like every overlay.
function FramingGuide() {
  const corners = [
    {
      top: spacing.xl,
      left: spacing.xl,
      borderTopWidth: size.sequenceLine,
      borderLeftWidth: size.sequenceLine,
    },
    {
      top: spacing.xl,
      right: spacing.xl,
      borderTopWidth: size.sequenceLine,
      borderRightWidth: size.sequenceLine,
    },
    {
      bottom: spacing.xl,
      left: spacing.xl,
      borderBottomWidth: size.sequenceLine,
      borderLeftWidth: size.sequenceLine,
    },
    {
      bottom: spacing.xl,
      right: spacing.xl,
      borderBottomWidth: size.sequenceLine,
      borderRightWidth: size.sequenceLine,
    },
  ] as const;
  return (
    <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
      {corners.map((c, i) => (
        <View key={i} style={[styles.corner, c]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  topChrome: { position: 'absolute', top: spacing.sm, left: spacing.sm },
  tip: {
    position: 'absolute',
    left: spacing.sm,
    right: spacing.sm,
    bottom: spacing.sm,
    borderRadius: radii.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  corner: {
    position: 'absolute',
    width: touch.min,
    height: touch.min,
    borderColor: overlay.holdOutline.color,
    borderRadius: radii.tag,
  },
  notice: { gap: spacing.xxs },
  controls: { alignItems: 'center', gap: spacing.xs },
  shutterSlot: { borderRadius: radii.full },
  // The 76 pt capture button (C5 / design-system): a ring around an orange core.
  shutter: {
    width: touch.capture,
    height: touch.capture,
    borderRadius: radii.full,
    borderWidth: borderWidth.thick * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterCore: {
    width: touch.capture - spacing.md,
    height: touch.capture - spacing.md,
    borderRadius: radii.full,
  },
  // Video: the core becomes a smaller rounded square, the universal "record" mark.
  recordCore: {
    width: size.betaDot,
    height: size.betaDot,
    borderRadius: radii.tag,
  },
});
