import { memo, useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Button, Text } from '@/components/ui';
import { formatApeIndex, formatLength, type Units } from '@/dev/demo/format';
import { borderWidth, radii, shadow, sketch, spacing, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { useFigure } from '../../DemoContext';

import { SpanFigure, spanScale, spanZoom } from '../SpanFigure';
import { FIGURE_HEIGHT, SHOULDER_Y, SOLE } from '../stand';
import { clamp, CM_PER_INCH, lengthStep, type Range } from './drag';
import { DragValue } from './DragValue';

export const HEIGHT_CM = { min: 130, max: 210 };
export const WINGSPAN_CM = { min: 120, max: 230 };

// A big still of the climber, drawn from the same parts as the one who climbs, so it stays sharp
// this size (assets/dev/climber/src/closeup.js). w and h are in figure units.
const CLOSEUP = {
  stand: {
    w: 90,
    h: 157,
    light: require('../../../../../assets/dev/climber/light/closeup-stand.png'),
    dark: require('../../../../../assets/dev/climber/dark/closeup-stand.png'),
    woman: {
      light: require('../../../../../assets/dev/climber/woman/light/closeup-stand.png'),
      dark: require('../../../../../assets/dev/climber/woman/dark/closeup-stand.png'),
    },
  },
} as const;

// Illustration sizes: px, except where they say figure units.
const PX_PER_CM = 12;
const RULER = 96; // how wide (or tall) the ruler is
const TICK = { minor: 14, middle: 24, major: 34 };
const NEEDLE = 3;
const LABEL = { w: 56, h: 18 };
const BUST = { w: 60, h: 72 }; // figure units the height close-up always shows: head to waist
const MEASURE_GAP = 14; // figure units, from the shoulders up to the wingspan line
const CAP = 18;
const EDGE = 10; // px either side of the longest arms

type Box = { w: number; h: number };

function useBox(): [Box, (e: LayoutChangeEvent) => void] {
  const [box, setBox] = useState<Box>({ w: 0, h: 0 });
  return [
    box,
    (e) => {
      const { width: w, height: h } = e.nativeEvent.layout;
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
    },
  ];
}

function Closeup({
  art,
  scale,
  left,
  top,
}: {
  art: keyof typeof CLOSEUP;
  scale: number;
  left: number;
  top: number;
}) {
  const { scheme } = useTheme();
  const figure = useFigure();
  const { w, h, [scheme]: man, woman } = CLOSEUP[art];
  const source = figure === 'woman' ? woman[scheme] : man;
  return (
    <Image
      source={source}
      aria-hidden
      accessible={false}
      style={[styles.abs, { left, top, width: w * scale, height: h * scale }]}
    />
  );
}

// The number, and a button that swaps its units.
function Reading({
  value,
  note,
  units,
  onUnits,
}: {
  value: string;
  note?: string;
  units: Units;
  onUnits: (units: Units) => void;
}) {
  const { width } = useWindowDimensions();
  const metric = units === 'metric';
  return (
    <View style={styles.reading}>
      <View style={styles.number}>
        <Text
          // adjustsFontSizeToFit does nothing on web, so narrow phones also get a smaller size.
          variant={width < NARROW ? 'bigNumber' : 'hero'}
          dense // already huge
          numberOfLines={1}
          adjustsFontSizeToFit
          aria-live="polite"
        >
          {value}
        </Text>
        {note ? (
          <Text variant="headline" color="textSecondary" aria-live="polite">
            {note}
          </Text>
        ) : null}
      </View>
      <Button
        label={metric ? 'Use ft' : 'Use cm'}
        accessibilityLabel={metric ? 'Use ft and inches' : 'Use cm'}
        variant="secondary"
        onPress={() => onUnits(metric ? 'imperial' : 'metric')}
      />
    </View>
  );
}

const NARROW = 375;

// Height: the climber fills the screen and never moves. Only the ruler slides, under a fixed
// line that touches the top of their head.
export function HeightAnswer({
  value,
  units,
  onChange,
  onUnits,
  onTouch,
}: {
  value: number;
  units: Units;
  onChange: (cm: number) => void;
  onUnits: (units: Units) => void;
  onTouch: () => void;
}) {
  const { colors } = useTheme();
  const [box, onLayout] = useBox();
  const range: Range = { ...HEIGHT_CM, step: lengthStep(units) };
  const live = useSharedValue(value);
  // Low enough that the numbers above the line show too.
  const line = Math.round(clamp(box.h * 0.16, 40, 96));
  const room = box.w - RULER;
  const scale = Math.min(room / BUST.w, (box.h - line) / BUST.h);
  const strip = useAnimatedStyle(() => ({
    transform: [{ translateY: line - (HEIGHT_CM.max - live.get()) * PX_PER_CM }],
  }));

  return (
    <View style={styles.fill}>
      <Reading value={formatLength(value, units)} units={units} onUnits={onUnits} />
      <DragValue
        value={value}
        live={live}
        range={range}
        onChange={onChange}
        onTouch={onTouch}
        label="Height"
        format={(cm) => formatLength(cm, units)}
        axis="y"
        flick
        pxPerUnit={PX_PER_CM}
        // Only the ruler has marks to tap. Elsewhere, a tap keeps the number.
        valueAt={({ x, y }) => (x < room ? value : value + (line - y) / PX_PER_CM)}
        style={[styles.fill, styles.bleed]}
      >
        <View pointerEvents="none" onLayout={onLayout} style={styles.window}>
          {box.w > 0 ? (
            <>
              <Closeup
                art="stand"
                scale={scale}
                left={(room - CLOSEUP.stand.w * scale) / 2}
                top={line}
              />
              <View
                style={[
                  styles.rulerY,
                  { backgroundColor: colors.surface, borderColor: colors.controlEdge },
                ]}
              >
                <Animated.View style={[styles.stripY, strip]}>
                  <RulerMarks axis="y" units={units} range={HEIGHT_CM} />
                </Animated.View>
                <Fade angle={180} />
              </View>
              {/* In two parts, so it never crosses out the number it points at. */}
              <View
                style={[styles.line, { top: line, right: RULER, backgroundColor: colors.tint }]}
              />
              <View
                style={[
                  styles.line,
                  { top: line, left: box.w - TICK.major, backgroundColor: colors.tint },
                ]}
              />
            </>
          ) : null}
        </View>
      </DragValue>
    </View>
  );
}

// Wingspan: the ruler slides under a fixed needle, and the arms grow and shrink with it. It's to
// scale, using the height they just gave: the fingertips are always that far apart. Only the
// arms move, until they'd go off the screen. Then the picture zooms out to fit them.
export function WingspanAnswer({
  value,
  heightCm,
  units,
  footerSpace,
  onChange,
  onUnits,
  onTouch,
}: {
  value: number;
  heightCm: number;
  units: Units;
  footerSpace: number;
  onChange: (cm: number) => void;
  onUnits: (units: Units) => void;
  onTouch: () => void;
}) {
  const { colors, scheme } = useTheme();
  const [box, onLayout] = useBox();
  const range: Range = { ...WINGSPAN_CM, step: lengthStep(units) };
  const live = useSharedValue(value);
  const strip = useAnimatedStyle(() => ({
    transform: [{ translateX: (WINGSPAN_CM.min - live.get()) * PX_PER_CM }],
  }));
  const ape = formatApeIndex(heightCm, value, units);

  const stage = box.h - RULER;
  const width = Math.max(box.w - EDGE * 2, 0);
  const pxPerCm = spanScale(width, heightCm);
  const tall = heightCm * pxPerCm;
  const unit = tall / FIGURE_HEIGHT;
  // Standing on the ruler. Where that doesn't fit, the legs are hidden, never the head.
  const fits = tall <= stage;
  const top = fits ? stage - tall : 0;
  const figure = useAnimatedStyle(() => ({
    transform: [{ scale: spanZoom(live.get(), heightCm) }],
  }));
  const bar = useAnimatedStyle(() => ({
    transform: [{ scaleX: (live.get() * pxPerCm) / Math.max(width, 1) }],
  }));
  const leftCap = useAnimatedStyle(() => ({
    transform: [{ translateX: (-live.get() * pxPerCm) / 2 }],
  }));
  const rightCap = useAnimatedStyle(() => ({
    transform: [{ translateX: (live.get() * pxPerCm) / 2 - NEEDLE }],
  }));
  const line = { backgroundColor: colors.tint };

  return (
    <View style={[styles.fill, { paddingBottom: footerSpace }]}>
      <Reading
        value={formatLength(value, units)}
        note={`Ape index ${ape}`}
        units={units}
        onUnits={onUnits}
      />
      <DragValue
        value={value}
        live={live}
        range={range}
        onChange={onChange}
        onTouch={onTouch}
        label="Wingspan"
        format={(cm) =>
          `${formatLength(cm, units)}, ape index ${formatApeIndex(heightCm, cm, units)}`
        }
        axis="x"
        flick
        pxPerUnit={PX_PER_CM}
        valueAt={({ x, y }) => (y < stage ? value : value + (x - box.w / 2) / PX_PER_CM)}
        style={[styles.fill, styles.bleed]}
      >
        <View pointerEvents="none" onLayout={onLayout} style={styles.window}>
          {box.w > 0 ? (
            <>
              <Animated.View
                style={[
                  styles.abs,
                  { left: EDGE, top, width, height: tall },
                  { transformOrigin: fits ? 'bottom' : 'top' }, // feet on the ruler, or head at the top
                  figure,
                ]}
              >
                {/* Fingertip to fingertip: what we're asking for. Behind the head. */}
                <View
                  style={[
                    styles.span,
                    { top: (FIGURE_HEIGHT - SOLE - SHOULDER_Y - MEASURE_GAP) * unit },
                  ]}
                >
                  <Animated.View style={[styles.spanLine, line, bar]} />
                  <Animated.View style={[styles.spanCap, line, leftCap]} />
                  <Animated.View style={[styles.spanCap, line, rightCap]} />
                </View>
                <SpanFigure span={live} heightCm={heightCm} width={width} />
              </Animated.View>
              <View
                style={[
                  styles.rulerX,
                  { backgroundColor: colors.surface, boxShadow: shadow.card[scheme] },
                ]}
              >
                <Animated.View style={[styles.stripX, strip]}>
                  <RulerMarks axis="x" units={units} range={WINGSPAN_CM} />
                </Animated.View>
                <Fade angle={90} />
                <View style={[styles.needle, { backgroundColor: colors.tint }]} />
              </View>
            </>
          ) : null}
        </View>
      </DragValue>
    </View>
  );
}

// The ruler fades out at both ends, so it looks like it carries on.
function Fade({ angle }: { angle: number }) {
  const { colors } = useTheme();
  const [solid, clear] = [withAlpha(colors.surface, 1), withAlpha(colors.surface, 0)];
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundImage: `linear-gradient(${angle}deg, ${solid} 0%, ${clear} 20%, ${clear} 80%, ${solid} 100%)`,
        },
      ]}
    />
  );
}

// The ruler's marks. One path, drawn once: dragging only slides it.
const RulerMarks = memo(function RulerMarks({
  axis,
  units,
  range: { min, max },
}: {
  axis: 'x' | 'y';
  units: Units;
  range: { min: number; max: number };
}) {
  const { colors } = useTheme();
  const metric = units === 'metric';
  // A mark every 1 cm or half inch, and a number every 5 cm or 3 inches.
  const gap = metric ? 1 : CM_PER_INCH / 2;
  const perLabel = metric ? 5 : 6;
  const perMiddle = metric ? 5 : 2;
  const length = (max - min) * PX_PER_CM + 2;
  let d = '';
  const labels: { at: number; text: string }[] = [];
  for (let i = Math.ceil(min / gap); i * gap <= max; i++) {
    // Bigger numbers are further right, or further up.
    const at = (axis === 'x' ? i * gap - min : max - i * gap) * PX_PER_CM + 1;
    const major = i % perLabel === 0;
    const tick = major ? TICK.major : i % perMiddle === 0 ? TICK.middle : TICK.minor;
    d +=
      axis === 'x'
        ? `M${at.toFixed(1)} 0 V${tick} `
        : `M${TICK.major} ${at.toFixed(1)} H${TICK.major - tick} `;
    if (major) labels.push({ at, text: metric ? `${i}` : formatLength(i * gap, units) });
  }
  const [w, h] = axis === 'x' ? [length, TICK.major] : [TICK.major, length];
  return (
    <>
      <View style={axis === 'y' && styles.ticksY}>
        <Svg width={w} height={h}>
          <Path d={d} stroke={colors.textSecondary} strokeWidth={sketch.line.card} />
        </Svg>
      </View>
      {labels.map(({ at, text }) => (
        <Text
          key={at}
          variant="footnote"
          color="textSecondary"
          allowFontScaling={false} // part of the drawing: the value is in the big number
          style={[
            styles.label,
            axis === 'x'
              ? { left: at - LABEL.w / 2, top: TICK.major + spacing.xs }
              : { right: TICK.major + spacing.xxs, top: at - LABEL.h / 2 },
          ]}
        >
          {text}
        </Text>
      ))}
    </>
  );
});

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  fill: { flex: 1 },
  bleed: { marginHorizontal: -spacing.screen, borderRadius: 0, outlineOffset: -borderWidth.thick },
  window: { flex: 1, overflow: 'hidden' },
  reading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  number: { flexShrink: 1 },
  rulerY: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: RULER,
    overflow: 'hidden',
    borderLeftWidth: borderWidth.hairline,
  },
  stripY: { position: 'absolute', top: -1, left: 0, right: 0 },
  ticksY: { alignSelf: 'flex-end' },
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: NEEDLE,
    marginTop: -NEEDLE / 2,
  },
  span: { position: 'absolute', left: 0, right: 0, height: CAP, justifyContent: 'center' },
  spanLine: { height: NEEDLE },
  spanCap: { position: 'absolute', left: '50%', top: 0, width: NEEDLE, height: CAP },
  rulerX: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: RULER,
    overflow: 'hidden',
  },
  // Zero-width at the needle; the strip starts at the shortest wingspan.
  stripX: { position: 'absolute', left: '50%', top: 0, marginLeft: -1 },
  label: {
    position: 'absolute',
    width: LABEL.w,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  needle: {
    position: 'absolute',
    left: '50%',
    top: 0,
    width: NEEDLE,
    height: TICK.major + spacing.xs,
    marginLeft: -NEEDLE / 2,
    borderBottomLeftRadius: radii.full,
    borderBottomRightRadius: radii.full,
  },
});
