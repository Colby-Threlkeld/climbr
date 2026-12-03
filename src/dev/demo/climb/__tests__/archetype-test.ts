import { archetypeOf, EDGE_DRILL, SCENARIOS, traitLevels, traitPoints } from '../archetype';

const base = { scenarios: {}, limiters: [], strengths: [], weaknesses: [] };

describe('archetype (D26)', () => {
  it('is an Explorer until there is something to go on', () => {
    expect(archetypeOf(base)).toMatchObject({ name: 'The Explorer', top: null, edge: null });
  });

  it('names the top trait, flavours it with the second, and finds the edge', () => {
    const power = {
      ...base,
      scenarios: { steep: 'love', stuck: 'pull', small: 'hard', high: 'nervous', start: 'jump' },
    };
    expect(traitPoints(power)).toEqual({ power: 5, balance: 0, grip: 0, reading: 0, head: 3 });
    expect(archetypeOf(power)).toMatchObject({
      name: 'The Powerhouse',
      flavor: 'with a calm head',
      top: 'power',
      edge: 'reading',
    });

    const planner = {
      ...base,
      scenarios: { steep: 'avoid', stuck: 'watch', small: 'ok', high: 'nervous', start: 'read' },
    };
    expect(archetypeOf(planner)).toMatchObject({
      name: 'The Strategist',
      flavor: 'with quiet feet',
      edge: 'power',
    });
  });

  it('calls three-way ties an All-Rounder', () => {
    const p = { ...base, strengths: ['Slab', 'Dynos', 'Crimps'] };
    expect(archetypeOf(p)).toMatchObject({ name: 'The All-Rounder', edge: 'head' });
  });

  it('counts what stops you and what you want to work on against a trait', () => {
    const p = { ...base, limiters: ['nerves' as const], weaknesses: ['Overhang'] };
    expect(traitPoints(p)).toMatchObject({ head: -1, power: -1 });
  });

  it('draws levels 1–5 relative to the climber, all 3 when level', () => {
    expect(traitLevels(base).every((t) => t.level === 3)).toBe(true);
    const p = {
      ...base,
      scenarios: { steep: 'love', stuck: 'pull', start: 'jump', high: 'nervous' },
    };
    const levels = Object.fromEntries(traitLevels(p).map((t) => [t.trait, t.level]));
    expect(levels).toMatchObject({ power: 5, grip: 1 });
  });

  it('keeps every question beginner-sized, with help and 3–4 answers', () => {
    for (const q of SCENARIOS) {
      expect(q.help.length).toBeGreaterThan(40);
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.options.length).toBeLessThanOrEqual(4);
    }
  });

  it('never mentions weight or bodies, or calls anything the best (rule 8)', () => {
    const text = JSON.stringify([SCENARIOS, EDGE_DRILL]);
    expect(text).not.toMatch(/weight|lighter|body shape|optimal|best|correct/i);
  });
});
