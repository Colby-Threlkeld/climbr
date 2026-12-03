import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

import { GRADES, type Grade } from '@/components/ui';
import { borderWidth, radii, shadow, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { tierOf } from '../gradeTiers';
import { RankFace } from '../RankCard';

import { clamp } from './drag';
import { DragValue } from './DragValue';

// Illustration sizes, as shares of the row's width. Three whole cards, and half of one more
// peeking in at each side.
const CARD_W = 0.32;
const ASPECT = 3.1; // tallest a card gets, compared with its width
const FAN = [0, 0.275, 0.46, 0.62]; // how far a card's middle is from the row's middle
const SCALE = [1, 0.82, 0.68, 0.56];
const SIDE_EDGE = FAN[1] + (CARD_W * SCALE[1]) / 2; // where the peeking card starts
const LEAN = 4; // degrees per card
const LAST = GRADES.length - 1;

function between(list: readonly number[], at: number): number {
  'worklet';
  const i = Math.min(Math.floor(at), list.length - 2);
  return list[i] + (list[i + 1] - list[i]) * Math.min(at - i, 1);
}

// Swipe through the grades. The middle card is yours. Tapping a card at the side picks it.
// Rank cards (D22): tier, rank pips, the grade, and what that grade usually takes. They heat up
// as grades rise, so swiping right feels like levelling up.
export function GradeCards({
  value,
  from = GRADES[0],
  to = GRADES[LAST],
  label,
  footerSpace,
  onChange,
  onTouch,
}: {
  value: Grade;
  from?: Grade;
  to?: Grade;
  label: string;
  footerSpace: number;
  onChange: (g: Grade) => void;
  onTouch: () => void;
}) {
  const index = GRADES.indexOf(value);
  const range = { min: GRADES.indexOf(from), max: GRADES.indexOf(to), step: 1 };
  const live = useSharedValue(index);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const w = box.w * CARD_W;
  const h = Math.min(box.h - spacing.xxl * 2, w * ASPECT);

  return (
    <DragValue
      value={index}
      live={live}
      range={range}
      onChange={(i) => onChange(GRADES[i])}
      onTouch={onTouch}
      label={label}
      format={(i) => GRADES[i]}
      axis="x"
      pxPerUnit={Math.max(box.w * FAN[1], 1)}
      flick
      valueAt={({ x }) => {
        const away = (x - box.w / 2) / box.w;
        const cards = Math.abs(away) < CARD_W / 2 ? 0 : Math.abs(away) < SIDE_EDGE ? 1 : 2;
        return index + Math.sign(away) * cards;
      }}
      style={[styles.row, { marginBottom: footerSpace }]}
    >
      <View
        pointerEvents="none"
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setBox((b) => (b.w === width && b.h === height ? b : { w: width, h: height }));
        }}
        style={styles.window}
      >
        {box.w > 0
          ? GRADES.slice(range.min, range.max + 1).map((g) => (
              <Card
                key={g}
                grade={g}
                index={GRADES.indexOf(g)}
                live={live}
                on={g === value}
                row={box.w}
                w={w}
                h={h}
                top={(box.h - h) / 2}
              />
            ))
          : null}
      </View>
    </DragValue>
  );
}

function Card({
  grade,
  index,
  live,
  on,
  row,
  w,
  h,
  top,
}: {
  grade: Grade;
  index: number;
  live: SharedValue<number>;
  on: boolean;
  row: number;
  w: number;
  h: number;
  top: number;
}) {
  const { colors, scheme } = useTheme();
  const style = useAnimatedStyle(() => {
    const away = index - live.get();
    const distance = Math.abs(away);
    return {
      // The middle card is on top, and each one further out is behind the last.
      zIndex: 20 - Math.round(distance * 2),
      // Cards are solid, so they're allowed to fade (glass isn't). Only two show on each side.
      opacity: clamp(3 - distance, 0, 1),
      transform: [
        { translateX: Math.sign(away) * between(FAN, Math.min(distance, 3)) * row },
        { rotate: `${clamp(away, -2, 2) * LEAN}deg` },
        { scale: between(SCALE, Math.min(distance, 3)) },
      ],
    };
  });
  const tier = tierOf(grade);
  // The holo glints as the card slides past the middle.
  const foil = useDerivedValue(() => index - live.get());

  return (
    <Animated.View
      style={[
        styles.card,
        {
          top,
          width: w,
          height: h,
          marginLeft: -w / 2,
          backgroundColor: colors.surface,
          boxShadow: on
            ? `${shadow.card[scheme]}, 0px 0px 0px ${borderWidth.thick}px ${tier.glow}`
            : shadow.card[scheme],
        },
        style,
      ]}
    >
      <RankFace grade={grade} width={w} on={on} foilShift={foil} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Runs to the edges of the screen, so it's clear there are more cards to either side.
  row: {
    flex: 1,
    marginHorizontal: -spacing.screen,
    borderRadius: 0,
    outlineOffset: -borderWidth.thick,
  },
  window: { flex: 1, overflow: 'hidden' },
  card: { position: 'absolute', left: '50%', borderRadius: radii.card },
});
