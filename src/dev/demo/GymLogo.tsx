import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Text } from '@/components/ui';
import { brand, gymBrand } from '@/theme/tokens';

// Logos for the demo's made-up gyms, all our own drawings. No real gym's logo is used: in the real
// app, a logo would come with the gym's own record and its permission.
type Shape = { d: string; fill?: boolean; pen?: number; cut?: boolean }; // cut: in the tile's color
type Logo = { color: string; shapes: readonly Shape[] };

const GRID = 48;
const PEN = 3.5;

const logos: Record<string, Logo> = {
  // A block of chalk, with dust coming off it.
  'Chalk Yard': {
    color: gymBrand.blue,
    shapes: [
      { d: 'M10 24 L24 17 L38 24 L38 33 L24 40 L10 33 Z', fill: true },
      { d: 'M10 24 L24 31 L38 24 M24 31 V40', cut: true, pen: 2.5 },
      { d: 'M16 12 V12.1 M24 8 V8.1 M32 12 V12.1', pen: 5 },
    ],
  },
  // A cut stone in a doorway.
  'Granite Room': {
    color: gymBrand.slate,
    shapes: [
      { d: 'M9 40 V20 C9 5 39 5 39 20 V40 Z' },
      { d: 'M15 40 L18 27 L26 21 L34 30 L35 40 Z', fill: true },
      { d: 'M18 27 L25 31 L34 30 M25 31 L24 40', cut: true, pen: 2 },
    ],
  },
  // A compass needle pointing north, over a boulder.
  'Northside Boulders': {
    color: gymBrand.green,
    shapes: [
      { d: 'M24 5 L33 25 L24 21 L15 25 Z', fill: true },
      { d: 'M6 41 C7 31 15 27 24 29 C34 25 41 32 42 41 Z', fill: true },
    ],
  },
  // Two triangular volumes that make a W.
  'The Volume Works': {
    color: gymBrand.orange,
    shapes: [
      { d: 'M5 12 L24 12 L15 38 Z', fill: true },
      { d: 'M24 12 L43 12 L33 38 Z', fill: true },
      { d: 'M5 12 L16 19 L24 12 L34 19 L43 12 M16 19 L15 38 M34 19 L33 38', cut: true, pen: 2 },
    ],
  },
  // A round sloper that's also a speech bubble.
  'Sloper Social': {
    color: gymBrand.pink,
    shapes: [
      {
        d: 'M24 8 C35 8 42 14 42 22 C42 31 34 36 24 36 C22 36 20 36 18 35 L9 41 L12 32 C8 30 6 26 6 22 C6 14 13 8 24 8 Z',
        fill: true,
      },
      { d: 'M15 24 C19 30 29 30 33 24', cut: true },
    ],
  },
  // A university cap sitting on a crimp.
  'Campus & Crimp': {
    color: gymBrand.red,
    shapes: [
      { d: 'M24 8 L44 17 L24 26 L4 17 Z', fill: true },
      { d: 'M13 23 V31 C19 36 29 36 35 31 V23' },
      { d: 'M41 19 V30' },
      { d: 'M11 41 H37', pen: 5 },
    ],
  },
  // A house made of pebbles.
  'Pebble House': {
    color: gymBrand.teal,
    shapes: [
      { d: 'M24 6 C30 10 37 16 42 21 C36 24 12 24 6 21 C11 16 18 10 24 6 Z', fill: true },
      { d: 'M11 33 C10 26 22 26 22 33 C22 41 11 41 11 33 Z', fill: true },
      { d: 'M26 33 C26 26 38 26 37 33 C37 41 26 41 26 33 Z', fill: true },
    ],
  },
  // An anvil, with sparks.
  'Foundry Bouldering': {
    color: gymBrand.black,
    shapes: [
      { d: 'M5 20 H42 C41 27 35 29 30 30 L33 40 H16 L19 30 C12 29 7 26 5 20 Z', fill: true },
      { d: 'M24 7 V13 M14 9 L17 14 M34 9 L31 14' },
    ],
  },
  // A summit, with an arrow going over the top.
  'Topout Hall': {
    color: gymBrand.indigo,
    shapes: [
      { d: 'M5 41 L19 18 L27 29 L32 23 L43 41 Z', fill: true },
      { d: 'M17 11 C24 4 35 6 39 15 M40 7 L39.5 15.5 L31 14.5' },
    ],
  },
  // A paw print.
  'Southpaw Bouldering Center': {
    color: gymBrand.purple,
    shapes: [
      {
        d: 'M24 22 C31 22 37 29 35 35 C33 41 28 37 24 37 C20 37 15 41 13 35 C11 29 17 22 24 22 Z',
        fill: true,
      },
      { d: 'M10 21 V21.1 M18.5 13 V13.1 M29.5 13 V13.1 M38 21 V21.1', pen: 8.5 },
    ],
  },
};

// Decoration: the gym's name is always beside it. A gym without a logo shows its first letter.
export const GymLogo = memo(function GymLogo({ gym, size }: { gym: string; size: number }) {
  const logo = logos[gym];
  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: size * 0.24, // the same shape at every size, like an app icon
          backgroundColor: logo?.color ?? gymBrand.slate,
        },
      ]}
    >
      {logo ? (
        <Svg width={size * 0.82} height={size * 0.82} viewBox={`0 0 ${GRID} ${GRID}`}>
          {logo.shapes.map((s) => (
            <Path
              key={s.d}
              d={s.d}
              fill={s.fill ? brand.white : 'none'}
              stroke={s.fill ? 'none' : s.cut ? logo.color : brand.white}
              strokeWidth={s.pen ?? PEN}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </Svg>
      ) : (
        <Text variant="title3" allowFontScaling={false} style={{ color: brand.white }}>
          {gym.slice(0, 1)}
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', borderCurve: 'continuous' },
});
