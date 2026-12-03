import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { Grade } from '@/components/ui';
import { brand, sketch } from '@/theme/tokens';

import { HOLD, holdArt } from './answers/holdArt';

// The hold that goes with a grade. Decoration: the grade is always beside it.
export const HoldDrawing = memo(function HoldDrawing({
  grade,
  width,
}: {
  grade: Grade;
  width: number;
}) {
  const { body, detail } = holdArt[grade];
  const pen = {
    stroke: brand.ink,
    strokeWidth: (sketch.line.drawing * HOLD.w) / width, // the same pen at any size
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;
  return (
    <View aria-hidden>
      <Svg width={width} height={(width * HOLD.h) / HOLD.w} viewBox={`0 0 ${HOLD.w} ${HOLD.h}`}>
        <Path d={body} fill={brand.white} {...pen} />
        <Path d={detail} fill="none" {...pen} />
      </Svg>
    </View>
  );
});
