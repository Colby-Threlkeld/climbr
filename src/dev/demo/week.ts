// The Home week strip. Pure functions, so they're easy to test.

// One visit to the gym. Sample data only: nothing in the app logs climbs yet (decisions.md,
// pending decision H1).
export type Session = { date: Date; climbs: number };

export type WeekDay = {
  name: string;
  letter: string;
  climbs: number;
  climbed: boolean;
  isToday: boolean;
  isFuture: boolean;
};
export type Week = { days: WeekDay[]; sessions: number; climbs: number };

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

// Monday to Sunday around `today`, in local time. Two visits in one day count as one session.
export function weekOf(today: Date, log: Session[]): Week {
  const sinceMonday = (today.getDay() + 6) % 7; // getDay() starts on Sunday
  const days: WeekDay[] = [];
  let climbs = 0;
  for (let i = 0; i < 7; i++) {
    // Counts calendar days, not 24-hour steps, which go wrong when the clocks change.
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - sinceMonday + i);
    const visits = log.filter((s) => sameDay(s.date, date));
    const count = visits.reduce((sum, s) => sum + s.climbs, 0);
    climbs += count;
    days.push({
      name: new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(date),
      letter: new Intl.DateTimeFormat(undefined, { weekday: 'narrow' }).format(date),
      climbs: count,
      climbed: visits.length > 0,
      isToday: sameDay(date, today),
      isFuture: i > sinceMonday,
    });
  }
  return { days, sessions: days.filter((d) => d.climbed).length, climbs };
}

// The last `count` weeks, oldest first, ending with the week around `today` (Profile's calendar).
export function weeksOf(today: Date, log: Session[], count: number): Week[] {
  return Array.from({ length: count }, (_, i) => {
    const back = count - 1 - i;
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back * 7);
    const week = weekOf(day, log);
    // Only the current week has a today and a future.
    if (back > 0) week.days = week.days.map((d) => ({ ...d, isToday: false, isFuture: false }));
    return week;
  });
}

// Never mentions missed days: rest is part of training.
export function goalText(sessions: number, goal: number): string {
  if (sessions < goal) return `${sessions} of ${goal} sessions`;
  return `${sessions} ${sessions === 1 ? 'session' : 'sessions'}, goal met`;
}

// The whole strip as one sentence for screen readers, instead of seven separate letters.
export function weekLabel({ days, sessions }: Week, goal: number): string {
  const climbed = days.filter((d) => d.climbed).map((d) => d.name);
  const today = days.find((d) => d.isToday);
  return [
    `This week: ${goalText(sessions, goal)}.`,
    climbed.length > 0 ? `Climbed ${climbed.join(', ')}.` : 'No climbing yet.',
    today ? `Today is ${today.name}.` : '',
  ]
    .join(' ')
    .trim();
}

// One day, for the ridge. A past day without climbing is a rest day, never a missed one.
export function dayText({ name, climbs, climbed, isToday, isFuture }: WeekDay): string {
  const day = isToday ? 'Today' : name;
  if (climbed) return `${day}: ${climbs} ${climbs === 1 ? 'climb' : 'climbs'}`;
  if (isFuture) return `${day}: still to come`;
  return isToday ? 'Today: no climbs yet' : `${day}: rest day`;
}

// The ridge's height anywhere between two days. The drawing and the climber both use it, so
// their feet never leave the line. Flat at each day, with a smooth slope between.
export function ridgeAt(heights: readonly number[], at: number): number {
  'worklet';
  const i = Math.min(Math.max(Math.floor(at), 0), heights.length - 2);
  const t = Math.min(Math.max(at - i, 0), 1);
  return heights[i] + (heights[i + 1] - heights[i]) * t * t * (3 - 2 * t);
}
