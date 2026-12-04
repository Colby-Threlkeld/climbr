import type { Grade } from '@/components/ui';

// One hold for each grade, all our own drawings: from a bucket you could hang a bag on, down to a
// crimp for two fingertips. They get smaller as grades get harder, so the order never depends on
// color alone. On a 96 × 72 grid, with its middle at (48, 36).
export type HoldArt = { body: string; detail: string };

export const HOLD = { w: 96, h: 72 };

export const holdArt: Record<Grade, HoldArt> = {
  // Jug
  V0: {
    body: 'M6 27 C9 9 29 4 50 5 C73 6 90 13 91 29 C92 50 73 67 48 67 C22 67 4 49 6 27 Z',
    detail: 'M16 28 C25 17 70 16 81 29 C70 40 27 40 16 28 Z M47 54 V54.1',
  },
  // Wide rail
  V1: {
    body: 'M5 31 C8 19 27 16 49 16 C72 15 89 20 91 32 C91 48 74 57 48 57 C21 57 5 48 5 31 Z',
    detail: 'M14 31 C30 24 67 24 82 32 M48 45 V45.1',
  },
  // Horn
  V2: {
    body: 'M10 45 C9 33 18 25 29 23 C38 20 50 8 63 8 C72 9 70 19 69 25 C80 28 87 36 86 46 C83 60 65 64 46 63 C25 63 12 58 10 45 Z',
    detail: 'M69 25 C61 30 51 33 41 33 M47 49 V49.1',
  },
  // Ledge
  V3: {
    body: 'M10 24 L84 20 C88 30 84 47 73 54 C57 60 34 60 21 54 C11 47 7 34 10 24 Z',
    detail: 'M12 31 C35 27 63 26 85 28 M47 44 V44.1',
  },
  // Flake
  V4: {
    body: 'M13 55 L22 23 L46 10 L75 17 L84 43 L58 60 Z',
    detail: 'M22 23 L50 33 L75 17 M50 33 L58 60 M36 42 V42.1',
  },
  // Sloper
  V5: {
    body: 'M13 53 C10 33 25 16 48 16 C71 16 86 33 83 53 C61 60 35 60 13 53 Z',
    detail: 'M27 36 C32 28 38 25 46 24 M48 43 V43.1',
  },
  // Pinch
  V6: {
    body: 'M38 7 C49 3 61 8 60 20 C59 29 55 33 56 40 C57 49 63 55 57 63 C50 70 37 67 35 58 C33 49 39 43 38 35 C37 27 29 14 38 7 Z',
    detail: 'M47 16 C50 25 46 32 47 39 M47 55 V55.1',
  },
  // Pocket
  V7: {
    body: 'M22 37 C21 23 34 15 49 16 C65 16 75 25 74 38 C73 52 62 58 47 58 C32 58 23 50 22 37 Z',
    detail: 'M35 34 C36 25 60 25 61 34 C60 42 36 42 35 34 Z M48 50 V50.1',
  },
  // Side pull
  V8: {
    body: 'M41 14 L58 20 C61 32 59 46 53 58 L38 54 C34 42 35 26 41 14 Z',
    detail: 'M50 18 C51 31 49 44 46 56',
  },
  // Edge
  V9: {
    body: 'M23 31 L72 28 C75 34 72 41 66 44 L30 45 C24 42 21 37 23 31 Z',
    detail: 'M25 36 C40 33 57 33 73 33',
  },
  // Crimp
  V10: {
    body: 'M31 33 L65 31 C67 36 64 40 60 42 L36 42 C32 40 30 37 31 33 Z',
    detail: 'M33 37 L64 35',
  },
  // Micro crimp
  'V11+': {
    body: 'M39 34 L57 33 C59 36 57 39 54 40 L42 40 C39 39 38 37 39 34 Z',
    detail: 'M41 37 L56 36',
  },
};
