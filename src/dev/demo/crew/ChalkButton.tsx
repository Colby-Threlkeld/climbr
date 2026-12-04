import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { GlassLayer, Icon, PressableScale, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { borderWidth, liquid, motion, radii, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Where each bit of chalk flies to from the bag, and how big it is (px). Uneven on purpose.
const PUFF = [
  { x: -30, y: -22, d: 12 },
  { x: -16, y: -38, d: 16 },
  { x: 2, y: -30, d: 10 },
  { x: 14, y: -46, d: 14 },
  { x: 28, y: -28, d: 12 },
  { x: 40, y: -40, d: 8 },
] as const;

// "Chalk up" is Crew's like: the first button in a post's action bar, like Instagram's heart,
// with the comment button beside it (D36). Giving one puffs out a little chalk. Taking it back doesn't.
export function ChalkButton({
  count,
  on,
  label,
  onToggle,
}: {
  count: number;
  on: boolean;
  label: string;
  onToggle: () => void;
}) {
  const { scheme } = useTheme();
  const reduced = useReducedMotion();
  const puff = useSharedValue(1); // 0 = at the bag, 1 = gone
  const [puffed, setPuffed] = useState(false); // no need to draw any until the first one

  return (
    <View>
      {puffed ? (
        <View pointerEvents="none" aria-hidden style={styles.bag}>
          {PUFF.map((bit) => (
            <Bit key={bit.x} bit={bit} puff={puff} />
          ))}
        </View>
      ) : null}
      <PressableScale
        accessibilityRole="checkbox"
        accessibilityLabel={label}
        aria-checked={on}
        glass
        onPress={() => {
          haptics.selection();
          if (!on && !reduced) {
            setPuffed(true);
            puff.set(
              withSequence(
                withTiming(0, { duration: 0 }),
                withTiming(1, {
                  duration: motion.pickBeat,
                  easing: Easing.bezier(0.23, 1, 0.32, 1),
                }),
              ),
            );
          }
          onToggle();
        }}
        style={[styles.button, { boxShadow: liquid.lift[scheme] }]}
      >
        <GlassLayer tone={on ? 'selected' : 'clear'} />
        <Icon name={on ? 'chalk' : 'chalk-outline'} size="md" tint={on} />
        <Text variant="subhead" style={[styles.numbers, on && styles.bold]}>
          {count ? String(count) : 'Chalk up'}
        </Text>
      </PressableScale>
    </View>
  );
}

// The comment button beside Chalk up: the same glass pill, with the count.
export function CommentButton({
  count,
  label,
  onPress,
}: {
  count: number;
  label: string;
  onPress: () => void;
}) {
  const { scheme } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      glass
      onPress={onPress}
      style={[styles.button, { boxShadow: liquid.lift[scheme] }]}
    >
      <GlassLayer tone="clear" />
      <Icon name="chatbubble-outline" size="md" />
      <Text variant="subhead" style={styles.numbers}>
        {count ? String(count) : 'Comment'}
      </Text>
    </PressableScale>
  );
}

function Bit({ bit, puff }: { bit: (typeof PUFF)[number]; puff: SharedValue<number> }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const t = puff.get();
    return {
      opacity: 1 - t,
      transform: [{ translateX: bit.x * t }, { translateY: bit.y * t }, { scale: 0.5 + t * 0.5 }],
    };
  });
  return (
    <Animated.View
      style={[
        styles.bit,
        {
          width: bit.d,
          height: bit.d,
          marginLeft: -bit.d / 2,
          marginTop: -bit.d / 2,
          // Chalk is white, so on a white card it needs an edge.
          backgroundColor: colors.surface,
          borderColor: colors.tint,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radii.full,
  },
  bag: { position: 'absolute', left: spacing.lg, top: spacing.sm }, // the icon's top
  bit: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: radii.full,
    borderWidth: borderWidth.hairline,
  },
  numbers: { fontVariant: ['tabular-nums'] },
  bold: { fontWeight: type.headline.fontWeight },
});
