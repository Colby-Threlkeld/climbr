import type Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

// Clean, geometric icons (Ionicons, MIT) replace the hand-drawn set (Dec 2026): the wobbly pen
// lines read as unfinished next to the new title face. Ionicons follows Apple's SF Symbols
// conventions (outline = inactive, filled = active), so tab bars and toggles keep working.
// The one icon with no good match, the chalk bag, is drawn here on the same 24 × 24 grid with
// straight, even lines.
export type IonName = ComponentProps<typeof Ionicons>['name'];

export const customGlyphs = {
  // A chalk bag with a rolled top and a drawstring. `wash` fills the bag when it's on.
  chalk: {
    d: 'M6 9.5 H18 L17.2 19 A2 2 0 0 1 15.2 20.8 H8.8 A2 2 0 0 1 6.8 19 Z M5.5 9.5 H18.5 M9 13 H15 M9 6 V6.01 M12 4 V4.01 M15 6 V6.01',
    wash: 'M6 9.5 H18 L17.2 19 A2 2 0 0 1 15.2 20.8 H8.8 A2 2 0 0 1 6.8 19 Z',
  },
  'chalk-outline': {
    d: 'M6 9.5 H18 L17.2 19 A2 2 0 0 1 15.2 20.8 H8.8 A2 2 0 0 1 6.8 19 Z M5.5 9.5 H18.5 M9 13 H15 M9 6 V6.01 M12 4 V4.01 M15 6 V6.01',
  },
} as const;

export type IconName = IonName | keyof typeof customGlyphs;
