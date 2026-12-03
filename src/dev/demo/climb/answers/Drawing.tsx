import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { sketch, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { ART, HAND, handArt, type Art, type Ink } from './art';

function useInks(): Record<Ink, string> {
  const { colors, isDark } = useTheme();
  return {
    ink: colors.textPrimary,
    paper: colors.surface,
    hold: colors.warning, // the same yellow as your problem on the wall
    blue: colors.tint,
    chalk: withAlpha(colors.textSecondary, isDark ? 0.35 : 0.22),
  };
}

// One drawing from art.ts. Each is wrapped in a View because on web an <svg> isn't positioned, so
// glass placed before it would cover and blur it. Decorative: whatever holds it has the label. Memoized because tapping
// one answer re-renders every answer beside it.
export const Drawing = memo(function Drawing({ art, width }: { art: Art; width: number }) {
  const inks = useInks();
  const line = sketch.line.drawing;
  return (
    <View aria-hidden>
      <Svg width={width} height={(width * ART.h) / ART.w} viewBox={`0 0 ${ART.w} ${ART.h}`}>
        {art.map((s, i) =>
          s.tube ? (
            <G key={i}>
              <Path d={s.d} {...round} stroke={inks.ink} strokeWidth={s.tube + line * 2} />
              <Path d={s.d} {...round} stroke={inks[s.fill ?? 'paper']} strokeWidth={s.tube} />
            </G>
          ) : (
            <Path
              key={i}
              d={s.d}
              {...round}
              fill={s.fill ? inks[s.fill] : 'none'}
              stroke={s.line === 'none' ? 'none' : inks[s.line ?? 'ink']}
              strokeWidth={s.pen ?? line}
              strokeDasharray={s.dash}
            />
          ),
        )}
      </Svg>
    </View>
  );
});

// A chalky hand. `print` draws only the mark it leaves behind. All the ink goes down before any
// of the fills, so one outline runs around the whole hand (like the climber).
export const HandDrawing = memo(function HandDrawing({
  side,
  width,
  print = false,
}: {
  side: 'left' | 'right';
  width: number;
  print?: boolean;
}) {
  const inks = useInks();
  const line = sketch.line.drawing;
  const skin = print ? inks.blue : inks.paper;
  return (
    <View aria-hidden>
      <Svg width={width} height={(width * HAND.h) / HAND.w} viewBox={`0 0 ${HAND.w} ${HAND.h}`}>
        <G transform={side === 'right' ? `translate(${HAND.w} 0) scale(-1 1)` : undefined}>
          {print ? null : (
            <>
              {handArt.fingers.map((f) => (
                <Path
                  key={f.d}
                  d={f.d}
                  {...round}
                  stroke={inks.ink}
                  strokeWidth={f.pen + line * 2}
                />
              ))}
              <Path d={handArt.palm} {...round} stroke={inks.ink} strokeWidth={line * 2} />
            </>
          )}
          {handArt.fingers.map((f) => (
            <Path key={f.d} d={f.d} {...round} stroke={skin} strokeWidth={f.pen} />
          ))}
          <Path d={handArt.palm} fill={skin} />
          {print ? null : (
            <>
              {handArt.chalk.map((c) => (
                <Circle key={`${c.x}-${c.y}`} cx={c.x} cy={c.y} r={c.r} fill={inks.chalk} />
              ))}
              <Path d={handArt.creases} {...round} stroke={inks.ink} strokeWidth={line} />
            </>
          )}
        </G>
      </Svg>
    </View>
  );
});

const round = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
