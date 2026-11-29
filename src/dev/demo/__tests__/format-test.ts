import { ageOn } from '../DemoContext';
import { formatApeIndex, formatLength, formatTimestamp } from '../format';

describe('demo formatting', () => {
  it('shows lengths in the chosen units (stored metric)', () => {
    expect(formatLength(175, 'metric')).toBe('175 cm');
    expect(formatLength(175, 'imperial')).toBe('5′9″');
  });

  it('shows ape index with sign and unit label (decision C12)', () => {
    expect(formatApeIndex(175, 180, 'metric')).toBe('+5 cm');
    expect(formatApeIndex(180, 175, 'metric')).toBe('−5 cm');
    expect(formatApeIndex(175, 175, 'metric')).toBe('±0 cm');
    expect(formatApeIndex(175, 180, 'imperial')).toBe('+2.0 in');
  });

  it('formats video timestamps', () => {
    expect(formatTimestamp(7)).toBe('0:07');
    expect(formatTimestamp(74)).toBe('1:14');
  });
});

describe('age gate (decision G2a: counted from the 1st of the birth month)', () => {
  const today = new Date(2026, 10, 29); // 29 Nov 2026
  it('has had the birthday once the birth month has started', () => {
    expect(ageOn(today, 2013, 11)).toBe(13);
  });
  it('has not had it when the birth month is still ahead', () => {
    expect(ageOn(today, 2013, 12)).toBe(12);
  });
});
