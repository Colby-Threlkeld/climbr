import type { Grade } from '@/components/ui';

import { daysAgo } from '../format';
import type { Crop } from '../PhotoCrop';

import { ME, type CrewPost, type CrewState, type Result, type SessionClimb } from './types';

// Made-up climbers and sessions for the Crew demo. Nobody here is real.
const quiet = { caption: '', chalks: 0, chalkedByMe: false, comments: [], video: false };
const shared = { ...quiet, audience: 'followers' } as const;

// Short-hand for a session's climbs: [grade, result] pairs, in the order they were climbed.
const climbs = (id: string, list: [Grade, Result][]): SessionClimb[] =>
  list.map(([grade, result], i) => ({ id: `${id}-${i}`, grade, result }));

const posts: CrewPost[] = [
  {
    ...shared,
    id: 'p1',
    authorId: 'maya',
    title: 'Evening session',
    gym: 'Chalk Yard',
    video: true,
    climbs: climbs('p1', [
      ['V2', 'flash'],
      ['V3', 'flash'],
      ['V3', 'sent'],
      ['V4', 'sent'],
      ['V5', 'project'],
      ['V4', 'sent'],
    ]),
    caption: 'The yellow V4 finally clicked. Trust the round foot!',
    date: daysAgo(1),
    chalks: 6,
    comments: [
      { id: 'c1', authorId: 'jonah', text: 'That last move looked so calm.' },
      { id: 'c2', authorId: 'lena', text: 'Trying this one on Friday.' },
    ],
  },
  {
    ...shared,
    id: 'p2',
    authorId: 'jonah',
    title: 'Slab day',
    gym: 'Granite Room',
    climbs: climbs('p2', [
      ['V1', 'flash'],
      ['V2', 'flash'],
      ['V2', 'flash'],
      ['V3', 'sent'],
    ]),
    caption: 'Slow feet, no hands needed.',
    date: daysAgo(2),
    chalks: 4,
    chalkedByMe: true,
  },
  {
    ...shared,
    id: 'p3',
    authorId: ME,
    title: 'Lunch climb',
    gym: 'Chalk Yard',
    climbs: climbs('p3', [
      ['V2', 'flash'],
      ['V3', 'sent'],
      ['V3', 'sent'],
    ]),
    date: daysAgo(2),
    chalks: 2,
    comments: [{ id: 'c3', authorId: 'maya', text: 'Nice one! See you there next week?' }],
  },
  {
    ...quiet,
    id: 'p4',
    authorId: ME,
    audience: 'me',
    video: true,
    title: 'Projecting the red arête',
    gym: 'Granite Room',
    climbs: climbs('p4', [
      ['V3', 'flash'],
      ['V5', 'project'],
    ]),
    caption: 'Notes for next time: start with the left foot higher.',
    date: daysAgo(4),
  },
  {
    ...shared,
    id: 'p5',
    authorId: 'maya',
    title: 'Volume night',
    gym: 'Northside Boulders',
    climbs: climbs('p5', [
      ['V3', 'flash'],
      ['V4', 'flash'],
      ['V5', 'sent'],
      ['V6', 'project'],
    ]),
    caption: 'One move left on the black V6.',
    date: daysAgo(5),
    chalks: 5,
  },
  // Not followed: shows that a private climber's posts stay hidden until they approve you.
  {
    ...shared,
    id: 'p6',
    authorId: 'priya',
    video: true,
    title: 'Dyno practice',
    gym: 'Northside Boulders',
    climbs: climbs('p6', [
      ['V4', 'sent'],
      ['V5', 'sent'],
    ]),
    date: daysAgo(1),
    chalks: 11,
  },
];

// Which part of the sample photo each made-up highlight shows. Kept out of the posts themselves,
// because a post only holds what its climber chose to share.
export const sampleCrops: Record<string, Crop> = {
  p1: { x: 0.3, y: 0.42, zoom: 1.9 },
  p4: { x: 0.8, y: 0.2, zoom: 1.9 },
  p6: { x: 0.5, y: 0.7, zoom: 2.2 },
};

export const initialCrew: CrewState = {
  climbers: [
    {
      id: 'maya',
      name: 'Maya Ellis',
      gym: 'Chalk Yard',
      figure: 'woman',
      bio: 'Overhangs after work. Slowly learning slab.',
      followers: 48,
      following: 51,
    },
    {
      id: 'jonah',
      name: 'Jonah Park',
      gym: 'Granite Room',
      figure: 'man',
      bio: 'Slab enjoyer. Feet first.',
      followers: 33,
      following: 29,
    },
    {
      id: 'priya',
      name: 'Priya Nair',
      gym: 'Northside Boulders',
      figure: 'woman',
      bio: 'Dynos and bad jokes.',
      followers: 112,
      following: 64,
    },
    {
      id: 'theo',
      name: 'Theo Lund',
      gym: 'Chalk Yard',
      figure: 'man',
      bio: 'Six months in, hooked.',
      followers: 12,
      following: 20,
    },
    {
      id: 'lena',
      name: 'Lena Ortiz',
      gym: 'Granite Room',
      figure: 'woman',
      bio: 'Crimps over everything.',
      followers: 27,
      following: 30,
    },
  ],
  posts,
  following: { maya: 'following', jonah: 'following' },
  followers: ['maya', 'jonah'],
  requests: ['theo', 'lena'],
  blocked: [],
  nextId: 1,
};

export const results: {
  value: Result;
  label: string;
  icon: 'flash' | 'checkmark' | 'hourglass-outline';
}[] = [
  { value: 'flash', label: 'Flash', icon: 'flash' },
  { value: 'sent', label: 'Sent', icon: 'checkmark' },
  { value: 'project', label: 'Project', icon: 'hourglass-outline' },
];
export const resultLabel = (value: Result) => results.find((r) => r.value === value)!.label;

// A default title from the time of day, like Strava's "Morning run". Editable.
export function sessionTitle(now: Date): string {
  const h = now.getHours();
  if (h < 11) return 'Morning session';
  if (h < 14) return 'Lunch climb';
  if (h < 17) return 'Afternoon session';
  return 'Evening session';
}
