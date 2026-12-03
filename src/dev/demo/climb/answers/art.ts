// Pen drawings for the onboarding answers: our own art, in the same hand as the climber and the
// icons. Shapes are painted in order. Colors are roles, so every drawing works in both modes.
//   ink / paper / hold / blue / chalk - see useInks in Drawing.tsx
// `tube` is a thick round line with an ink edge: a finger, in one stroke.
export type Ink = 'ink' | 'paper' | 'hold' | 'blue' | 'chalk';
export type Shape = {
  d: string;
  fill?: Ink;
  line?: Ink | 'none'; // ink unless it says otherwise
  pen?: number; // line thickness
  dash?: string;
  tube?: number;
};
export type Art = readonly Shape[];

export const ART = { w: 96, h: 72 };

const floor: Shape = { d: 'M6 65 C34 64 64 66 90 65' };
const dot = (x: number, y: number, r = 4): Shape => ({
  d: `M${x - r} ${y} C${x - r} ${y - r * 1.2} ${x + r} ${y - r * 1.3} ${x + r} ${y} C${x + r} ${y + r} ${x - r} ${y + r * 1.1} ${x - r} ${y} Z`,
  fill: 'hold',
});

const shoe: Art = [
  {
    d: 'M20 18 C15 10 10 18 17 29',
  },
  {
    d: 'M19 18 C18 28 15 38 17 50 C18 57 26 59 34 57 C46 53 56 60 68 62 C80 64 91 61 90 54 C89 47 79 44 72 39 C63 33 57 26 52 16 C42 20 30 21 19 18 Z',
    fill: 'blue',
  },
  {
    d: 'M17 49 C18 57 26 59 34 57 C46 53 56 60 68 62 C80 64 91 61 90 54 C84 57 76 56 68 54 C56 50 46 47 34 50 C27 51 21 51 17 49 Z',
    fill: 'ink',
  },
  { d: 'M55 24 C50 26 45 29 40 33', line: 'paper', pen: 4 },
  { d: 'M61 32 C56 34 51 37 46 41', line: 'paper', pen: 4 },
];

export const shoes = {
  new: [...shoe, { d: 'M78 10 L78 22 M72 16 L84 16 M90 24 L90 30 M87 27 L93 27', line: 'blue' }],
  '1-3y': [
    ...shoe,
    { d: 'M24 34 C28 30 34 33 33 38 C31 43 24 41 24 34 Z', fill: 'chalk', line: 'none' },
    { d: 'M66 46 C71 44 78 47 77 51 C72 53 66 51 66 46 Z', fill: 'chalk', line: 'none' },
  ],
  '3y+': [
    ...shoe,
    { d: 'M22 30 L34 28 L35 40 L24 42 Z', fill: 'paper' },
    { d: 'M25 27 L26 32 M30 26 L31 31 M26 39 L27 45 M32 38 L33 43', pen: 1.5 },
    { d: 'M78 48 C83 46 91 50 90 56 C86 62 77 58 78 48 Z', fill: 'paper' },
    { d: 'M83 50 C87 50 89 53 88 56' },
    { d: 'M12 22 L8 16 M70 34 L76 28 M60 60 L56 68 M66 62 L65 69', pen: 1.5 },
  ],
} as const satisfies Record<string, Art>;

export const styleArt: Record<string, Art> = {
  Slab: [
    { d: 'M24 65 C36 46 48 27 60 8 L84 8 L84 65 Z', fill: 'chalk' },
    floor,
    dot(33, 50),
    dot(45, 32),
    dot(56, 15),
  ],
  Vertical: [
    { d: 'M44 65 C43 46 44 27 44 8 L80 8 L80 65 Z', fill: 'chalk' },
    floor,
    dot(43, 52),
    dot(44, 34),
    dot(43, 17),
  ],
  Overhang: [
    { d: 'M60 65 C49 46 37 27 24 8 L84 8 L84 65 Z', fill: 'chalk' },
    floor,
    dot(53, 54),
    dot(42, 36),
    dot(30, 18),
  ],
  Crimps: [
    {
      d: 'M10 42 C34 39 62 40 86 42 C87 47 86 51 83 54 C60 56 34 56 13 54 C10 50 9 46 10 42 Z',
      fill: 'hold',
    },
    { d: 'M24 11 C21 17 23 26 27 41', fill: 'paper', tube: 11 },
    { d: 'M40 9 C38 16 39 27 41 41', fill: 'paper', tube: 11 },
    { d: 'M56 9 C57 16 56 27 55 41', fill: 'paper', tube: 11 },
    { d: 'M72 12 C74 18 72 27 69 41', fill: 'paper', tube: 11 },
  ],
  Slopers: [
    { d: 'M8 62 C10 22 34 12 50 13 C70 14 87 30 88 62 C62 66 34 66 8 62 Z', fill: 'hold' },
    { d: 'M30 28 C38 18 58 18 64 28 C56 35 40 35 30 28 Z', fill: 'chalk', line: 'none' },
    { d: 'M24 46 L25 47 M40 50 L41 51 M58 47 L59 48 M72 52 L73 53 M50 41 L51 42' },
  ],
  Dynos: [
    dot(16, 56, 9),
    dot(80, 18, 9),
    { d: 'M20 40 C24 16 44 6 64 11', line: 'blue', pen: 3, dash: '7 6' },
    { d: 'M56 4 L66 11 L57 18', line: 'blue', pen: 3 },
  ],
  'Heel/toe hooks': [
    ...shoe,
    { d: 'M6 56 C16 52 30 56 38 60 C40 66 34 70 22 70 C10 70 4 64 6 56 Z', fill: 'hold' },
  ],
};

export const goalArt: Record<string, Art> = {
  'Climb harder grades': [
    dot(18, 58, 8),
    dot(42, 44, 8),
    dot(62, 27, 8),
    {
      d: 'M78 40 C79 28 78 18 78 8 M69 17 C72 14 75 11 78 8 C81 11 84 14 87 17',
      line: 'blue',
      pen: 3,
    },
  ],
  'Better technique': [
    {
      d: 'M48 8 C32 8 20 20 20 36 C20 52 32 64 48 64 C64 64 76 52 76 36 C76 20 64 8 48 8 Z',
      fill: 'chalk',
    },
    {
      d: 'M48 21 C39 21 33 28 33 36 C33 45 40 51 48 51 C57 51 63 44 63 36 C63 27 56 21 48 21 Z',
      fill: 'paper',
    },
    dot(48, 36, 6),
    { d: 'M84 6 C73 15 62 25 52 33 M84 6 L85 15 M84 6 L75 7', line: 'blue', pen: 3 },
  ],
  'Fewer injuries': [
    { d: 'M48 55 C47 43 48 31 48 17', fill: 'paper', tube: 26 },
    { d: 'M42 17 C41 8 44 5 48 5 C52 5 55 8 54 17 C50 19 46 19 42 17 Z' },
    { d: 'M34 30 C43 27 53 33 62 30 L62 38 C53 41 43 35 34 38 Z', fill: 'blue' },
    { d: 'M34 45 C43 42 53 48 62 45 L62 53 C53 56 43 50 34 53 Z', fill: 'blue' },
  ],
  'Have fun': [
    {
      d: 'M48 8 C31 8 20 20 20 36 C20 53 32 64 48 64 C65 64 76 52 76 36 C76 19 64 8 48 8 Z',
      fill: 'hold',
    },
    { d: 'M38 26 L38 32 M58 26 L58 32', pen: 4 },
    { d: 'M34 42 C40 54 56 54 62 42', pen: 3 },
  ],
};

// The back of a left hand, thumb on the right. The right hand is the same drawing, flipped.
export const HAND = { w: 136, h: 168 };
export const handArt = {
  fingers: [
    { d: 'M34 92 C30 78 25 66 20 52', pen: 20 },
    { d: 'M52 84 C50 64 46 44 43 24', pen: 22 },
    { d: 'M72 82 C73 60 74 38 74 16', pen: 22 },
    { d: 'M90 88 C95 68 99 50 104 32', pen: 21 },
    { d: 'M88 122 C102 114 112 100 121 84', pen: 23 },
  ],
  palm: 'M24 92 C32 78 46 76 62 76 C78 74 94 76 100 90 C104 104 102 122 92 134 C86 142 84 152 84 166 L44 166 C44 152 42 144 36 134 C26 122 20 106 24 92 Z',
  creases: 'M47 92 L49 98 M67 89 L68 95 M86 93 L84 99',
  chalk: [
    { x: 46, y: 106, r: 13 },
    { x: 72, y: 114, r: 16 },
    { x: 44, y: 34, r: 7 },
    { x: 74, y: 26, r: 7 },
    { x: 103, y: 40, r: 6 },
  ],
} as const;
