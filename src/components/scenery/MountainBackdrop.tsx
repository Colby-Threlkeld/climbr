import { memo, useId } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { scenery } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { peakRoom, ridgeFade, RIDGES, ridgePath, sceneHeight } from './ridges';

// The page background (decisions B3, D17): three mountain ridges, as light as distant clouds.
// Put it first inside a page's root View; it stays still while the content scrolls over it.
// Every page draws its own (instead of one behind the navigator) so pages stay opaque and
// never show through each other during a transition.
//
// Each ridge has a clean edge and one vertical gradient: its crest color, fading down into the
// sky. The gradient ends in the sky's color, not in transparency. It looks the same, but the
// ridges behind don't show through. There are no outlines, shadows, masks or blur.
//
// `sink` (optional) lowers the mountains by that share of their height, for camera moves. Without
// it they stay put.
export const MountainBackdrop = memo(function MountainBackdrop({
  sink,
}: {
  sink?: SharedValue<number>;
}) {
  const { colors, scheme } = useTheme();
  const { width, height: pageHeight } = useWindowDimensions();
  const height = sceneHeight(width, pageHeight);
  // Gradient ids are shared by the whole web page, and several pages can be mounted at once.
  // useId adds punctuation that can break url(#id), so keep only letters and numbers.
  const id = `ridge${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const sinkStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (sink ? sink.get() : 0) * height }],
  }));

  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        styles.page,
        {
          backgroundColor: colors.bg,
          // The sky (D33): blue at the top, fading into the page color well above the ridges.
          backgroundImage: `linear-gradient(180deg, ${scenery.sky[scheme]} 0%, ${colors.bg} ${Math.round(scenery.skyFade * 100)}%)`,
        },
      ]}
    >
      <Animated.View style={sinkStyle}>
        <Svg width={width} height={height + peakRoom(height)}>
          <Defs>
            {RIDGES.map((ridge, i) => {
              const { from, to } = ridgeFade(ridge, height, scenery.fade);
              return (
                <LinearGradient
                  key={i}
                  id={`${id}${i}`}
                  gradientUnits="userSpaceOnUse"
                  x1={0}
                  y1={from}
                  x2={0}
                  y2={to}
                >
                  <Stop offset={0} stopColor={scenery.layers[scheme][i]} />
                  <Stop offset={1} stopColor={colors.bg} />
                </LinearGradient>
              );
            })}
          </Defs>
          {RIDGES.map((ridge, i) => (
            <Path key={i} d={ridgePath(ridge, width, height)} fill={`url(#${id}${i})`} />
          ))}
        </Svg>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  page: { justifyContent: 'flex-end', overflow: 'hidden' },
});
