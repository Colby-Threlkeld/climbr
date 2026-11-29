import type { BetaMove } from '@/components/overlay/BetaDots';
import type { Grade } from '@/components/ui';

import { daysAgo } from './format';

// Mock data for the dev-only product demo (app/_dev/demo). Nothing here comes from a model:
// holds, sequences, scores and coaching are hand-written to show what each screen will hold.
// Image coordinates are normalized 0–1 against the original photo (rule 14).

export const wallPhoto = require('../../../assets/dev/gym-wall.jpg');
export const WALL_ASPECT = 1280 / 720;
export const PHOTO_CREDIT = 'Photo: Ka23 13, CC BY-SA 4.0 (Wikimedia Commons)';

export type HoldColor = 'yellow' | 'red' | 'green' | 'black' | 'blue';
export type Hold = { id: string; color: HoldColor; x: number; y: number; w: number; h: number };

// Bounding boxes measured on the 1280×720 sample photo, then normalized.
const px = (id: string, color: HoldColor, x: number, y: number, w: number, h: number): Hold => ({
  id,
  color,
  x: x / 1280,
  y: y / 720,
  w: w / 1280,
  h: h / 720,
});

export const holds: Hold[] = [
  px('y1', 'yellow', 345, 5, 40, 78),
  px('y2', 'yellow', 433, 22, 48, 88),
  px('y3', 'yellow', 418, 312, 52, 60),
  px('y4', 'yellow', 476, 250, 74, 140),
  px('y5', 'yellow', 655, 333, 42, 32),
  px('y6', 'yellow', 512, 597, 58, 52),
  px('y7', 'yellow', 688, 615, 60, 78),
  px('y8', 'yellow', 1030, 570, 95, 150),
  px('r1', 'red', 168, 140, 30, 42),
  px('r2', 'red', 308, 143, 30, 30),
  px('r3', 'red', 425, 103, 22, 65),
  px('r4', 'red', 246, 224, 30, 36),
  px('r5', 'red', 300, 512, 36, 42),
  px('r6', 'red', 462, 396, 22, 54),
  px('g1', 'green', 790, 235, 285, 330),
  px('g2', 'green', 497, 212, 22, 32),
  px('g3', 'green', 592, 258, 40, 36),
  px('k1', 'black', 736, 68, 85, 75),
  px('k2', 'black', 952, 92, 75, 50),
  px('k3', 'black', 978, 225, 85, 60),
  px('k4', 'black', 145, 420, 35, 52),
  px('k5', 'black', 140, 630, 45, 80),
  px('b1', 'blue', 193, 195, 26, 65),
  px('b2', 'blue', 210, 520, 25, 38),
];

export const holdColors: { value: HoldColor; label: string }[] = [
  { value: 'yellow', label: 'Yellow' },
  { value: 'red', label: 'Red' },
  { value: 'green', label: 'Green' },
  { value: 'black', label: 'Black' },
  { value: 'blue', label: 'Blue' },
];

export type Sequence = {
  key: 'static' | 'dynamic' | 'short';
  label: string; // short, fits a segment
  blurb: string; // the full name and what's different about it
  moves: (BetaMove & { tip: string })[];
};

// Three suggested sequences for the yellow V4 (route-reader.md step 5).
export const sequences: Sequence[] = [
  {
    key: 'static',
    label: 'Static',
    blurb: 'Static: controlled moves, feet first, no jumps.',
    moves: [
      {
        n: 1,
        limb: 'LF',
        x: 0.422,
        y: 0.865,
        tip: 'Left foot on the low yellow edge. Weight on your toes.',
      },
      {
        n: 2,
        limb: 'RF',
        x: 0.561,
        y: 0.903,
        tip: 'Right foot to the yellow foothold on your right.',
      },
      {
        n: 3,
        limb: 'LH',
        x: 0.347,
        y: 0.475,
        tip: 'Left hand to the round yellow hold. Keep the arm straight.',
      },
      {
        n: 4,
        limb: 'RH',
        x: 0.406,
        y: 0.382,
        tip: 'Right hand to the top of the yellow volume. Push your hips in first.',
      },
      {
        n: 5,
        limb: 'RF',
        x: 0.528,
        y: 0.485,
        tip: 'High step: right foot to the small yellow. Rock over it slowly.',
      },
      {
        n: 6,
        limb: 'LH',
        x: 0.357,
        y: 0.092,
        tip: 'Stand up and reach left hand to the finish hold.',
      },
      { n: 7, limb: 'RH', x: 0.392, y: 0.128, tip: 'Match the finish with your right hand.' },
    ],
  },
  {
    key: 'dynamic',
    label: 'Dynamic',
    blurb: 'Dynamic: fewer moves, one committing jump to the finish.',
    moves: [
      { n: 1, limb: 'LF', x: 0.422, y: 0.865, tip: 'Left foot on the low yellow edge.' },
      {
        n: 2,
        limb: 'RF',
        x: 0.561,
        y: 0.903,
        tip: 'Right foot to the yellow foothold on your right.',
      },
      { n: 3, limb: 'LH', x: 0.347, y: 0.475, tip: 'Left hand to the round yellow hold.' },
      {
        n: 4,
        limb: 'RH',
        x: 0.406,
        y: 0.382,
        tip: 'Right hand to the volume and sink low on straight arms.',
      },
      {
        n: 5,
        limb: 'LH',
        x: 0.357,
        y: 0.092,
        tip: 'Drive with both legs and go for the finish with your left hand.',
      },
    ],
  },
  {
    key: 'short',
    label: 'Short reach',
    blurb: 'Short-climber friendly: adds an intermediate hold so no move is a full stretch.',
    moves: [
      { n: 1, limb: 'LF', x: 0.422, y: 0.865, tip: 'Left foot on the low yellow edge.' },
      {
        n: 2,
        limb: 'RF',
        x: 0.561,
        y: 0.903,
        tip: 'Right foot to the yellow foothold on your right.',
      },
      { n: 3, limb: 'LH', x: 0.347, y: 0.475, tip: 'Left hand to the round yellow hold.' },
      { n: 4, limb: 'RH', x: 0.406, y: 0.382, tip: 'Right hand to the volume.' },
      {
        n: 5,
        limb: 'RF',
        x: 0.528,
        y: 0.485,
        tip: 'Right foot to the small yellow. It brings the top within reach.',
      },
      {
        n: 6,
        limb: 'LH',
        x: 0.285,
        y: 0.06,
        tip: 'Left hand to the intermediate yellow on the left.',
      },
      { n: 7, limb: 'RH', x: 0.357, y: 0.092, tip: 'Right hand crosses to the finish.' },
    ],
  },
];

// --- Technique Review ---
export const pillars = [
  { key: 'footwork', label: 'Footwork', score: 72 },
  { key: 'body', label: 'Body positioning', score: 54 },
  { key: 'arms', label: 'Arm efficiency', score: 61 },
  { key: 'flow', label: 'Flow & pacing', score: 78 },
  { key: 'commit', label: 'Commitment', score: 66 },
] as const;

// Pillar history for Profile progress (oldest → newest).
export const pillarHistory: Record<(typeof pillars)[number]['key'], number[]> = {
  footwork: [58, 63, 69, 72],
  body: [49, 47, 52, 54],
  arms: [55, 60, 58, 61],
  flow: [64, 70, 74, 78],
  commit: [60, 61, 65, 66],
};

// Joints in photo coordinates. A stick figure is enough to show the overlay idea.
export type Joint =
  | 'head'
  | 'lShoulder'
  | 'rShoulder'
  | 'lElbow'
  | 'rElbow'
  | 'lWrist'
  | 'rWrist'
  | 'lHip'
  | 'rHip'
  | 'lKnee'
  | 'rKnee'
  | 'lAnkle'
  | 'rAnkle';
export type Pose = Record<Joint, { x: number; y: number }>;

export const bones: [Joint, Joint][] = [
  ['lShoulder', 'rShoulder'],
  ['lShoulder', 'lElbow'],
  ['lElbow', 'lWrist'],
  ['rShoulder', 'rElbow'],
  ['rElbow', 'rWrist'],
  ['lShoulder', 'lHip'],
  ['rShoulder', 'rHip'],
  ['lHip', 'rHip'],
  ['lHip', 'lKnee'],
  ['lKnee', 'lAnkle'],
  ['rHip', 'rKnee'],
  ['rKnee', 'rAnkle'],
];

export const climberPose: Pose = {
  head: { x: 0.4, y: 0.44 },
  lShoulder: { x: 0.375, y: 0.5 },
  rShoulder: { x: 0.43, y: 0.5 },
  lElbow: { x: 0.33, y: 0.53 },
  rElbow: { x: 0.43, y: 0.43 },
  lWrist: { x: 0.347, y: 0.475 },
  rWrist: { x: 0.406, y: 0.382 },
  lHip: { x: 0.385, y: 0.66 },
  rHip: { x: 0.435, y: 0.66 },
  lKnee: { x: 0.37, y: 0.77 },
  rKnee: { x: 0.5, y: 0.78 },
  lAnkle: { x: 0.422, y: 0.865 },
  rAnkle: { x: 0.561, y: 0.903 },
};

export type Moment = {
  id: string;
  at: number; // seconds into the trimmed clip
  title: string;
  detail: string;
  ghost: Pose; // the suggested better position ("Show me")
};

export const moments: Moment[] = [
  {
    id: 'm1',
    at: 7,
    title: 'Hips away from the wall on move 4',
    detail:
      'Your hips stayed square to the wall as you reached right. Turning your left hip in brings the volume closer and saves your arms.',
    ghost: {
      ...climberPose,
      lHip: { x: 0.405, y: 0.63 },
      rHip: { x: 0.452, y: 0.64 },
      lShoulder: { x: 0.385, y: 0.49 },
      rShoulder: { x: 0.438, y: 0.49 },
    },
  },
  {
    id: 'm2',
    at: 14,
    title: 'Bent left arm while resting',
    detail:
      'You rested for 4 seconds with your left arm bent. Hang on a straight arm so the bones take the load, not your biceps.',
    ghost: { ...climberPose, lElbow: { x: 0.355, y: 0.49 } },
  },
  {
    id: 'm3',
    at: 22,
    title: 'Pause before the top move',
    detail:
      'You hesitated twice before going for the finish. Pick your foot, breathe out, and commit on the first try.',
    // Sink lower on bent legs before the move, ready to drive up.
    ghost: {
      ...climberPose,
      lHip: { x: 0.39, y: 0.7 },
      rHip: { x: 0.44, y: 0.7 },
      lKnee: { x: 0.36, y: 0.79 },
      rKnee: { x: 0.51, y: 0.82 },
    },
  },
];

export const wentWell =
  'Quiet, precise feet on the first four moves: each foot landed once and stayed put.';
export const drill = {
  title: 'Silent feet',
  detail:
    'Climb 3 easy problems placing every foot without a sound. It trains you to look at each foothold until your toe is on it.',
};

// --- Home history ---
export type HistoryItem = {
  id: string;
  kind: 'route' | 'review';
  title: string;
  gym: string;
  grade: Grade | null;
  date: Date;
  detail: string;
};

export const history: HistoryItem[] = [
  {
    id: 'h1',
    kind: 'review',
    title: 'Yellow problem, attempt 2',
    gym: 'Chalk Yard',
    grade: 'V4',
    date: daysAgo(1),
    detail: '3 key moments · Footwork 72',
  },
  {
    id: 'h2',
    kind: 'route',
    title: 'Yellow problem',
    gym: 'Chalk Yard',
    grade: 'V4',
    date: daysAgo(1),
    detail: '3 suggested sequences',
  },
  {
    id: 'h3',
    kind: 'route',
    title: 'Red arête',
    gym: 'Granite Room',
    grade: null,
    date: daysAgo(6),
    detail: 'Saved holds, not solved yet',
  },
];

// Fictional gyms for the picker (decision G6 uses `locations`).
export const gyms = ['Chalk Yard', 'Granite Room', 'Northside Boulders'] as const;

export const styleOptions = [
  'Slab',
  'Vertical',
  'Overhang',
  'Crimps',
  'Slopers',
  'Dynos',
  'Heel/toe hooks',
] as const;
export const goalOptions = [
  'Climb harder grades',
  'Better technique',
  'Fewer injuries',
  'Have fun',
] as const;
export const injuryOptions = [
  'Fingers / pulleys',
  'Shoulder',
  'Elbow',
  'Knee',
  'Lower back',
] as const;
