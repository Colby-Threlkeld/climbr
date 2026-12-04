import { GRADES } from '@/components/ui';
import type { DemoProfile, Limiter } from '@/dev/demo/DemoContext';
import { styleOptions } from '@/dev/demo/data';

import { archetypeOf, EDGE_DRILL, type Archetype, type Trait } from './archetype';

// The onboarding report (decision D20). Plain rules over the climber's own answers: no scores,
// predictions or dates. If a claim can't be traced to an answer, it doesn't belong here.
export type Style = (typeof styleOptions)[number];
export type Level = 1 | 2 | 3; // work on, in between, strong

// The most strengths, styles to improve, or focus areas. Coaching stops at 3 (rule 8), and
// picking three says more about a climber than picking all seven.
export const MAX_PICKS = 3;

// The climber type now comes from the archetype (D26): scenario answers plus strengths,
// limiters and styles to improve, scored on five traits (archetype.ts).
export type ClimberType = Archetype;
export const climberType = (p: Parameters<typeof archetypeOf>[0]): ClimberType => archetypeOf(p);

export function styleLevels({
  strengths,
  weaknesses,
}: Pick<DemoProfile, 'strengths' | 'weaknesses'>): { style: Style; level: Level }[] {
  return styleOptions.map((style) => ({
    style,
    level: strengths.includes(style) ? 3 : weaknesses.includes(style) ? 1 : 2,
  }));
}

export type Ladder = { flash: number | null; hardest: number; target: number; gap: number };

// Positions in GRADES. Climbers can be unsure what they flash, but not of the other two.
export function gradeLadder({
  flashGrade,
  grade,
  targetGrade,
}: Pick<DemoProfile, 'flashGrade' | 'grade' | 'targetGrade'>): Ladder | null {
  if (!grade || !targetGrade) return null;
  const [hardest, target] = [GRADES.indexOf(grade), GRADES.indexOf(targetGrade)];
  return {
    flash: flashGrade ? GRADES.indexOf(flashGrade) : null,
    hardest,
    target,
    gap: target - hardest,
  };
}

export type Focus = { title: string; how: string; style?: Style };

const LIMITER_FOCUS: Record<Exclude<Limiter, 'unsure'>, Focus> = {
  grip: {
    title: 'Save your grip',
    how: 'Try straighter arms and shake out wherever you find a good hold.',
  },
  reading: {
    title: 'Read before you climb',
    how: 'Plan each hand move from the ground, then compare it with what happened.',
  },
  feet: {
    title: 'Keep your feet on',
    how: 'Watch your foot until it’s set, then keep pressing through your toes.',
  },
  nerves: {
    title: 'Build confidence',
    how: 'Practice safe falls low down, then repeat easier problems up to the top.',
  },
  power: {
    title: 'Start moves from your legs',
    how: 'On easier problems, push with your legs before you pull with your arms.',
  },
};

const STYLE_FOCUS: Record<Style, string> = {
  Slab: 'Keep your weight over your feet and take small, quiet steps.',
  Vertical: 'Turn a hip toward the wall to make your next reach easier.',
  Overhang: 'Keep your core tight, and place your feet before you reach.',
  Crimps: 'Choose comfortable edges, use your feet, and stop if a finger hurts.',
  Slopers: 'Stay low under the hold and move your hips slowly.',
  Dynos: 'Practice the timing on low, comfortable jumps with a clear landing.',
  'Heel/toe hooks': 'Set the hook first, add pressure slowly, and stop if anything hurts.',
};

// What stops them first, then their archetype's growth edge (D26) unless a limiter already
// covers it, then the styles they picked. Never more than three.
const LIMITER_TRAIT: Record<Exclude<Limiter, 'unsure'>, Trait> = {
  grip: 'grip',
  feet: 'balance',
  reading: 'reading',
  power: 'power',
  nerves: 'head',
};
export function focusAreas(
  p: Pick<DemoProfile, 'limiters' | 'weaknesses' | 'strengths' | 'scenarios'>,
): Focus[] {
  const { limiters, weaknesses } = p;
  const named = limiters.filter((l) => l !== 'unsure');
  const out: Focus[] = named.map((l) => LIMITER_FOCUS[l]);
  const { edge } = archetypeOf(p);
  if (edge && !named.some((l) => LIMITER_TRAIT[l] === edge)) out.push(EDGE_DRILL[edge]);
  for (const style of styleOptions) {
    if (weaknesses.includes(style)) out.push({ title: style, how: STYLE_FOCUS[style], style });
  }
  if (!out.length) {
    out.push({ title: 'Find your starting point', how: 'Try one problem on each wall angle.' });
  }
  return out.slice(0, MAX_PICKS);
}

// Always at least one positive (rule 8).
export function positive({ strengths }: Pick<DemoProfile, 'strengths'>): string {
  if (!strengths.length) return 'You’ve set a clear goal, and that’s a great place to start.';
  return `Keep building on ${list(strengths)}.`;
}

export function firstSession(
  profile: Pick<DemoProfile, 'weaknesses' | 'flashGrade' | 'daysPerWeek'>,
): string {
  const style = styleOptions.find((s) => profile.weaknesses.includes(s));
  const days = profile.daysPerWeek;
  const when =
    days === null || days === 1
      ? 'On your next climbing day'
      : `On one of your ${days === 4 ? '4 or more' : days} days this week`;
  const grade = profile.flashGrade ? ` around ${profile.flashGrade}` : '';
  const focus = style ? ` Your focus is ${style.toLowerCase()}.` : '';
  return `${when}, warm up, then film one attempt on a problem${grade}.${focus}`;
}

function list(items: string[]): string {
  const lower = items.map((s) => s.toLowerCase());
  if (lower.length < 2) return lower.join('');
  return `${lower.slice(0, -1).join(', ')} and ${lower[lower.length - 1]}`;
}

// The one study onboarding quotes (decision D31, replacing Mermier et al. 2000). Checked against
// its abstract on Dec 2, 2026: 16 advanced male climbers analysed (18 recruited) on a lead route.
// Their red-point ascent (they knew the moves) took 148.7 s against 179.5 s on-sight (first
// try), with fewer exploratory moves and shorter stops. Lead climbing, not bouldering, and the
// time difference is the honest claim: don't say the app makes anyone 17% faster.
export const STUDY = {
  climbers: 16,
  seconds: { first: 179.5, known: 148.7 },
  faster: 17, // % less time: 1 - 148.7 / 179.5 = 0.172
  source: 'Limonta et al., Frontiers in Psychology, 2020',
  url: 'https://doi.org/10.3389/fpsyg.2020.00902',
} as const;
