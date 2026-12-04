import { contrastRatio, hexToRgb } from '@/theme/contrast';
import { colors } from '@/theme/tokens';

import { dayText, goalText, ridgeAt, weekLabel, weekOf } from '../week';

const friday = new Date(2026, 10, 27, 18);
const on = (day: number, climbs = 1, hour = 12) => ({
  date: new Date(2026, 10, day, hour),
  climbs,
});

describe('weekOf', () => {
  it('runs Monday to Sunday and marks climbed days and today', () => {
    const { days } = weekOf(friday, [on(23), on(25)]);
    expect(days.map((d) => d.climbed)).toEqual([true, false, true, false, false, false, false]);
    expect(days.findIndex((d) => d.isToday)).toBe(4);
  });

  it('keeps Sunday in the week that started the Monday before', () => {
    const { days } = weekOf(new Date(2026, 10, 29, 23, 59), [on(23)]);
    expect(days[0].climbed).toBe(true);
    expect(days[6].isToday).toBe(true);
  });

  it('leaves out other weeks and counts two visits in one day as one session', () => {
    const week = weekOf(friday, [on(22, 9), on(23, 2, 9), on(23, 3, 20), on(30, 9)]);
    expect(week.sessions).toBe(1);
    expect(week.climbs).toBe(5);
  });

  it('has seven different days when the clocks change', () => {
    for (const today of [new Date(2026, 2, 8), new Date(2026, 9, 25), new Date(2026, 10, 1)]) {
      expect(new Set(weekOf(today, []).days.map((d) => d.name)).size).toBe(7);
    }
  });
});

describe('week text', () => {
  it('counts up to the goal, then says it was met', () => {
    expect(goalText(0, 3)).toBe('0 of 3 sessions');
    expect(goalText(3, 3)).toBe('3 sessions, goal met');
    expect(goalText(1, 1)).toBe('1 session, goal met');
  });

  it('reads the strip as one sentence', () => {
    expect(weekLabel(weekOf(friday, []), 3)).toContain('0 of 3 sessions. No climbing yet.');
    expect(weekLabel(weekOf(friday, [on(23)]), 3)).toContain('Climbed ');
  });
});

describe('week ridge', () => {
  it('puts each day exactly at its own height, with no overshoot between', () => {
    const heights = [10, 60, 10, 40];
    heights.forEach((h, i) => expect(ridgeAt(heights, i)).toBe(h));
    expect(ridgeAt(heights, 0.5)).toBe(35);
    expect(ridgeAt(heights, -1)).toBe(10); // dragged past either end
    expect(ridgeAt(heights, 9)).toBe(40);
  });

  it('never calls a day without climbing missed', () => {
    const { days } = weekOf(friday, [on(23, 5), on(25, 1)]);
    expect(dayText(days[0])).toMatch(/: 5 climbs$/);
    expect(dayText(days[1])).toMatch(/: rest day$/);
    expect(dayText(days[2])).toMatch(/: 1 climb$/);
    expect(dayText(days[4])).toBe('Today: no climbs yet');
    expect(dayText(days[6])).toMatch(/: still to come$/);
  });
});

describe('week card: contrast (WCAG AA for graphics)', () => {
  const ratio = (a: string, b: string) => contrastRatio(hexToRgb(a), hexToRgb(b));
  for (const scheme of ['light', 'dark'] as const) {
    it(`${scheme}: today's ring, climbed dots and their checks ≥ 3:1`, () => {
      const c = colors[scheme];
      expect(ratio(c.tint, c.surface)).toBeGreaterThanOrEqual(3);
      expect(ratio(c.accent, c.surface)).toBeGreaterThanOrEqual(3);
      expect(ratio(c.onAccent, c.accent)).toBeGreaterThanOrEqual(3);
    });
  }
});
