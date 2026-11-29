// Display helpers for the demo. Everything is stored metric (rule 14); imperial is only a view.
export type Units = 'metric' | 'imperial';

const CM_PER_IN = 2.54;

export function formatLength(cm: number, units: Units): string {
  if (units === 'metric') return `${Math.round(cm)} cm`;
  const totalIn = Math.round(cm / CM_PER_IN);
  return `${Math.floor(totalIn / 12)}′${totalIn % 12}″`;
}

// Decision C12: ape index always in the user's units, with the unit label and a sign.
export function formatApeIndex(heightCm: number, wingspanCm: number, units: Units): string {
  const diff = wingspanCm - heightCm;
  const sign = diff > 0 ? '+' : diff < 0 ? '−' : '±';
  const abs = Math.abs(diff);
  return units === 'metric'
    ? `${sign}${Math.round(abs)} cm`
    : `${sign}${(abs / CM_PER_IN).toFixed(1)} in`;
}

// Intl, not hand-built strings, so dates follow the device locale.
export function formatDay(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function daysAgo(n: number): Date {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}
