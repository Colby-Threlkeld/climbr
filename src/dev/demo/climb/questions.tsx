import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Chip,
  GlassLayer,
  GRADES,
  ListRow,
  ListSection,
  PressableScale,
  SegmentedControl,
  Slider,
  Text,
  TextField,
} from '@/components/ui';
import type { DemoProfile } from '@/dev/demo/DemoContext';
import { goalOptions, gyms, injuryOptions, styleOptions } from '@/dev/demo/data';
import { formatApeIndex, formatLength } from '@/dev/demo/format';
import { chipGridCell, ChipRow } from '@/dev/demo/Group';
import { liquid, radii, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type StepCtx = {
  profile: DemoProfile;
  update: (patch: Partial<DemoProfile>) => void;
  minor: boolean;
  next: () => void; // commit this answer and make the move
  pickThenNext: () => void; // single choice: show the pick for a beat, then move
  editing: boolean; // opened from Profile to change one answer
};

export type ClimbStep = {
  key: string;
  title: string;
  why?: string;
  body: (ctx: StepCtx) => ReactNode;
  footer?: (ctx: StepCtx) => ReactNode; // none = answering is the action
  tag: (profile: DemoProfile) => string | null; // what gets pinned beside the hold
  // The unanswered state. Onboarding starts each question from this, so nothing is
  // pre-selected before the climber has answered it.
  blank?: Partial<DemoProfile>;
};

const EXPERIENCE = [
  { value: 'new', label: 'Under a year', note: 'Still learning the moves' },
  { value: '1-3y', label: '1–3 years', note: 'Regular, getting stronger' },
  { value: '3y+', label: '3+ years', note: 'Been at it a while' },
] as const;

const HANDS = [
  { value: 'right', label: 'Right' },
  { value: 'left', label: 'Left' },
  { value: 'unsure', label: 'Not sure' },
] as const;

type ListKey = 'strengths' | 'weaknesses' | 'goals' | 'injuries';

function toggle(ctx: StepCtx, key: ListKey, item: string, on: boolean) {
  const list = ctx.profile[key];
  ctx.update({ [key]: on ? [...list, item] : list.filter((x) => x !== item) });
}

function listTag(list: string[]): string | null {
  if (!list.length) return null;
  return list.length === 1 ? list[0] : `${list[0]} +${list.length - 1}`;
}

// Multi-select steps never block: the button reads "Skip" until something is picked.
function skipOrContinue(ctx: StepCtx, list: string[]) {
  return <Button label={list.length ? 'Continue' : 'Skip'} onPress={ctx.next} />;
}

// One question per hold. Order: what changes the beta most first (reach), then level, then
// style, then the optional and legal bits, so a climber who bails early still gets good beta.
export const climbSteps: ClimbStep[] = [
  {
    key: 'height',
    title: 'How tall are you?',
    why: 'Beta depends on reach. This sizes your climber and the moves we suggest.',
    body: (ctx) => (
      <>
        <BigNumber>{formatLength(ctx.profile.heightCm, ctx.profile.units)}</BigNumber>
        <Slider
          value={ctx.profile.heightCm}
          min={130}
          max={210}
          onChange={(heightCm) => ctx.update({ heightCm })}
          accessibilityLabel="Height"
          formatValue={(cm) => formatLength(cm, ctx.profile.units)}
        />
        <SegmentedControl
          accessibilityLabel="Units"
          options={[
            { value: 'metric', label: 'cm' },
            { value: 'imperial', label: 'ft / in' },
          ]}
          value={ctx.profile.units}
          onChange={(units) => ctx.update({ units })}
        />
      </>
    ),
    footer: (ctx) => <Button label="Continue" onPress={ctx.next} />,
    tag: (p) => formatLength(p.heightCm, p.units),
  },
  {
    key: 'wingspan',
    title: 'Arms out wide. Fingertip to fingertip?',
    why: 'Your wingspan, not your height, decides which holds you can reach.',
    body: (ctx) => {
      const span = ctx.profile.wingspanCm ?? ctx.profile.heightCm;
      const { units, heightCm } = ctx.profile;
      return (
        <>
          <BigNumber>{formatLength(span, units)}</BigNumber>
          <Text variant="subhead" color="textSecondary">
            Ape index {formatApeIndex(heightCm, span, units)}
          </Text>
          <Slider
            value={span}
            min={120}
            max={230}
            onChange={(wingspanCm) => ctx.update({ wingspanCm })}
            accessibilityLabel="Wingspan"
            formatValue={(cm) => formatLength(cm, units)}
          />
          {/* An escape hatch, not a second primary: quiet, in the body, beside the slider. */}
          <Button
            label="Not sure? Use my height"
            variant="ghost"
            compact
            onPress={() => {
              ctx.update({ wingspanCm: null });
              ctx.next();
            }}
          />
        </>
      );
    },
    footer: (ctx) => <Button label={ctx.editing ? 'Save' : 'Continue'} onPress={ctx.next} />,
    tag: (p) => (p.wingspanCm ? `${formatLength(p.wingspanCm, p.units)} span` : 'Span = height'),
  },
  {
    key: 'experience',
    title: 'How long have you been bouldering?',
    body: (ctx) => (
      <Options
        label="Experience"
        options={EXPERIENCE}
        value={ctx.profile.experience}
        onPick={(experience) => {
          ctx.update({ experience });
          ctx.pickThenNext();
        }}
      />
    ),
    tag: (p) => EXPERIENCE.find((e) => e.value === p.experience)?.label ?? null,
    blank: { experience: null },
  },
  {
    key: 'grade',
    title: "Hardest problem you've sent lately?",
    why: 'So the advice fits your level. Not sure? Pick the closest.',
    body: (ctx) => (
      <ChipRow label="Hardest grade" single>
        {GRADES.map((g) => (
          <Chip
            key={g}
            label={g}
            selected={ctx.profile.grade === g}
            onToggle={() => {
              ctx.update({ grade: g });
              ctx.pickThenNext();
            }}
            single
            style={chipGridCell}
          />
        ))}
      </ChipRow>
    ),
    tag: (p) => (p.grade ? `Sends ${p.grade}` : null),
    blank: { grade: null },
  },
  {
    key: 'gym',
    title: 'Where do you climb most?',
    why: 'Sets the wall height for your scans. You can change it any time.',
    body: (ctx) => (
      <Options
        label="Home gym"
        options={gyms.map((g) => ({ value: g, label: g }))}
        value={ctx.profile.gym}
        onPick={(gym) => {
          ctx.update({ gym });
          ctx.pickThenNext();
        }}
      />
    ),
    tag: (p) => p.gym,
    blank: { gym: null },
  },
  {
    key: 'strengths',
    title: 'What are you good at?',
    why: 'Pick any. We lean on these when there are several ways up.',
    body: (ctx) => (
      <MultiChips ctx={ctx} listKey="strengths" options={styleOptions} label="Strengths" />
    ),
    footer: (ctx) => skipOrContinue(ctx, ctx.profile.strengths),
    tag: (p) => listTag(p.strengths),
    blank: { strengths: [] },
  },
  {
    key: 'weaknesses',
    title: 'And what do you want to get better at?',
    why: 'Coaching spends extra time here, e.g. more slab tips if slab is on the list.',
    body: (ctx) => (
      <MultiChips ctx={ctx} listKey="weaknesses" options={styleOptions} label="To improve" />
    ),
    footer: (ctx) => skipOrContinue(ctx, ctx.profile.weaknesses),
    tag: (p) => (p.weaknesses.length ? `Working on ${listTag(p.weaknesses)}` : null),
    blank: { weaknesses: [] },
  },
  {
    key: 'goals',
    title: 'What are you climbing for?',
    body: (ctx) => <MultiChips ctx={ctx} listKey="goals" options={goalOptions} label="Goals" />,
    footer: (ctx) => skipOrContinue(ctx, ctx.profile.goals),
    tag: (p) => listTag(p.goals),
    blank: { goals: [] },
  },
  {
    key: 'hand',
    title: 'Which is your stronger hand?',
    why: 'When a move could go either way, we start it on that side.',
    body: (ctx) => (
      <Options
        label="Dominant hand"
        options={HANDS}
        value={ctx.profile.hand}
        onPick={(hand) => {
          ctx.update({ hand });
          ctx.pickThenNext();
        }}
      />
    ),
    tag: (p) =>
      p.hand === null || p.hand === 'unsure'
        ? null
        : `${p.hand === 'left' ? 'Left' : 'Right'}-handed`,
    blank: { hand: null },
  },
  {
    key: 'injuries',
    title: 'Anything we should work around?',
    why: 'We never suggest moves that load an injury, like deep drop-knees on a sore knee.',
    body: (ctx) => (
      <>
        <MultiChips ctx={ctx} listKey="injuries" options={injuryOptions} label="Injuries" />
        <TextField
          label="Anything else? (optional)"
          value={ctx.profile.injuryNote}
          onChangeText={(injuryNote) => ctx.update({ injuryNote })}
          placeholder="e.g. healing A2 pulley, left ring finger…"
          autoComplete="off"
          multiline
        />
      </>
    ),
    footer: (ctx) => (
      <Button
        label={
          ctx.profile.injuries.length || ctx.profile.injuryNote ? 'Continue' : 'Nothing, all good'
        }
        onPress={ctx.next}
      />
    ),
    tag: (p) => (p.injuries.length ? `Careful: ${listTag(p.injuries)}` : 'No injuries'),
    blank: { injuries: [], injuryNote: '' },
  },
  {
    key: 'safety',
    title: 'Climbing has risk.',
    why: 'Suggestions are guidance, not guarantees. Fall well, warm up, and climb within your limits.',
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
    footer: (ctx) => (
      <Button
        label="I understand. Top out"
        onPress={() => {
          ctx.update({ disclaimerAccepted: true });
          ctx.next();
        }}
      />
    ),
    tag: () => null, // the finish hold carries the TOP tag
    blank: { trainingOptIn: false },
  },
];

function BigNumber({ children }: { children: ReactNode }) {
  return (
    <Text variant="display" style={styles.bigNumber} aria-live="polite">
      {children}
    </Text>
  );
}

type Option<T extends string> = { value: T; label: string; note?: string };

// Big tappable answers for single-choice questions. Tapping is the answer: no Continue button.
function Options<T extends string>({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly Option<T>[];
  value: string | null;
  onPick: (value: T) => void;
}) {
  const { scheme } = useTheme();
  return (
    <View role="radiogroup" aria-label={label} style={styles.options}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <PressableScale
            key={o.value}
            accessibilityRole="radio"
            aria-checked={on}
            accessibilityLabel={o.note ? `${o.label}, ${o.note}` : o.label}
            onPress={() => onPick(o.value)}
            glass
            style={[styles.option, { boxShadow: liquid.lift[scheme] }]}
          >
            {/* Answers are controls, so they're glass; the pick gets a blue wash and edge. */}
            <GlassLayer tone={on ? 'selected' : 'clear'} radius={radii.card} />
            <View style={styles.optionText}>
              <Text variant="headline">{o.label}</Text>
              {o.note ? (
                // textPrimary: secondary text isn't allowed on clear glass (D1).
                <Text variant="subhead">{o.note}</Text>
              ) : null}
            </View>
          </PressableScale>
        );
      })}
    </View>
  );
}

function MultiChips({
  ctx,
  listKey,
  options,
  label,
}: {
  ctx: StepCtx;
  listKey: ListKey;
  options: readonly string[];
  label: string;
}) {
  return (
    <ChipRow label={label}>
      {options.map((o) => (
        <Chip
          key={o}
          label={o}
          selected={ctx.profile[listKey].includes(o)}
          onToggle={(on) => toggle(ctx, listKey, o, on)}
        />
      ))}
    </ChipRow>
  );
}

const styles = StyleSheet.create({
  bigNumber: { fontVariant: type.numeric.fontVariant },
  options: { gap: spacing.xs },
  option: {
    minHeight: touch.min + spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
    borderRadius: radii.card,
  },
  optionText: { gap: spacing.xxs },
  optIn: { gap: spacing.xs },
});
