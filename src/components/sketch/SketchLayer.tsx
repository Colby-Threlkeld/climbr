import { useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { radii, sketch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { sketchRect } from './geometry';

// An uneven ink outline, ONLY for the onboarding climb wall, the guide's piece of it, and the
// answer tags pinned to it (decisions D6, D18). Everything else in the app has clean edges. Tones:
//   paper   - filled, with an ink outline (tags)
//   outline - only the line, drawn over content (the wall's edge)
export type SketchLayerProps = {
  tone?: 'paper' | 'outline';
  radius?: number;
  // Change it so neighbors don't share the exact same wobble.
  seed?: number;
};

export function SketchLayer({ tone = 'paper', radius = radii.full, seed = 1 }: SketchLayerProps) {
  const { colors } = useTheme();
  const line = sketch.line.card;
  const [box, setBox] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox((b) => (b.w === width && b.h === height ? b : { w: width, h: height }));
  };
  const shape = useMemo(
    () =>
      // Width feeds the seed, so tags of different widths don't look rubber-stamped.
      sketchRect(box.w, box.h, radius, {
        seed: seed + Math.round(box.w),
        wobble: sketch.wobble,
        inset: line / 2 + sketch.wobble,
      }),
    [box, radius, seed, line],
  );

  return (
    <View pointerEvents="none" aria-hidden onLayout={onLayout} style={StyleSheet.absoluteFill}>
      {box.w > 0 && box.h > 0 ? (
        <Svg width={box.w} height={box.h}>
          {tone === 'paper' ? <Path d={shape.fill} fill={colors.surface} /> : null}
          <Path
            d={shape.stroke}
            fill="none"
            stroke={colors.textPrimary}
            strokeWidth={line}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : null}
    </View>
  );
}
