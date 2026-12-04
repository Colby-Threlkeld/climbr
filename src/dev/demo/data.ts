import type { BetaMove } from '@/components/overlay/BetaDots';
import type { Grade } from '@/components/ui';

import { daysAgo } from './format';
import type { Crop } from './PhotoCrop';
import type { Session } from './week';

// Mock data for the dev-only product demo (app/_dev/demo). Nothing here comes from a model:
// holds, sequences, scores and coaching are hand-written to show what each screen will hold.
// Image coordinates are normalized 0–1 against the original photo (rule 14).

export const wallPhoto = require('../../../assets/dev/gym-wall.jpg');
export const WALL_ASPECT = 1440 / 960; // the photo's own width / height
export const PHOTO_CREDIT = 'Photo: Strubbl, CC BY-SA 4.0 (Wikimedia Commons)';

export type HoldColor = 'yellow' | 'purple' | 'green' | 'black' | 'red' | 'blue';
export type Hold = { id: string; color: HoldColor; x: number; y: number; w: number; h: number };

// Bounding boxes measured by eye on the 1440×960 sample photo, in percent of its width and
// height (left, right, top, bottom), then normalized to 0–1 (rule 14).
const pct = (id: string, color: HoldColor, x0: number, x1: number, y0: number, y1: number) =>
  ({ id, color, x: x0 / 100, y: y0 / 100, w: (x1 - x0) / 100, h: (y1 - y0) / 100 }) as Hold;

export const holds: Hold[] = [
  // Yellow: the sample problem, from the low foothold up to the top-left jug.
  pct('y1', 'yellow', 13.8, 17.2, 19, 25),
  pct('y2', 'yellow', 24.6, 28.6, 18.2, 25),
  pct('y3', 'yellow', 28.8, 32.8, 29.5, 36.8),
  pct('y4', 'yellow', 21.2, 29.4, 47.3, 53),
  pct('y5', 'yellow', 35.8, 37.6, 51.5, 54.4),
  pct('y6', 'yellow', 30.2, 34, 64.8, 70),
  pct('y7', 'yellow', 39.6, 42.5, 72.5, 77.5),
  pct('y8', 'yellow', 36.6, 39.3, 74.8, 81),
  pct('y9', 'yellow', 26.8, 29.2, 80.8, 83.8),
  pct('y10', 'yellow', 42.3, 44.6, 91.2, 96),
  pct('p1', 'purple', 47.2, 53.1, 93.8, 100),
  pct('p2', 'purple', 43, 47.6, 76.2, 83.9),
  pct('p3', 'purple', 47.4, 49.4, 83, 86),
  pct('p4', 'purple', 49.9, 54.9, 72.4, 78.1),
  pct('p5', 'purple', 49.7, 54.3, 57.3, 63),
  pct('p6', 'purple', 42.4, 47.6, 55.4, 60.4),
  pct('p7', 'purple', 45.5, 48.3, 44.6, 50),
  pct('p8', 'purple', 48.8, 50.5, 48.4, 51),
  pct('p9', 'purple', 46.7, 48.3, 66.7, 70),
  pct('p10', 'purple', 49, 50.7, 63, 65.4),
  pct('p11', 'purple', 53.8, 55.7, 86.3, 89.6),
  pct('p12', 'purple', 45.1, 46.5, 87.5, 90.2),
  pct('g1', 'green', 19.4, 24, 17.5, 24.5),
  pct('g2', 'green', 27.8, 33, 23.5, 30.5),
  pct('g3', 'green', 27.6, 33.4, 37.6, 45),
  pct('g4', 'green', 27.2, 33.2, 55, 63),
  pct('g5', 'green', 36.4, 40, 46.6, 52),
  pct('g6', 'green', 35, 38, 67.5, 72),
  pct('g7', 'green', 18.2, 21.4, 75, 84.5),
  pct('g8', 'green', 28, 30.6, 76, 80),
  pct('g9', 'green', 16.6, 18.2, 53, 55.5),
  pct('g10', 'green', 38, 40, 85.5, 90.5),
  pct('k1', 'black', 34, 44.4, 19, 35),
  pct('k2', 'black', 39.4, 48.2, 34, 46),
  pct('k3', 'black', 6.4, 11.4, 50.5, 62.5),
  pct('k4', 'black', 6.4, 15.8, 76.5, 93),
  pct('k5', 'black', 27, 38, 89, 100),
  pct('r1', 'red', 8.6, 10.2, 39.5, 42.5),
  pct('r2', 'red', 8.2, 9.6, 45.5, 48),
  pct('r3', 'red', 6.8, 8, 62.5, 65),
  pct('r4', 'red', 61.6, 67, 2, 10.5),
  pct('r5', 'red', 75, 82.5, 9.5, 19.5),
  pct('r6', 'red', 85, 87.2, 57.6, 60.2),
  pct('b1', 'blue', 1, 4, 73, 77.5),
  pct('b2', 'blue', 3, 5, 84, 88.5),
  pct('b3', 'blue', 52.8, 55.6, 38.3, 42.7),
  pct('b4', 'blue', 77.8, 81.8, 69.6, 72.1),
  pct('b5', 'blue', 71.9, 75.3, 76.9, 79.2),
];

export const holdColors: { value: HoldColor; label: string }[] = [
  { value: 'yellow', label: 'Yellow' },
  { value: 'purple', label: 'Purple' },
  { value: 'green', label: 'Green' },
  { value: 'black', label: 'Black' },
  { value: 'red', label: 'Red' },
  { value: 'blue', label: 'Blue' },
];

export type Sequence = {
  key: 'static' | 'dynamic' | 'short';
  label: string; // short, fits a segment
  blurb: string; // the full name and what's different about it
  moves: (BetaMove & { tip: string })[];
};

// Three suggested sequences for the yellow V4 (route-reader.md step 5). Every point sits on a
// yellow hold in the sample photo (see the `holds` boxes above).
const LF_START = { x: 0.28, y: 0.822 }; // y9: small yellow foothold, low left
const RF_START = { x: 0.41, y: 0.75 }; // y7: yellow foothold, right
const RAIL = { x: 0.252, y: 0.5 }; // y4: long yellow rail
const CRIMP = { x: 0.366, y: 0.53 }; // y5: small yellow crimp
const ROUND = { x: 0.32, y: 0.674 }; // y6: round yellow, used as a high foot
const PINCH = { x: 0.306, y: 0.334 }; // y3: yellow pinch, the intermediate
const FINISH = { x: 0.266, y: 0.215 }; // y2: top jug

export const sequences: Sequence[] = [
  {
    key: 'static',
    label: 'Static',
    blurb: 'Static: controlled moves, feet first, no jumps.',
    moves: [
      {
        n: 1,
        limb: 'LF',
        ...LF_START,
        tip: 'Left foot on the low yellow edge. Weight on your toes.',
      },
      { n: 2, limb: 'RF', ...RF_START, tip: 'Right foot to the yellow foothold on your right.' },
      {
        n: 3,
        limb: 'LH',
        ...RAIL,
        tip: 'Left hand to the long yellow rail. Keep the arm straight.',
      },
      {
        n: 4,
        limb: 'RH',
        ...CRIMP,
        tip: 'Right hand to the small yellow crimp. Push your hips in first.',
      },
      {
        n: 5,
        limb: 'RF',
        ...ROUND,
        tip: 'High step: right foot to the round yellow. Rock over it slowly.',
      },
      {
        n: 6,
        limb: 'RH',
        ...PINCH,
        tip: 'Stand up and pinch the yellow above you with your right hand.',
      },
      { n: 7, limb: 'LH', ...FINISH, tip: 'Left hand to the finish jug, then match.' },
    ],
  },
  {
    key: 'dynamic',
    label: 'Dynamic',
    blurb: 'Dynamic: fewer moves, one committing jump to the finish.',
    moves: [
      { n: 1, limb: 'LF', ...LF_START, tip: 'Left foot on the low yellow edge.' },
      { n: 2, limb: 'RF', ...RF_START, tip: 'Right foot to the yellow foothold on your right.' },
      { n: 3, limb: 'LH', ...RAIL, tip: 'Left hand to the long yellow rail.' },
      { n: 4, limb: 'RH', ...CRIMP, tip: 'Right hand to the crimp and sink low on straight arms.' },
      {
        n: 5,
        limb: 'LH',
        ...FINISH,
        tip: 'Drive with both legs and go for the finish with your left hand.',
      },
    ],
  },
  {
    key: 'short',
    label: 'Short reach',
    blurb: 'Short-climber friendly: adds an intermediate hold so no move is a full stretch.',
    moves: [
      { n: 1, limb: 'LF', ...LF_START, tip: 'Left foot on the low yellow edge.' },
      { n: 2, limb: 'RF', ...RF_START, tip: 'Right foot to the yellow foothold on your right.' },
      { n: 3, limb: 'LH', ...RAIL, tip: 'Left hand to the long yellow rail.' },
      { n: 4, limb: 'RH', ...CRIMP, tip: 'Right hand to the small yellow crimp.' },
      {
        n: 5,
        limb: 'RF',
        ...ROUND,
        tip: 'Right foot to the round yellow. It brings the top within reach.',
      },
      { n: 6, limb: 'LH', ...PINCH, tip: 'Left hand to the intermediate yellow pinch.' },
      { n: 7, limb: 'RH', ...FINISH, tip: 'Right hand crosses to the finish.' },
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
  head: { x: 0.31, y: 0.515 },
  lShoulder: { x: 0.29, y: 0.57 },
  rShoulder: { x: 0.335, y: 0.57 },
  lElbow: { x: 0.262, y: 0.545 },
  rElbow: { x: 0.358, y: 0.565 },
  lWrist: RAIL,
  rWrist: CRIMP,
  lHip: { x: 0.295, y: 0.69 },
  rHip: { x: 0.335, y: 0.69 },
  lKnee: { x: 0.265, y: 0.76 },
  rKnee: { x: 0.385, y: 0.7 },
  lAnkle: LF_START,
  rAnkle: RF_START,
};

// Zooms in on the climber, so the skeleton is big enough to read.
export const climberCrop: Crop = { x: 0.32, y: 0.68, zoom: 1.9 };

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
      'Your hips stayed square to the wall as you reached right. Turning your left hip in brings the crimp closer and saves your arms.',
    ghost: {
      ...climberPose,
      lHip: { x: 0.31, y: 0.665 },
      rHip: { x: 0.35, y: 0.675 },
      lShoulder: { x: 0.3, y: 0.56 },
      rShoulder: { x: 0.345, y: 0.56 },
    },
  },
  {
    id: 'm2',
    at: 14,
    title: 'Bent left arm while resting',
    detail:
      'You rested for 4 seconds with your left arm bent. Hang on a straight arm so the bones take the load, not your biceps.',
    ghost: { ...climberPose, lElbow: { x: 0.271, y: 0.535 } }, // on the shoulder-wrist line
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
      lHip: { x: 0.3, y: 0.72 },
      rHip: { x: 0.34, y: 0.72 },
      lKnee: { x: 0.255, y: 0.785 },
      rKnee: { x: 0.39, y: 0.73 },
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

// --- Home: this week ---
// Sample sessions on Monday and Wednesday, the same days as the history below.
export const sessionLog: Session[] = [
  { date: daysAgo(4), climbs: 5 },
  { date: daysAgo(2), climbs: 7 },
];
// Four weeks of visits for Profile's calendar (D34): mostly the planned days (Tue, Thu, Sat),
// one swapped day and one missed, like a real month. Ends with this week's sessionLog.
export const monthLog: Session[] = [
  ...[24, 22, 20, 17, 15, 13, 10, 7].map((n) => ({ date: daysAgo(n), climbs: 6 })),
  ...sessionLog,
];
export const weeklyGoal = 3;
// Weeks in a row (before this one) where the weekly goal was met. A weekly streak, never a
// daily one: rest days are part of training (D22), so a day off can't break it.
export const weekStreak = 5;

// --- Home history ---
export type HistoryItem = {
  id: string;
  kind: 'route' | 'review';
  title: string;
  gym: string;
  grade: Grade | null;
  date: Date;
  crop: Crop; // which part of the sample photo its picture shows
};

export const history: HistoryItem[] = [
  {
    id: 'h1',
    kind: 'review',
    title: 'Yellow problem, attempt 2',
    gym: 'Chalk Yard',
    grade: 'V4',
    date: daysAgo(2),
    crop: { x: 0.32, y: 0.62, zoom: 1.7 },
  },
  {
    id: 'h2',
    kind: 'route',
    title: 'Yellow problem',
    gym: 'Chalk Yard',
    grade: 'V4',
    date: daysAgo(2),
    crop: { x: 0.26, y: 0.32, zoom: 2.4 },
  },
  {
    id: 'h3',
    kind: 'route',
    title: 'Red arête',
    gym: 'Granite Room',
    grade: null,
    date: daysAgo(4),
    crop: { x: 0.79, y: 0.2, zoom: 2.4 },
  },
];

// Fictional gyms for the picker (decision G6 uses `locations`).
export const gyms = ['Chalk Yard', 'Granite Room', 'Northside Boulders'] as const;

// What onboarding's gym search looks through. Also fictional; the first three are the same gyms.
export type Gym = { name: string; area: string };
export const gymDirectory: readonly Gym[] = [
  { name: 'Chalk Yard', area: 'Riverside' },
  { name: 'Granite Room', area: 'Old Town' },
  { name: 'Northside Boulders', area: 'Northside' },
  { name: 'The Volume Works', area: 'Harbor District' },
  { name: 'Sloper Social', area: 'Riverside' },
  { name: 'Campus & Crimp', area: 'University Quarter' },
  { name: 'Pebble House', area: 'Eastfield' },
  { name: 'Foundry Bouldering', area: 'Harbor District' },
  { name: 'Topout Hall', area: 'Westgate' },
  { name: 'Southpaw Bouldering Center', area: 'Southgate' },
];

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
