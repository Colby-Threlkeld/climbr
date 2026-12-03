import type { IconName } from '@/components/ui';
import type { DemoProfile, Limiter } from '@/dev/demo/DemoContext';

// The climber archetype (decision D26). Five plain, beginner-friendly scenario questions, each
// worth a few points on five traits, plus what the climber already told us (what stops them,
// what they're good at and want to work on). The top trait names the archetype, the second
// flavours it, and the lowest is the growth edge the report coaches. Plain rules: every point
// traces to an answer, so the report can always say why. Never a score shown as a grade, and
// never about weight or body shape (rule 8).

export type Trait = 'power' | 'balance' | 'grip' | 'reading' | 'head';

export const TRAITS: { key: Trait; label: string; short: string; icon: IconName }[] = [
  { key: 'power', label: 'Power', short: 'Big moves on steep walls', icon: 'flash' },
  { key: 'balance', label: 'Balance', short: 'Feet, hips and body position', icon: 'footsteps' },
  { key: 'grip', label: 'Grip', short: 'Holding small or round holds', icon: 'hand-left' },
  { key: 'reading', label: 'Reading', short: 'Planning the moves', icon: 'eye' },
  { key: 'head', label: 'Head', short: 'Staying calm up high', icon: 'pulse' },
];

export type Points = Partial<Record<Trait, number>>;
export type ScenarioOption = { value: string; label: string; icon: IconName; points: Points };
export type Scenario = {
  key: string;
  title: string;
  // The "?" explanation: what the question means, in words a first-timer knows.
  help: string;
  options: ScenarioOption[];
  tag: (value: string) => string | null; // what gets pinned on the wall
};

export const SCENARIOS: Scenario[] = [
  {
    key: 'steep',
    title: 'A wall leans out over you like a ceiling. You…',
    help: 'Some walls tilt toward you, so you hang underneath them. Climbers call that steep or overhanging. There’s no right answer: we just want to know how it feels to you.',
    options: [
      {
        value: 'love',
        label: 'Love it. Steeper is better',
        icon: 'rocket',
        points: { power: 2, head: 1 },
      },
      {
        value: 'try',
        label: 'Give it a go, but my arms tire fast',
        icon: 'fitness',
        points: { power: 1 },
      },
      {
        value: 'avoid',
        label: 'Pick an upright wall instead',
        icon: 'arrow-up',
        points: { balance: 1 },
      },
    ],
    tag: (v) => (v === 'love' ? 'Loves steep' : null),
  },
  {
    key: 'stuck',
    title: 'You’re stuck on a move. What do you do first?',
    help: 'A “move” is one reach or step from hold to hold. Pick what you actually do, not what you think you should do.',
    options: [
      { value: 'pull', label: 'Pull harder and go for it', icon: 'barbell', points: { power: 2 } },
      {
        value: 'feet',
        label: 'Move my feet or hips and try again',
        icon: 'footsteps',
        points: { balance: 2 },
      },
      {
        value: 'watch',
        label: 'Come down and work out a plan',
        icon: 'eye',
        points: { reading: 2 },
      },
      { value: 'skip', label: 'Try a different climb', icon: 'shuffle', points: {} },
    ],
    tag: (v) =>
      ({ pull: 'Pulls hard', feet: 'Fixes feet', watch: 'Makes a plan' })[v as 'pull'] ?? null,
  },
  {
    key: 'small',
    title: 'Tiny holds that only fit your fingertips feel…',
    help: 'Climbers call these crimps: thin edges where only the tips of your fingers fit. How do they feel when you hold one?',
    options: [
      { value: 'solid', label: 'Solid. I trust them', icon: 'hand-left', points: { grip: 2 } },
      {
        value: 'ok',
        label: 'Okay if my feet are good',
        icon: 'footsteps',
        points: { grip: 1, balance: 1 },
      },
      { value: 'hard', label: 'Hard to hold on to', icon: 'water', points: {} },
    ],
    tag: (v) => (v === 'solid' ? 'Strong fingers' : null),
  },
  {
    key: 'high',
    title: 'Near the top of a climb, you usually feel…',
    help: 'Bouldering walls are short, with thick mats below. This is about how you feel up high, not how strong you are.',
    options: [
      { value: 'excited', label: 'Excited. I go for the top', icon: 'happy', points: { head: 2 } },
      {
        value: 'nervous',
        label: 'A bit nervous, but I keep going',
        icon: 'pulse',
        points: { head: 1 },
      },
      { value: 'scared', label: 'Scared. I often climb down', icon: 'arrow-down', points: {} },
    ],
    tag: (v) => (v === 'excited' ? 'Calm up high' : null),
  },
  {
    key: 'start',
    title: 'How do you start a new climb?',
    help: 'In a gym, each climb is marked by holds of one color, and you start with your hands on the marked start holds.',
    options: [
      {
        value: 'jump',
        label: 'Jump on and figure it out',
        icon: 'flash',
        points: { power: 1, head: 1 },
      },
      {
        value: 'read',
        label: 'Plan the moves from the ground',
        icon: 'map',
        points: { reading: 2 },
      },
      {
        value: 'copy',
        label: 'Watch someone else first',
        icon: 'people',
        points: { reading: 1, balance: 1 },
      },
    ],
    tag: (v) => (v === 'read' ? 'Reads first' : null),
  },
];

const LIMITER_POINTS: Record<Exclude<Limiter, 'unsure'>, Trait> = {
  grip: 'grip',
  feet: 'balance',
  reading: 'reading',
  power: 'power',
  nerves: 'head',
};
const STYLE_TRAIT: Record<string, Trait> = {
  Slab: 'balance',
  Vertical: 'balance',
  'Heel/toe hooks': 'balance',
  Overhang: 'power',
  Dynos: 'power',
  Crimps: 'grip',
  Slopers: 'grip',
};

type Input = Pick<DemoProfile, 'scenarios' | 'limiters' | 'strengths' | 'weaknesses'>;

// Raw points per trait, from every answer that says something about it.
export function traitPoints(p: Input): Record<Trait, number> {
  const out: Record<Trait, number> = { power: 0, balance: 0, grip: 0, reading: 0, head: 0 };
  for (const s of SCENARIOS) {
    const picked = s.options.find((o) => o.value === p.scenarios[s.key]);
    for (const [t, n] of Object.entries(picked?.points ?? {})) out[t as Trait] += n;
  }
  for (const style of p.strengths) if (STYLE_TRAIT[style]) out[STYLE_TRAIT[style]] += 1;
  for (const style of p.weaknesses) if (STYLE_TRAIT[style]) out[STYLE_TRAIT[style]] -= 1;
  for (const l of p.limiters) if (l !== 'unsure') out[LIMITER_POINTS[l]] -= 1;
  return out;
}

// 1–5 per trait, for drawing bars: relative to this climber's own answers, never to anyone
// else, so it says "your strongest" and "your edge", not "good" or "bad".
export function traitLevels(p: Input): { trait: Trait; level: number }[] {
  const pts = traitPoints(p);
  const vals = Object.values(pts);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  return TRAITS.map(({ key }) => ({
    trait: key,
    level: hi === lo ? 3 : 1 + Math.round((4 * (pts[key] - lo)) / (hi - lo)),
  }));
}

const NAMES: Record<Trait, { name: string; line: string }> = {
  power: {
    name: 'The Powerhouse',
    line: 'You climb with force: steep walls and big, committed moves.',
  },
  balance: {
    name: 'The Technician',
    line: 'You climb with your feet and hips, quiet and precise.',
  },
  grip: { name: 'The Crimper', line: 'You trust your fingers on holds others avoid.' },
  reading: {
    name: 'The Strategist',
    line: 'You solve climbs in your head before your hands touch them.',
  },
  head: { name: 'The Daredevil', line: 'You stay calm up high and commit when it counts.' },
};
// The second trait, as an adjective: "a Powerhouse with a planner’s eye".
const FLAVOR: Record<Trait, string> = {
  power: 'with explosive power',
  balance: 'with quiet feet',
  grip: 'with strong fingers',
  reading: 'with a planner’s eye',
  head: 'with a calm head',
};

export type Archetype = {
  name: string;
  line: string;
  flavor: string | null; // null when there's no clear second trait
  top: Trait | null;
  edge: Trait | null; // the trait to grow
};

export const ORDER: Trait[] = TRAITS.map((t) => t.key);
const byPoints = (pts: Record<Trait, number>) =>
  [...ORDER].sort((a, b) => pts[b] - pts[a] || ORDER.indexOf(a) - ORDER.indexOf(b));

export function archetypeOf(p: Input): Archetype {
  const answered = SCENARIOS.filter((s) => p.scenarios[s.key]).length;
  const pts = traitPoints(p);
  const ranked = byPoints(pts);
  const [first, second] = ranked;
  const edge = ranked[ranked.length - 1];
  if (answered < 2 && !p.strengths.length) {
    return {
      name: 'The Explorer',
      line: 'You’re still finding your style, so everything is open.',
      flavor: null,
      top: null,
      edge: null,
    };
  }
  // Three or more traits level at the top: no single one leads.
  if (ranked.filter((t) => pts[t] === pts[first]).length >= 3) {
    return {
      name: 'The All-Rounder',
      line: 'No single style leads. You can adapt to whatever the wall asks.',
      flavor: null,
      top: null,
      edge: pts[edge] < pts[first] ? edge : null,
    };
  }
  return {
    ...NAMES[first],
    flavor: pts[second] > pts[edge] ? FLAVOR[second] : null,
    top: first,
    edge: pts[edge] < pts[first] ? edge : null,
  };
}

// The coaching for a growth edge: one thing to try, in plain words.
export const EDGE_DRILL: Record<Trait, { title: string; how: string }> = {
  power: {
    title: 'Add some pop',
    how: 'On easy steep climbs, push hard with your legs and reach fast for the next hold.',
  },
  balance: {
    title: 'Quiet feet',
    how: 'Climb an easy problem placing each foot without a sound, eyes on it until it’s set.',
  },
  grip: {
    title: 'Get used to small holds',
    how: 'Climb easy problems with small holds, and keep your arms straight to rest your fingers.',
  },
  reading: {
    title: 'Plan before you pull',
    how: 'Point out each hand move from the ground, then climb and compare.',
  },
  head: {
    title: 'Practice falling',
    how: 'Jump off from low down a few times, landing on your feet, then go a little higher.',
  },
};
