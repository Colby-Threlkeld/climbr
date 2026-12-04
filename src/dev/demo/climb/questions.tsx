import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { GRADES, ListRow, ListSection, Text, type Grade, type IconName } from '@/components/ui';
import type { DemoProfile, Limiter } from '@/dev/demo/DemoContext';
import { goalOptions, gymDirectory, styleOptions } from '@/dev/demo/data';
import { formatLength } from '@/dev/demo/format';
import { spacing } from '@/theme/tokens';

import { MAX_PICKS, STUDY } from './analysis';
import { SCENARIOS } from './archetype';
import { HeightAnswer, WingspanAnswer } from './answers/Body';
import { goalArt, styleArt } from './answers/art';
import {
  ChalkHands,
  GymList,
  IconTiles,
  PictureTiles,
  PinBoard,
  ScenarioRows,
  ShoeShelf,
} from './answers/Choices';
import { GradeCards } from './answers/GradeCards';
import { FigurePick } from './answers/FigurePick';
import { WeekDays } from './answers/WeekDays';
import { Insight } from './Insight';

export type StepCtx = {
  profile: DemoProfile;
  update: (patch: Partial<DemoProfile>) => void;
  minor: boolean;
  editing: boolean; // opened from Profile to change height and wingspan
  touched: boolean; // they've used this screen's control, or already answered it
  touch: () => void;
  next: () => void;
  pickThenNext: () => void; // single choice: show the pick for a beat, then move on
  footerSpace: number; // what the floating button covers
};

type Action = { label: string; onPress: () => void };

// Every screen before the climb. The title never moves.
export type ClimbStep = {
  key: string;
  title: string;
  note?: string; // only when the question can't be answered without it
  // The "?" beside the title (D26): what the question means, in words a first-timer knows.
  help?: string;
  // The answer fills the screen and handles its own scrolling. Otherwise, the part below the
  // title scrolls, but only when it doesn't fit.
  fill?: boolean;
  body: (ctx: StepCtx) => ReactNode;
  // The blue button. null = not answered yet, so there's no button.
  go?: (ctx: StepCtx) => Action | null;
  // A gray button, shown until there's an answer. Only on questions where "I don't know" is
  // useful to us, and it's never just a skip.
  unsure?: (ctx: StepCtx) => Action;
  tag: (profile: DemoProfile) => string | null; // what gets pinned beside a hold in the climb
  // The unanswered state. Onboarding starts each question from this, so nothing is
  // pre-selected before the climber has answered it.
  blank?: Partial<DemoProfile>;
};

const EXPERIENCE = [
  { value: 'new', label: 'Under a year', note: 'Still learning the moves' },
  { value: '1-3y', label: '1–3 years', note: 'Regular, getting stronger' },
  { value: '3y+', label: '3+ years', note: 'Been at it a while' },
] as const;

const LIMITERS: {
  value: Exclude<Limiter, 'unsure'>;
  label: string;
  note: string;
  tag: string;
  icon: IconName;
}[] = [
  { value: 'grip', label: 'Grip', note: 'My hands give out', tag: 'Grip', icon: 'hand-left' },
  {
    value: 'feet',
    label: 'Footwork',
    note: 'My feet slip or cut',
    tag: 'Footwork',
    icon: 'footsteps',
  },
  {
    value: 'reading',
    label: 'Reading',
    note: 'I can’t see the next move',
    tag: 'Reading moves',
    icon: 'eye',
  },
  { value: 'power', label: 'Power', note: 'I can’t pull through', tag: 'Big moves', icon: 'flash' },
  {
    value: 'nerves',
    label: 'Nerves',
    note: 'I get scared up high',
    tag: 'Confidence',
    icon: 'pulse',
  },
];

type ListKey = 'strengths' | 'weaknesses' | 'goals';

function toggle(ctx: StepCtx, key: ListKey, item: string, on: boolean) {
  const list = ctx.profile[key];
  const patch: Partial<DemoProfile> = {
    [key]: on ? [...list, item] : list.filter((x) => x !== item),
  };
  // Going back to add a strength takes it off the list to improve: it can't be both.
  if (key === 'strengths') patch.weaknesses = ctx.profile.weaknesses.filter((x) => x !== item);
  ctx.update(patch);
}

// What every "pick any" answer needs, however it's drawn.
function multi(ctx: StepCtx, key: ListKey, options: readonly string[]) {
  return {
    options,
    picked: ctx.profile[key],
    onToggle: (item: string, on: boolean) => toggle(ctx, key, item, on),
  };
}

function listTag(list: string[]): string | null {
  if (!list.length) return null;
  return list.length === 1 ? list[0] : `${list[0]} +${list.length - 1}`;
}

const goIf = (ctx: StepCtx, answered: boolean) =>
  answered ? { label: 'Continue', onPress: ctx.next } : null;

// Single choices move on by themselves. The button is only for coming back to one that's
// already answered.
const revisit = (answered: (p: DemoProfile) => boolean) => (ctx: StepCtx) =>
  goIf(ctx, ctx.touched && answered(ctx.profile));

const unsureOf = (key: 'strengths' | 'weaknesses') => (ctx: StepCtx) => ({
  label: 'I’m not sure yet',
  onPress: () => {
    ctx.update({ [key]: [] });
    ctx.next();
  },
});

// Where each row of cards starts. It isn't an answer until they touch the cards, and the button
// names the grade, so it's never picked by accident.
const START: Grade = 'V3';
const lower = (a: Grade, b: Grade) => (GRADES.indexOf(a) < GRADES.indexOf(b) ? a : b);
const above = (g: Grade) => GRADES[Math.min(GRADES.indexOf(g) + 1, GRADES.length - 1)];

// Changing the hardest grade clears any later answer that no longer makes sense: you can't
// flash harder than your hardest, and a goal can't be easier than it.
function setHardest(ctx: StepCtx, grade: Grade) {
  const { flashGrade, targetGrade } = ctx.profile;
  const patch: Partial<DemoProfile> = { grade };
  if (flashGrade && GRADES.indexOf(flashGrade) > GRADES.indexOf(grade)) patch.flashGrade = null;
  if (targetGrade && GRADES.indexOf(targetGrade) < GRADES.indexOf(grade)) patch.targetGrade = null;
  ctx.update(patch);
}

// The archetype's scenario questions (D26). One tap each, and they move on by themselves.
// Plain words a first-timer can answer, with a "?" that explains any climbing term.
const scenarioSteps: ClimbStep[] = SCENARIOS.map((q, i) => ({
  key: `scenario-${q.key}`,
  title: q.title,
  help: q.help,
  body: (ctx) => (
    <ScenarioRows
      label={q.title}
      options={q.options}
      value={ctx.profile.scenarios[q.key] ?? null}
      onPick={(value) => {
        ctx.update({ scenarios: { ...ctx.profile.scenarios, [q.key]: value } });
        ctx.pickThenNext();
      }}
    />
  ),
  go: revisit((p) => !!p.scenarios[q.key]),
  tag: (p) => {
    const v = p.scenarios[q.key];
    return v ? q.tag(v) : null;
  },
  // All the answers live in one object, so only the first scenario clears it.
  blank: i === 0 ? { scenarios: {} } : undefined,
}));

// Order: reach first (it changes suggested moves the most), then the research that explains why
// the rest matters, level, style, goals, and the legal part last.
// Every question is answered in its own way, so each one feels new. The pictures are in answers/.
export const climbSteps: ClimbStep[] = [
  {
    // First (D37): which climber stands for you, so the one climbing your answers is you.
    key: 'figure',
    title: 'Which best describes you?',
    help: 'We only use this to draw your climber. It never changes your beta or coaching.',
    body: (ctx) => (
      <FigurePick
        gender={ctx.profile.gender}
        figure={ctx.profile.figure}
        onPick={(gender, figure) => {
          if (figure) {
            ctx.update({ gender, figure });
            ctx.pickThenNext();
          } else ctx.update({ gender });
        }}
      />
    ),
    go: (ctx) => goIf(ctx, ctx.touched && ctx.profile.gender !== null),
    tag: (p) => (p.gender ? 'That’s you' : null),
    blank: { gender: null },
  },
  {
    key: 'height',
    title: 'How tall are you?',
    fill: true,
    body: (ctx) => (
      <HeightAnswer
        value={ctx.profile.heightCm}
        units={ctx.profile.units}
        onChange={(heightCm) => ctx.update({ heightCm })}
        onUnits={(units) => ctx.update({ units })}
        onTouch={ctx.touch}
      />
    ),
    go: (ctx) => goIf(ctx, ctx.touched),
    tag: (p) => formatLength(p.heightCm, p.units),
  },
  {
    key: 'wingspan',
    title: 'What’s your wingspan?',
    fill: true,
    body: (ctx) => {
      const value = ctx.profile.wingspanCm ?? ctx.profile.heightCm;
      return (
        <WingspanAnswer
          value={value}
          heightCm={ctx.profile.heightCm}
          units={ctx.profile.units}
          footerSpace={ctx.footerSpace}
          onChange={(wingspanCm) => ctx.update({ wingspanCm })}
          onUnits={(units) => ctx.update({ units })}
          onTouch={() => {
            // A tap can mean "yes, the same as my height": that's a measurement, not a guess.
            if (ctx.profile.wingspanCm === null) ctx.update({ wingspanCm: value });
            ctx.touch();
          }}
        />
      );
    },
    go: (ctx) =>
      ctx.touched ? { label: ctx.editing ? 'Save' : 'Continue', onPress: ctx.next } : null,
    unsure: (ctx) => ({
      label: 'Not sure, use my height',
      onPress: () => {
        ctx.update({ wingspanCm: null });
        ctx.next();
      },
    }),
    tag: (p) => (p.wingspanCm ? `${formatLength(p.wingspanCm, p.units)} span` : 'Span = height'),
    blank: { wingspanCm: null },
  },
  {
    key: 'insight',
    // Dec 2 2026 (D31): a result people want, then why the app helps. Knowing the moves is
    // what Read a route and Review a climb give you, so the stat is the pitch.
    title: 'Know the moves before you touch the wall.',
    note: 'When climbers already knew a route’s moves, they climbed it faster, with fewer stops. Cruxshot shows you suggested moves before you start, and what to change after.',
    body: () => <Insight />,
    go: (ctx) => goIf(ctx, true),
    tag: () => null,
  },
  {
    key: 'experience',
    title: 'How long have you been bouldering?',
    body: (ctx) => (
      <ShoeShelf
        options={EXPERIENCE}
        value={ctx.profile.experience}
        onPick={(experience) => {
          ctx.update({ experience });
          ctx.pickThenNext();
        }}
      />
    ),
    go: revisit((p) => p.experience !== null),
    tag: (p) => EXPERIENCE.find((e) => e.value === p.experience)?.label ?? null,
    blank: { experience: null },
  },
  {
    key: 'days',
    title: 'Which days do you climb?',
    fill: true,
    body: (ctx) => (
      <WeekDays
        footerSpace={ctx.footerSpace}
        value={ctx.profile.climbDays}
        onChange={(climbDays) =>
          ctx.update({
            climbDays,
            // The report still speaks in "days a week" (4 = four or more).
            daysPerWeek: climbDays.length ? (Math.min(climbDays.length, 4) as 1 | 2 | 3 | 4) : null,
          })
        }
      />
    ),
    go: (ctx) => goIf(ctx, ctx.profile.climbDays.length > 0),
    tag: (p) => {
      const d = p.climbDays.length;
      // Short, so it fits beside a hold on the smallest phones.
      return d ? `${d}× a week` : null;
    },
    blank: { climbDays: [], daysPerWeek: null },
  },
  {
    key: 'grade',
    title: 'What’s your hardest recent send?',
    fill: true,
    body: (ctx) => {
      const value = ctx.profile.grade ?? START;
      return (
        <GradeCards
          label="Hardest grade"
          value={value}
          footerSpace={ctx.footerSpace}
          onChange={(grade) => setHardest(ctx, grade)}
          onTouch={() => setHardest(ctx, value)}
        />
      );
    },
    go: (ctx) =>
      ctx.profile.grade ? { label: `${ctx.profile.grade} is my hardest`, onPress: ctx.next } : null,
    tag: (p) => (p.grade ? `Sends ${p.grade}` : null),
    blank: { grade: null },
  },
  {
    key: 'flash',
    title: 'What grade do you usually flash?',
    note: 'That’s getting to the top on your first try.',
    fill: true,
    body: (ctx) => {
      const hardest = ctx.profile.grade ?? START;
      const value = ctx.profile.flashGrade ?? lower('V1', hardest);
      return (
        <GradeCards
          label="Grade you usually flash"
          value={value}
          to={hardest}
          footerSpace={ctx.footerSpace}
          onChange={(flashGrade) => ctx.update({ flashGrade })}
          onTouch={() => ctx.update({ flashGrade: value })}
        />
      );
    },
    go: (ctx) =>
      ctx.profile.flashGrade
        ? { label: `I usually flash ${ctx.profile.flashGrade}`, onPress: ctx.next }
        : null,
    unsure: (ctx) => ({ label: 'I’m not sure yet', onPress: ctx.next }),
    tag: (p) => (p.flashGrade ? `Flashes ${p.flashGrade}` : null),
    blank: { flashGrade: null },
  },
  {
    key: 'strengths',
    title: 'What are you good at?',
    note: `Pick up to ${MAX_PICKS}.`,
    body: (ctx) => (
      <PictureTiles label="Strengths" max={MAX_PICKS} {...multi(ctx, 'strengths', styleOptions)} />
    ),
    go: (ctx) => goIf(ctx, ctx.profile.strengths.length > 0),
    unsure: unsureOf('strengths'),
    tag: (p) => listTag(p.strengths),
    blank: { strengths: [] },
  },
  {
    key: 'weaknesses',
    title: 'What do you want to work on?',
    note: `Pick up to ${MAX_PICKS}.`,
    body: (ctx) => {
      const options = styleOptions.filter((s) => !ctx.profile.strengths.includes(s));
      return (
        <PinBoard
          label="To improve"
          art={styleArt}
          max={MAX_PICKS}
          {...multi(ctx, 'weaknesses', options)}
        />
      );
    },
    go: (ctx) => goIf(ctx, ctx.profile.weaknesses.length > 0),
    unsure: unsureOf('weaknesses'),
    tag: () => null, // looks like the strengths tag, and a longer one doesn't fit
    blank: { weaknesses: [] },
  },
  {
    key: 'limiter',
    title: 'What usually stops you?',
    note: 'Pick any that fit.',
    // Pick any, then Continue: most climbers have more than one thing in the way.
    body: (ctx) => (
      <IconTiles
        label="What usually stops you"
        options={LIMITERS}
        picked={ctx.profile.limiters}
        onToggle={(value, on) => {
          const now = ctx.profile.limiters.filter((l) => l !== 'unsure');
          ctx.update({ limiters: on ? [...now, value] : now.filter((l) => l !== value) });
        }}
      />
    ),
    go: (ctx) =>
      goIf(
        ctx,
        ctx.profile.limiters.some((l) => l !== 'unsure'),
      ),
    unsure: (ctx) => ({
      label: 'I’m not sure yet',
      onPress: () => {
        ctx.update({ limiters: ['unsure'] });
        ctx.next();
      },
    }),
    tag: (p) => {
      const tags = p.limiters.flatMap((l) => LIMITERS.find((x) => x.value === l)?.tag ?? []);
      return listTag(tags);
    },
    blank: { limiters: [] },
  },
  ...scenarioSteps,
  {
    key: 'goals',
    title: 'What are you climbing for?',
    body: (ctx) => <PinBoard label="Goals" art={goalArt} {...multi(ctx, 'goals', goalOptions)} />,
    go: (ctx) => goIf(ctx, ctx.profile.goals.length > 0),
    tag: (p) => listTag(p.goals),
    blank: { goals: [] },
  },
  {
    key: 'target',
    title: 'What grade do you want to send next?',
    fill: true,
    body: (ctx) => {
      const hardest = ctx.profile.grade ?? START;
      const value = ctx.profile.targetGrade ?? above(hardest);
      return (
        <GradeCards
          label="Goal grade"
          value={value}
          from={hardest} // staying at your grade is a fine goal, and all that's left at V11+
          footerSpace={ctx.footerSpace}
          onChange={(targetGrade) => ctx.update({ targetGrade })}
          onTouch={() => ctx.update({ targetGrade: value })}
        />
      );
    },
    go: (ctx) => {
      const { grade, targetGrade } = ctx.profile;
      if (!targetGrade) return null;
      return {
        label: targetGrade === grade ? `Stay at ${targetGrade}` : `${targetGrade} is my goal`,
        onPress: ctx.next,
      };
    },
    tag: (p) => (p.targetGrade ? `Goal ${p.targetGrade}` : null),
    blank: { targetGrade: null },
  },
  {
    key: 'hand',
    title: 'Which hand is stronger?',
    body: (ctx) => (
      <ChalkHands
        value={ctx.profile.hand}
        onPick={(hand) => {
          ctx.update({ hand });
          ctx.pickThenNext();
        }}
      />
    ),
    go: revisit((p) => p.hand !== null),
    tag: (p) =>
      p.hand === null || p.hand === 'unsure'
        ? null
        : `${p.hand === 'left' ? 'Left' : 'Right'}-handed`,
    blank: { hand: null },
  },
  {
    key: 'gym',
    title: 'Where do you climb most?',
    fill: true,
    body: (ctx) => (
      <GymList
        gyms={gymDirectory}
        value={ctx.profile.gym}
        footerSpace={ctx.footerSpace}
        onPick={(gym) => {
          ctx.update({ gym });
          ctx.pickThenNext();
        }}
      />
    ),
    go: revisit((p) => p.gym !== null),
    // Searching can come up empty, so there's always a way on.
    unsure: (ctx) => ({
      label: 'My gym isn’t listed',
      onPress: () => {
        ctx.update({ gym: null });
        ctx.next();
      },
    }),
    tag: (p) => p.gym,
    blank: { gym: null },
  },
  {
    key: 'safety',
    title: 'Climbing has risk.',
    // Deliberately plain: this is a safety notice and a consent choice, not a game.
    note: 'Suggestions are guidance, not guarantees. Fall well, warm up, and climb within your limits.',
    body: (ctx) =>
      // Rule 9: under-18s never see the training opt-in (also enforced server-side).
      ctx.minor ? null : (
        <View style={styles.optIn}>
          <Text variant="headline">Help improve Cruxshot?</Text>
          <Text variant="subhead" color="textSecondary">
            Let us train our models on your photos and videos. Off unless you turn it on.
          </Text>
          <ListSection>
            <ListRow
              label="Use my uploads for training"
              choice={{ role: 'checkbox', on: ctx.profile.trainingOptIn }}
              onPress={() => ctx.update({ trainingOptIn: !ctx.profile.trainingOptIn })}
            />
          </ListSection>
        </View>
      ),
    go: (ctx) => ({
      label: 'I understand',
      onPress: () => {
        ctx.update({ disclaimerAccepted: true });
        ctx.next();
      },
    }),
    tag: () => null,
    blank: { trainingOptIn: false },
  },
];

const styles = StyleSheet.create({
  optIn: { gap: spacing.xs, paddingTop: spacing.xl },
});
