import { GRADES, type Grade } from '@/components/ui';
import { gradeCard } from '@/theme/tokens';

// Each grade's tier, and the one thing that most often decides whether climbers reach it.
// Grounded in performance research rather than gym lore: technique and movement matter most at
// lower grades, and finger strength tracks grade more and more as it rises (e.g. Lattice
// Training's assessment data). It's the usual pattern, not a promise for one climber, so the
// card says "key", never "you need".
const KEYS: Record<string, string> = {
  Foundation: 'Precise footwork',
  Developing: 'Body position',
  Strong: 'Finger strength',
  Advanced: 'Max finger strength',
  Expert: 'Power',
  Elite: 'Targeted training',
};

export type GradeTier = {
  name: string;
  level: number; // 1 = the first tier, used for the rank pips
  glow: string;
  key: string;
};

export const TIER_COUNT = gradeCard.tiers.length;

export function tierOf(grade: Grade): GradeTier {
  const i = GRADES.indexOf(grade);
  let level = 0;
  gradeCard.tiers.forEach((t, n) => {
    if (i >= t.from) level = n;
  });
  const t = gradeCard.tiers[level];
  return { name: t.name, level: level + 1, glow: t.glow, key: KEYS[t.name] };
}
