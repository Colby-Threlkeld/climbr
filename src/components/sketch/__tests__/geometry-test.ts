import { sketchBlob, sketchRect } from '../geometry';

const numbers = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe('sketch geometry', () => {
  it('draws the same line every time for the same box, so nothing flickers', () => {
    expect(sketchRect(200, 60, 30, { seed: 3 })).toEqual(sketchRect(200, 60, 30, { seed: 3 }));
    expect(sketchRect(200, 60, 30, { seed: 3 })).not.toEqual(sketchRect(200, 60, 30, { seed: 4 }));
  });

  it('stays inside its box at every size the app uses, so no line is clipped', () => {
    for (const [w, h, r] of [
      [343, 56, 9999],
      [48, 48, 9999],
      [24, 24, 9999],
      [640, 400, 26],
      [40, 32, 8],
      [300, 10, 9999],
    ]) {
      for (const d of Object.values(sketchRect(w, h, r, { seed: 7 }))) {
        const n = numbers(d);
        expect(n.some(Number.isNaN)).toBe(false);
        n.forEach((v, i) => {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(i % 2 ? h : w);
        });
      }
    }
  });

  it('copes with a box that has no size yet', () => {
    expect(sketchRect(0, 0, 9999).fill).not.toContain('NaN');
    expect(sketchBlob(0, 0)).not.toContain('NaN');
  });
});
