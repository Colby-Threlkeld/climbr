import { render, screen } from '@testing-library/react-native';

import { BetaDots, coverPoint } from '../BetaDots';

describe('coverPoint', () => {
  // A 16:9 photo in a 4:3 box: height fits, the sides are cropped equally.
  const box = { width: 400, height: 300 };
  const aspect = 16 / 9;

  it('keeps the photo center at the box center', () => {
    expect(coverPoint(0.5, 0.5, aspect, box)).toEqual({ x: 200, y: 150 });
  });

  it('crops the overflow equally from both sides', () => {
    const drawnWidth = 300 * aspect; // ≈ 533
    const left = coverPoint(0, 0, aspect, box);
    expect(left.x).toBeCloseTo((400 - drawnWidth) / 2);
    expect(left.y).toBe(0);
  });

  it('crops top and bottom when the photo is taller than the box', () => {
    const p = coverPoint(0.5, 0, 9 / 16, box);
    expect(p.x).toBe(200);
    expect(p.y).toBeLessThan(0);
  });
});

describe('<BetaDots />', () => {
  it('draws nothing until its box has been measured', async () => {
    await render(<BetaDots moves={[{ n: 1, limb: 'LH', x: 0.5, y: 0.5 }]} imageAspect={1} />);
    expect(screen.queryByText('1')).toBeNull();
  });
});
