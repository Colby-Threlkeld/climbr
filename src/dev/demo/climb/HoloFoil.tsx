import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { gradeCard } from '@/theme/tokens';

// The holo foil on every grade card (D29), like a trading-card holo. It sits between the card's
// color and its text. `shift` (any number, usually "how far this card is from the middle")
// slides the rainbow band, so it glints as you swipe the cards, the way a real holo does when
// you tilt it. Without `shift` it rests at one angle: nothing moves by itself (D21).
// Static decoration only (aria-hidden); blending makes it lighten, never darken, the card.
export function HoloFoil({ width, shift }: { width: number; shift?: SharedValue<number> }) {
  const band = useAnimatedStyle(() => ({
    transform: [{ translateX: (shift ? shift.get() : 0.15) * width * 0.6 }],
  }));
  const { foil } = gradeCard;
  return (
    <View pointerEvents="none" aria-hidden style={styles.layer}>
      <Animated.View
        style={[
          styles.band,
          {
            backgroundImage: foil.rainbow,
            opacity: foil.rainbowOpacity,
            mixBlendMode: 'color-dodge',
          },
          band,
        ]}
      />
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundImage: foil.sparkle,
            backgroundSize: foil.sparkleSize,
            opacity: foil.sparkleOpacity,
            mixBlendMode: 'overlay',
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  band: { position: 'absolute', top: 0, bottom: 0, left: '-100%', width: '300%' },
});
