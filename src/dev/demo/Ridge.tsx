import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { borderWidth, radii, size, sketch, spacing, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { DragValue } from './climb/answers/DragValue';
import { Figure, FIGURE_W } from './climb/Figure';
import { FIGURE_HEIGHT } from './climb/stand';
import { ridgeAt } from './week';

// Illustration sizes (px).
const CLIMBER = 72;
const STEPS = 12; // points drawn between one column and the next
export const RIDGE = { base: 14, peak: 62 }; // the lowest and highest a ridge goes

// Numbers as a mountain ridge, with the climber standing on one of them (decision D21). Drag or
// tap, or use the arrow keys, to move the climber and read that number. Nothing moves until you
// touch it, because people are here to read the numbers.
export function Ridge({
  heights,
  value,
  onChange,
  label,
  format,
  mark,
}: {
  heights: readonly number[]; // px, one per column
  value: number; // the column the climber is on
  onChange: (column: number) => void;
  label: string;
  format: (column: number) => string;
  mark: (column: number) => { content: ReactNode; filled?: boolean }; // under each column
}) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const live = useSharedValue(value);
  const last = heights.length - 1;
  const column = width / heights.length;
  const floor = CLIMBER + RIDGE.peak;

  // The same curve the climber stands on, carried on to both edges of the card.
  let line = `M0 ${floor - heights[0]}`;
  for (let i = 0; i <= last * STEPS; i++) {
    const at = i / STEPS;
    line += ` L${((at + 0.5) * column).toFixed(1)} ${(floor - ridgeAt(heights, at)).toFixed(1)}`;
  }
  line += ` L${width} ${floor - heights[last]}`;

  const climber = useAnimatedStyle(() => {
    const at = live.get();
    return {
      transform: [
        { translateX: (at + 0.5) * column - ((FIGURE_W / FIGURE_HEIGHT) * CLIMBER) / 2 },
        { translateY: floor - CLIMBER - ridgeAt(heights, at) },
      ],
    };
  });

  return (
    <DragValue
      value={value}
      live={live}
      range={{ min: 0, max: last, step: 1 }}
      onChange={onChange}
      label={label}
      format={format}
      axis="x"
      // Negative, because here the climber follows the finger: dragging right adds.
      pxPerUnit={-Math.max(column, 1)}
      valueAt={(point) => point.x / Math.max(column, 1) - 0.5}
      style={styles.ridge}
    >
      <View
        pointerEvents="none"
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{ height: floor }}
      >
        {width > 0 ? (
          <>
            <Svg width={width} height={floor}>
              <Path
                d={`${line} L${width} ${floor} L0 ${floor} Z`}
                fill={withAlpha(colors.tint, 0.16)}
              />
              <Path
                d={line}
                fill="none"
                stroke={colors.tint}
                strokeWidth={sketch.line.next}
                strokeLinejoin="round"
              />
            </Svg>
            <Animated.View style={[styles.climber, climber]}>
              <Figure height={CLIMBER} />
            </Animated.View>
          </>
        ) : null}
      </View>
      <View pointerEvents="none" style={styles.marks}>
        {heights.map((_, i) => {
          const { content, filled = false } = mark(i);
          return (
            <View key={i} style={styles.column}>
              <View
                style={[
                  styles.mark,
                  i === value && { borderColor: colors.tint },
                  filled && { backgroundColor: colors.accent },
                ]}
              >
                {content}
              </View>
            </View>
          );
        })}
      </View>
    </DragValue>
  );
}

const styles = StyleSheet.create({
  ridge: { borderRadius: radii.control },
  climber: { position: 'absolute', left: 0, top: 0 },
  marks: { flexDirection: 'row', paddingTop: spacing.xs },
  column: { flex: 1, alignItems: 'center' },
  mark: {
    width: size.weekDot,
    height: size.weekDot,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
    borderWidth: borderWidth.thick,
    borderColor: 'transparent',
  },
});
