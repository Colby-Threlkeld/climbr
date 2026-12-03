import { coverPoint } from '@/components/overlay/BetaDots';
import { touch } from '@/theme/tokens';

import { WALL_ASPECT, type Hold } from './data';

export type Box = { width: number; height: number };

// Where a hold is drawn when the wall photo covers `box`.
export function holdRect(hold: Hold, box: Box) {
  const a = coverPoint(hold.x, hold.y, WALL_ASPECT, box);
  const b = coverPoint(hold.x + hold.w, hold.y + hold.h, WALL_ASPECT, box);
  return { left: a.x, top: a.y, width: b.x - a.x, height: b.y - a.y };
}

// The hold a tap meant. Holds are much smaller than a chalky finger, and too close together for
// a 48 pt button each (C5), so a tap picks the nearest one within reach. Where two overlap, it's
// the smaller one, because the bigger one can be tapped somewhere else.
export function nearestHold(
  holds: readonly Hold[],
  point: { x: number; y: number },
  box: Box,
): Hold | null {
  const inReach = holds
    .map((hold) => {
      const r = holdRect(hold, box);
      const dx = Math.max(r.left - point.x, 0, point.x - (r.left + r.width));
      const dy = Math.max(r.top - point.y, 0, point.y - (r.top + r.height));
      return { hold, away: Math.hypot(dx, dy), area: r.width * r.height };
    })
    .filter((h) => h.away <= touch.min / 2)
    .sort((a, b) => a.away - b.away || a.area - b.area);
  return inReach[0]?.hold ?? null;
}
