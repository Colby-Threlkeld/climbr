import { GRADES, type Grade } from '@/components/ui';

import { initialCrew } from './data';
import {
  ME,
  type CrewPost,
  type CrewState,
  type Draft,
  type Result,
  type SessionClimb,
} from './types';

// Crew's rules, with no React, so they're easy to test. This only demonstrates them: in the real
// app, RLS has to enforce every one (age, followers, blocks), because a client can be bypassed.

export const MAX_CLIMBS = 40; // a long session, with room to spare

// Adults only for now. Unknown age counts as an adult, as on the demo's Capture screen.
// The real server must do the opposite and refuse when it can't confirm an age.
export const crewAllowed = (age: number | null) => age === null || age >= 18;

export type CrewAction =
  | { type: 'follow' | 'unfollow'; id: string } // unfollow also cancels a request
  | { type: 'approve' | 'decline' | 'removeFollower' | 'block'; id: string }
  | { type: 'toggleChalk' | 'deletePost'; id: string }
  | { type: 'comment'; id: string; text: string }
  | { type: 'share'; draft: Draft; date: Date }
  | { type: 'reset' };

const without = (ids: string[], id: string) => ids.filter((x) => x !== id);

// Missing and blocked climbers look the same, so a link can't reveal who blocked whom.
export function findClimber(state: CrewState, id: string) {
  return state.blocked.includes(id) ? undefined : state.climbers.find((c) => c.id === id);
}

export function canViewClimbs(state: CrewState, id: string): boolean {
  if (id === ME) return true;
  return findClimber(state, id) !== undefined && state.following[id] === 'following';
}

// The one visibility check. The feed, profiles and direct links all go through it.
export function canViewPost(state: CrewState, post: CrewPost): boolean {
  if (post.authorId === ME) return true;
  return post.audience === 'followers' && canViewClimbs(state, post.authorId);
}

export function findPost(state: CrewState, id: string): CrewPost | undefined {
  return state.posts.find((p) => p.id === id && canViewPost(state, p));
}

export function visibleComments(state: CrewState, post: CrewPost) {
  return post.comments.filter((c) => !state.blocked.includes(c.authorId));
}

// Newest first. The sort keeps the order of same-day posts, and new posts are added at the front.
export function feedFor(state: CrewState): CrewPost[] {
  return state.posts
    .filter((p) => canViewPost(state, p))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

export const postsBy = (state: CrewState, id: string) =>
  feedFor(state).filter((p) => p.authorId === id);

const gradeIndex = (g: Grade) => GRADES.indexOf(g);
const hardestOf = (climbs: SessionClimb[]): Grade | null => {
  const top = Math.max(-1, ...climbs.map((c) => gradeIndex(c.grade)));
  return GRADES[top] ?? null;
};

// A session's headline numbers. Only topped climbs (flash or sent) count as sends; a project
// isn't a send yet, so it can't be the top grade either.
export function sessionStats(climbs: SessionClimb[]) {
  const sends = climbs.filter((c) => c.result !== 'project');
  return {
    top: hardestOf(sends),
    sends: sends.length,
    flashes: climbs.filter((c) => c.result === 'flash').length,
    projects: climbs.length - sends.length,
  };
}

// Across sessions the viewer can see (a climber's page).
export function statsFor(posts: CrewPost[]): { climbs: number; hardest: Grade | null } {
  const all = posts.flatMap((p) => p.climbs);
  const s = sessionStats(all);
  return { climbs: s.sends, hardest: s.top };
}

// Climbs in the order a strip draws them: easiest first, so a session reads as a little
// pyramid. Same-grade climbs keep their order.
export const pyramid = (climbs: SessionClimb[]) =>
  [...climbs].sort((a, b) => gradeIndex(a.grade) - gradeIndex(b.grade));

type ReadyDraft = Draft & { gym: string };
export function canShare(d: Draft): d is ReadyDraft {
  return d.title.trim() !== '' && d.gym !== null && d.climbs.length > 0;
}

// The draft's climb list, kept in range.
export function addClimb(d: Draft, grade: Grade, result: Result, id: string): Draft {
  if (d.climbs.length >= MAX_CLIMBS) return d;
  return { ...d, climbs: [...d.climbs, { id, grade, result }] };
}
export const removeClimb = (d: Draft, id: string): Draft => ({
  ...d,
  climbs: d.climbs.filter((c) => c.id !== id),
});
export const setResult = (d: Draft, id: string, result: Result): Draft => ({
  ...d,
  climbs: d.climbs.map((c) => (c.id === id ? { ...c, result } : c)),
});

function updatePost(state: CrewState, id: string, change: (p: CrewPost) => CrewPost): CrewState {
  return {
    ...state,
    posts: state.posts.map((p) => (p.id === id && canViewPost(state, p) ? change(p) : p)),
  };
}

export function crewReducer(state: CrewState, action: CrewAction): CrewState {
  switch (action.type) {
    case 'follow':
      // Always a request: only the other climber can turn it into "following".
      if (!findClimber(state, action.id) || (state.following[action.id] ?? 'none') !== 'none') {
        return state;
      }
      return { ...state, following: { ...state.following, [action.id]: 'requested' } };
    case 'unfollow':
      return { ...state, following: { ...state.following, [action.id]: 'none' } };
    case 'approve':
      // Lets them see your posts. It doesn't make you follow them.
      if (!state.requests.includes(action.id)) return state;
      return {
        ...state,
        requests: without(state.requests, action.id),
        followers: [...state.followers, action.id],
      };
    case 'decline':
      return { ...state, requests: without(state.requests, action.id) };
    case 'removeFollower':
      return { ...state, followers: without(state.followers, action.id) };
    case 'block':
      if (!findClimber(state, action.id)) return state;
      return {
        ...state,
        blocked: [...state.blocked, action.id],
        following: { ...state.following, [action.id]: 'none' },
        followers: without(state.followers, action.id),
        requests: without(state.requests, action.id),
      };
    case 'toggleChalk':
      return updatePost(state, action.id, (p) => ({ ...p, chalkedByMe: !p.chalkedByMe }));
    case 'comment': {
      const text = action.text.trim();
      if (!text) return state;
      const comment = { id: `new-${state.nextId}`, authorId: ME, text };
      const next = updatePost(state, action.id, (p) => ({
        ...p,
        comments: [...p.comments, comment],
      }));
      return { ...next, nextId: state.nextId + 1 };
    }
    case 'deletePost':
      return {
        ...state,
        posts: state.posts.filter((p) => p.id !== action.id || p.authorId !== ME),
      };
    case 'share': {
      const d = action.draft;
      if (!canShare(d)) return state;
      const id = `new-${state.nextId}`;
      // Copied field by field, so nothing extra on a draft can end up in a post.
      const post: CrewPost = {
        id,
        authorId: ME,
        title: d.title.trim(),
        gym: d.gym,
        date: action.date,
        climbs: d.climbs
          .slice(0, MAX_CLIMBS)
          .map((c, i) => ({ id: `${id}-${i}`, grade: c.grade, result: c.result })),
        video: d.clip,
        caption: d.caption.trim(),
        audience: d.audience,
        chalks: 0,
        chalkedByMe: false,
        comments: [],
      };
      return { ...state, posts: [post, ...state.posts], nextId: state.nextId + 1 };
    }
    case 'reset':
      return initialCrew;
  }
}
