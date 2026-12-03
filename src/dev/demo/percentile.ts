import { GRADES, type Grade } from '@/components/ui';

// Where you sit among other climbers, for Home's tiles. SAMPLE numbers only (decision H1 is
// pending, and nothing logs climbs yet): a rough shape of indoor bouldering, where most
// climbers top out around V3–V5 and a typical week is one or two sessions of 5–8 climbs.
// The real app would compute these from Cruxshot's own climbers, by gym and by age group.

// Share of climbers whose hardest send is BELOW each grade (V0 … V11+), in %.
const BELOW_GRADE = [0, 12, 28, 45, 62, 75, 84, 90, 94, 97, 98.5, 99.4] as const;

// Share of climbers with FEWER climbs in a week than each count, in %.
const BELOW_CLIMBS: [climbs: number, below: number][] = [
  [0, 0],
  [1, 18],
  [4, 34],
  [6, 48],
  [8, 60],
  [10, 70],
  [12, 77],
  [15, 85],
  [20, 92],
  [30, 97],
];

// "Top x%": the share of climbers at or above you. Never below 1, so nobody is "top 0%".
const top = (below: number) => Math.max(1, Math.round(100 - below));

export function gradeTop(grade: Grade): number {
  return top(BELOW_GRADE[GRADES.indexOf(grade)]);
}

export function climbsTop(climbs: number): number {
  let below = 0;
  for (const [count, share] of BELOW_CLIMBS) if (climbs >= count) below = share;
  return top(below);
}

// Only worth bragging about in the top half; below that it reads as a put-down, so the tile
// says something encouraging instead.
export function topText(share: number): string | null {
  return share <= 50 ? `Top ${share}%` : null;
}
