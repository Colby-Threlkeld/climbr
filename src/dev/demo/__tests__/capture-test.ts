import { MAX_RECORD_S, nearestStop, nextTimer, pinchZoom } from '../camera';
import { spanScale, spanZoom } from '../climb/SpanFigure';
import { holds } from '../data';
import { holdRect, nearestHold } from '../nearestHold';
import { clipLength, moveEnd, moveStart } from '../trim';

describe('camera', () => {
  it('cycles the timer', () => {
    expect([0, 3, 10].map(nextTimer)).toEqual([3, 10, 0]);
  });

  it('keeps a pinch between 1× and 3×, and picks the closest button', () => {
    expect([pinchZoom(1, 0.2), pinchZoom(1, 2), pinchZoom(2, 4)]).toEqual([1, 2, 3]);
    expect([1.2, 1.8, 2.9].map(nearestStop)).toEqual([1, 2, 3]);
  });
});

describe('trim', () => {
  it('stops at the clip, the other end and the 60-second limit', () => {
    expect([moveStart(-5, 20), moveStart(25, 20), moveStart(5, 100)]).toEqual([0, 19, 40]);
    expect([moveEnd(50, 3, 34), moveEnd(1, 3, 34), moveEnd(110, 10, 110)]).toEqual([34, 4, 70]);
  });

  it('ignores a clip length that makes no sense', () => {
    for (const bad of [undefined, 'junk', '-4', '1', ['9', '9']]) {
      expect(clipLength(bad, 34, MAX_RECORD_S)).toBe(34);
    }
    expect(clipLength('4', 34, MAX_RECORD_S)).toBe(4);
    expect(clipLength('9999', 34, MAX_RECORD_S)).toBe(MAX_RECORD_S);
  });
});

describe('nearestHold', () => {
  const box = { width: 360, height: 270 };
  const middle = (id: string) => {
    const r = holdRect(
      holds.find((h) => h.id === id)!,
      box,
    );
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  it('picks every hold from its own middle', () => {
    for (const { id } of holds) expect(nearestHold(holds, middle(id), box)?.id).toBe(id);
  });

  it('forgives a near miss, but not a tap on bare wall', () => {
    const r = holdRect(
      holds.find((h) => h.id === 'b4')!,
      box,
    );
    expect(nearestHold(holds, { x: r.left + r.width + 10, y: r.top }, box)?.id).toBe('b4');
    expect(nearestHold(holds, { x: 230, y: 60 }, box)).toBeNull();
  });
});

describe('wingspan picture', () => {
  it('only zooms out when the arms would go past the edges', () => {
    expect(spanZoom(180, 175)).toBe(1);
    expect(spanZoom(120, 175)).toBe(1);
    expect(230 * spanScale(300, 175) * spanZoom(230, 175)).toBeCloseTo(300);
  });
});
