import { GRADES } from '@/components/ui';
import { defaultProfile } from '@/dev/demo/DemoContext';
import { styleOptions } from '@/dev/demo/data';
import { brand, gradeCard, gymBrand } from '@/theme/tokens';

import {
  climberType,
  firstSession,
  focusAreas,
  gradeLadder,
  MAX_PICKS,
  positive,
  STUDY,
  styleLevels,
} from '../analysis';
import { holdArt } from '../answers/holdArt';
import { climbSteps, type StepCtx } from '../questions';

const empty = {
  ...defaultProfile,
  scenarios: {},
  strengths: [],
  weaknesses: [],
  limiters: [],
  flashGrade: null,
};

describe('report', () => {
  it('names a type from every answer, not just strengths (D26)', () => {
    expect(climberType(defaultProfile).name).toBe('The Crimper');
    expect(climberType(defaultProfile).flavor).toBe('with a planner’s eye');
    expect(climberType({ ...empty, scenarios: {} }).name).toBe('The Explorer');
  });

  it('gives every style one of three levels', () => {
    const levels = styleLevels({ strengths: ['Crimps'], weaknesses: ['Slab'] });
    expect(levels).toHaveLength(styleOptions.length);
    expect(levels.find((l) => l.style === 'Crimps')?.level).toBe(3);
    expect(levels.find((l) => l.style === 'Slab')?.level).toBe(1);
    expect(levels.find((l) => l.style === 'Dynos')?.level).toBe(2);
  });

  it('measures the gap to the goal they chose, and copes without a flash grade', () => {
    expect(gradeLadder({ flashGrade: 'V2', grade: 'V4', targetGrade: 'V6' })).toEqual({
      flash: 2,
      hardest: 4,
      target: 6,
      gap: 2,
    });
    expect(gradeLadder({ flashGrade: null, grade: 'V11+', targetGrade: 'V11+' })).toEqual({
      flash: null,
      hardest: 11,
      target: 11,
      gap: 0,
    });
    expect(gradeLadder({ flashGrade: 'V2', grade: 'V4', targetGrade: null })).toBeNull();
  });

  it('always has 1 to 3 things to work on and something positive (rule 8)', () => {
    const full = {
      ...defaultProfile,
      weaknesses: styleOptions.slice(0, 3),
      limiters: ['feet', 'grip'],
    };
    for (const p of [empty, defaultProfile, full as typeof defaultProfile]) {
      expect(focusAreas(p).length).toBeGreaterThanOrEqual(1);
      expect(focusAreas(p).length).toBeLessThanOrEqual(MAX_PICKS);
      expect(positive(p)).not.toBe('');
      expect(firstSession(p)).not.toMatch(/null|undefined/);
    }
  });

  it('never promises anything, calls a suggestion the best, or mentions bodies (rule 8)', () => {
    const text = JSON.stringify(
      styleOptions.flatMap((s) =>
        (['grip', 'reading', 'feet', 'nerves', 'power', 'unsure'] as const).map((limiter) => {
          const p = { ...defaultProfile, strengths: [s], weaknesses: [s], limiters: [limiter] };
          return [climberType(p), focusAreas(p), positive(p), firstSession(p)];
        }),
      ),
    );
    expect(text).not.toMatch(/optimal|best|correct|guarantee|lose|lighter|your body|body shape/i);
  });

  it('keeps the study’s own numbers (D31)', () => {
    const { first, known } = STUDY.seconds;
    expect(Math.round((1 - known / first) * 100)).toBe(STUDY.faster);
  });
});

describe('onboarding flow', () => {
  const ctx = (patch: Partial<StepCtx> = {}): StepCtx => ({
    profile: Object.assign({}, defaultProfile, ...climbSteps.map((s) => s.blank ?? {})),
    update: jest.fn(),
    minor: false,
    editing: false,
    touched: false,
    touch: jest.fn(),
    next: jest.fn(),
    pickThenNext: jest.fn(),
    footerSpace: 0,
    ...patch,
  });

  it('stays between 10 and 24 screens, with the climb and the report', () => {
    expect(climbSteps.length + 2).toBeGreaterThanOrEqual(10);
    expect(climbSteps.length + 2).toBeLessThanOrEqual(24);
  });

  it('hides Continue until there’s an answer, and never offers to skip', () => {
    const info = ['insight', 'safety']; // nothing to answer
    for (const s of climbSteps) {
      if (!info.includes(s.key)) expect([s.key, s.go?.(ctx())]).toEqual([s.key, null]);
      expect(s.unsure?.(ctx()).label ?? '').not.toMatch(/skip/i);
    }
  });

  it('clears a flash grade and goal that no longer fit a new hardest grade', () => {
    const grade = climbSteps.find((s) => s.key === 'grade');
    const set = (from: StepCtx, to: string) => {
      const card = grade?.body(from) as { props: { onChange: (g: string) => void } };
      card.props.onChange(to);
    };
    const c = ctx({ profile: { ...defaultProfile, flashGrade: 'V3', targetGrade: 'V5' } });
    set(c, 'V2');
    expect(c.update).toHaveBeenLastCalledWith({ grade: 'V2', flashGrade: null });
    set(c, 'V7');
    expect(c.update).toHaveBeenLastCalledWith({ grade: 'V7', targetGrade: null });
    set(c, 'V4');
    expect(c.update).toHaveBeenLastCalledWith({ grade: 'V4' });
  });

  it('never shows minors the training choice (rule 9)', () => {
    const safety = climbSteps.find((s) => s.key === 'safety');
    expect(safety?.body(ctx({ minor: true }))).toBeNull();
    expect(safety?.body(ctx())).not.toBeNull();
  });
});

describe('grade cards', () => {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const luminance = (c: number[]) => {
    const [r, g, b] = c
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: number[], b: number[]) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  it('has a color and a hold for every grade, with readable numbers', () => {
    expect(gradeCard.faces).toHaveLength(GRADES.length);
    GRADES.forEach((grade, i) => {
      expect(holdArt[grade]).toBeDefined();
      const text = rgb(i >= gradeCard.darkFrom ? brand.white : brand.ink);
      for (const stop of gradeCard.faces[i]) {
        expect(contrast(text, rgb(stop))).toBeGreaterThanOrEqual(4.5);
      }
    });
  });

  it('keeps gym logos readable', () => {
    for (const color of Object.values(gymBrand)) {
      expect(contrast(rgb(brand.white), rgb(color))).toBeGreaterThanOrEqual(4.5);
    }
  });
});
