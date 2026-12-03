import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { brand, liquid, radii, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// The selection marker of a segmented control or tab bar, in both of its iOS 26 states.
// At rest it's a flat shade sitting in the track. Held (`lift` = 1) it becomes a raised,
// clear lens: a bright rim, a faint sheen and a soft drop shadow, standing proud of the track.
// Neither layer is a blur material, so crossfading them is allowed (glass itself never fades).
// Size and stretch come from the parent; this only draws the two looks.
export function LiquidLens({ lift }: { lift: SharedValue<number> }) {
  const { scheme } = useTheme();
  const flat = liquid.lens[scheme];
  const flatStyle = useAnimatedStyle(() => ({ opacity: 1 - lift.get() }));
  const raisedStyle = useAnimatedStyle(() => ({ opacity: lift.get() }));
  return (
    <>
      <Animated.View
        pointerEvents="none"
        style={[styles.shape, { backgroundColor: withAlpha(flat.color, flat.alpha) }, flatStyle]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.shape,
          {
            backgroundColor: liquid.held.fill[scheme],
            boxShadow: `${liquid.held.shadow[scheme]}, ${liquid.rim[scheme]}`,
          },
          raisedStyle,
        ]}
      >
        {/* Light catching the top of the lens. */}
        <View style={[styles.sheen, { backgroundImage: SHEEN[scheme] }]} />
      </Animated.View>
    </>
  );
}

const SHEEN = {
  light: `linear-gradient(180deg, ${withAlpha(brand.white, 0.55)} 0%, ${withAlpha(brand.white, 0)} 55%)`,
  dark: `linear-gradient(180deg, ${withAlpha(brand.white, 0.16)} 0%, ${withAlpha(brand.white, 0)} 55%)`,
} as const;

const styles = StyleSheet.create({
  shape: { ...StyleSheet.absoluteFill, borderRadius: radii.full, overflow: 'hidden' },
  sheen: { ...StyleSheet.absoluteFill, borderRadius: radii.full },
});
