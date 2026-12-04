import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  GRADES,
  Icon,
  ListRow,
  ListSection,
  PressableScale,
  SegmentedControl,
  Sheet,
  Text,
  useToast,
  type Grade,
} from '@/components/ui';
import { BareInput } from '@/dev/demo/crew/BareInput';
import { useCrew } from '@/dev/demo/crew/CrewContext';
import { CrewGate } from '@/dev/demo/crew/CrewGate';
import { results, resultLabel, sessionTitle } from '@/dev/demo/crew/data';
import { GradeStrip, SessionStats } from '@/dev/demo/crew/GradeStrip';
import { InitialsAvatar } from '@/dev/demo/crew/InitialsAvatar';
import { addClimb, canShare, MAX_CLIMBS, removeClimb } from '@/dev/demo/crew/state';
import type { Audience, Draft, Result } from '@/dev/demo/crew/types';
import { history } from '@/dev/demo/data';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { sampleToday } from '@/dev/demo/format';
import { GymLogo } from '@/dev/demo/GymLogo';
import { GymPicker } from '@/dev/demo/GymPicker';
import { WallPhoto } from '@/dev/demo/Overlays';
import { haptics } from '@/lib/haptics';
import { gradeCard, radii, size, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export default function NewPostPage() {
  return (
    <CrewGate>
      <NewPost />
    </CrewGate>
  );
}

const audiences: {
  value: Audience;
  label: string;
  note: string;
  icon: 'people' | 'lock-closed';
}[] = [
  { value: 'followers', label: 'My crew', note: 'People you approved', icon: 'people' },
  { value: 'me', label: 'Only me', note: 'A private log', icon: 'lock-closed' },
];

// Log a session (D25, redesigned in D36). Built like the composers people already know:
// Instagram's caption-next-to-media at the top (your title and a note, with a clip slot), then
// the one job of this screen, a tally board of grades (pick how it went, tap a grade per climb,
// like clicking a counter), with the session drawing itself underneath. Gym and audience are
// settings rows at the bottom, the way Strava lists them under "Save activity".
function NewPost() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { profile } = useDemo();
  const { dispatch } = useCrew();
  const { colors } = useTheme();
  const toast = useToast();
  const nextId = useRef(0);
  const newId = () => `draft-${nextId.current++}`;
  const [result, setResultMode] = useState<Result>('sent');
  const [gymOpen, setGymOpen] = useState(false);
  const [audienceOpen, setAudienceOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => {
    const blank: Draft = {
      title: sessionTitle(new Date()),
      gym: profile.gym,
      climbs: [],
      clip: false,
      caption: '',
      audience: 'followers',
    };
    if (from !== 'review') return blank;
    // From a review: the clip, gym and grade only. Never scores, coaching or pose data.
    const { title, gym, grade } = history[0];
    return {
      ...blank,
      title,
      gym,
      clip: true,
      climbs: grade ? [{ id: 'review', grade, result: 'sent' }] : [],
    };
  });
  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const full = draft.climbs.length >= MAX_CLIMBS;
  const count = (g: Grade) => draft.climbs.filter((c) => c.grade === g).length;
  const audience = audiences.find((a) => a.value === draft.audience)!;

  const add = (g: Grade) => {
    haptics.selection();
    setDraft((d) => addClimb(d, g, result, newId()));
  };
  // Long-press a grade, or Undo, to take one off: the last one you added of it.
  const takeOff = (g?: Grade) => {
    const last = [...draft.climbs].reverse().find((c) => !g || c.grade === g);
    if (!last) return;
    haptics.selection();
    setDraft((d) => removeClimb(d, last.id));
  };

  const share = () => {
    // One of the few strong buzzes (D35): you finished something.
    haptics.success();
    dispatch({ type: 'share', draft, date: sampleToday() });
    router.dismissTo('/_dev/demo/crew');
    toast({
      message: draft.audience === 'me' ? 'Saved. Only you can see it.' : 'Shared with your crew',
      tone: 'success',
    });
  };

  return (
    <DemoScreen
      title="Log a session"
      footer={
        <Button
          label={draft.audience === 'me' ? 'Save' : 'Share'}
          disabled={!canShare(draft)}
          onPress={share}
        />
      }
    >
      {/* Composer: who, the title, a note, and the clip slot, like a caption beside its media. */}
      <Card style={styles.composer}>
        <View style={styles.composeRow}>
          <InitialsAvatar name={profile.name || 'You'} />
          <View style={styles.composeText}>
            <BareInput
              large
              accessibilityLabel="Title"
              value={draft.title}
              onChangeText={(title) => update({ title })}
              maxLength={60}
              placeholder="Name your session"
            />
            <BareInput
              accessibilityLabel="Caption"
              value={draft.caption}
              onChangeText={(caption) => update({ caption })}
              maxLength={280}
              multiline
              placeholder="How did it go?"
            />
          </View>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={draft.clip ? 'Remove the highlight clip' : 'Add a highlight clip'}
            onPress={() => {
              haptics.selection();
              update({ clip: !draft.clip });
            }}
            style={[styles.clip, { backgroundColor: colors.surfaceAlt }]}
          >
            {draft.clip ? (
              <>
                <WallPhoto label="Sample highlight attached" style={styles.clipFill} />
                <View style={[styles.clipBadge, { backgroundColor: colors.surface }]}>
                  <Icon name="close" size="sm" />
                </View>
              </>
            ) : (
              <>
                <Icon name="videocam-outline" size="md" tint />
                <Text variant="caption" dense color="textSecondary">
                  Clip
                </Text>
              </>
            )}
          </PressableScale>
        </View>
      </Card>

      {/* The tally board. */}
      <View style={styles.sectionHead}>
        <Text variant="title3" role="heading" aria-level={2} style={styles.flex}>
          Climbs
        </Text>
        {/* Always there (hidden until there's something to undo), so the grades below never
            jump down under your finger after the first tap. */}
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Undo the last climb"
          disabled={!draft.climbs.length}
          aria-hidden={!draft.climbs.length}
          onPress={() => takeOff()}
          style={[styles.undo, draft.climbs.length ? null : styles.hidden]}
        >
          <Icon name="arrow-undo" size="sm" tint />
          <Text variant="body" color="tint">
            Undo
          </Text>
        </PressableScale>
      </View>
      <Card style={styles.board}>
        <SegmentedControl
          accessibilityLabel="How it went"
          options={results.map((r) => ({ value: r.value, label: r.label }))}
          value={result}
          onChange={setResultMode}
        />
        <View role="group" aria-label="Grades" style={styles.grid}>
          {GRADES.map((g, i) => {
            const n = count(g);
            return (
              <PressableScale
                key={g}
                accessibilityRole="button"
                accessibilityLabel={`Add a ${g} ${resultLabel(result).toLowerCase()}${n ? `, ${n} logged` : ''}`}
                accessibilityHint="Long-press to take one off"
                disabled={full}
                aria-disabled={full}
                onPress={() => add(g)}
                onLongPress={() => takeOff(g)}
                style={[
                  styles.grade,
                  n ? { backgroundColor: colors.accent } : { backgroundColor: colors.surfaceAlt },
                ]}
              >
                {/* A small swatch of the grade's own color (D21): enough to recognise it. */}
                <View
                  aria-hidden
                  style={[styles.swatch, { backgroundColor: gradeCard.faces[i][0] }]}
                />
                <Text variant="headline" color={n ? 'onAccent' : 'textPrimary'}>
                  {g}
                </Text>
                {n ? (
                  <View style={[styles.count, { backgroundColor: colors.surface }]}>
                    <Text variant="caption" dense style={styles.countText}>
                      {n}
                    </Text>
                  </View>
                ) : null}
              </PressableScale>
            );
          })}
        </View>
        {draft.climbs.length ? (
          <View style={[styles.preview, { borderTopColor: colors.hairline }]}>
            <SessionStats climbs={draft.climbs} />
            <GradeStrip climbs={draft.climbs} />
          </View>
        ) : (
          <Text variant="footnote" color="textSecondary" style={styles.center}>
            Tap a grade for every climb. Long-press one to take it off.
          </Text>
        )}
      </Card>

      <ListSection header="Details">
        <ListRow
          leading={draft.gym ? <GymLogo gym={draft.gym} size={size.rowIcon} /> : undefined}
          icon="location"
          label="Gym"
          value={draft.gym ?? 'Choose'}
          onPress={() => setGymOpen(true)}
        />
        <ListRow
          icon={audience.icon}
          iconColor={draft.audience === 'me' ? 'gray' : 'blue'}
          label="Who can see it"
          value={audience.label}
          onPress={() => setAudienceOpen(true)}
        />
      </ListSection>
      <Text variant="footnote" color="textSecondary" style={styles.note}>
        Anyone who can see the post sees the gym. We never use GPS.
      </Text>

      <GymPicker
        visible={gymOpen}
        onClose={() => setGymOpen(false)}
        title="Where did you climb?"
        value={draft.gym}
        onPick={(gym) => update({ gym })}
      />
      <Sheet visible={audienceOpen} onClose={() => setAudienceOpen(false)} title="Who can see it">
        <View role="radiogroup" aria-label="Who can see it">
          <ListSection>
            {audiences.map((a) => (
              <ListRow
                key={a.value}
                icon={a.icon}
                iconColor={a.value === 'me' ? 'gray' : 'blue'}
                label={a.label}
                detail={a.note}
                choice={{ role: 'radio', on: draft.audience === a.value }}
                onPress={() => {
                  update({ audience: a.value });
                  setAudienceOpen(false);
                }}
              />
            ))}
          </ListSection>
        </View>
      </Sheet>
    </DemoScreen>
  );
}

const GRADE_H = touch.min + spacing.xs;
const CLIP_W = 72; // the clip slot: a phone video, portrait
const CLIP_H = 88;
const SWATCH = 8; // a grade's colour dot

const styles = StyleSheet.create({
  composer: { padding: spacing.md },
  composeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  composeText: { flex: 1, gap: 0 },
  clip: {
    width: CLIP_W,
    height: CLIP_H,
    borderRadius: radii.tile,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.hair,
    overflow: 'hidden',
  },
  clipFill: { position: 'absolute', inset: 0, borderRadius: 0 },
  clipBadge: {
    position: 'absolute',
    top: spacing.xxs,
    right: spacing.xxs,
    width: size.countBadge.md,
    height: size.countBadge.md,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xxs,
    marginBottom: -spacing.xs,
  },
  flex: { flex: 1 },
  undo: {
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.control,
  },
  hidden: { opacity: 0 },
  board: { gap: spacing.md },
  // Four across: big targets for chalky fingers.
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  grade: {
    flexBasis: '22%',
    flexGrow: 1,
    height: GRADE_H,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    borderRadius: radii.control,
    borderCurve: 'continuous',
  },
  swatch: { width: SWATCH, height: SWATCH, borderRadius: radii.full },
  count: {
    position: 'absolute',
    top: -6,
    right: -4,
    minWidth: size.countBadge.md,
    height: size.countBadge.md,
    paddingHorizontal: size.countBadge.pad,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 3px rgba(20,20,20,0.2)',
  },
  countText: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  preview: { gap: spacing.md, paddingTop: spacing.md, borderTopWidth: StyleSheet.hairlineWidth },
  center: { textAlign: 'center' },
  note: { paddingHorizontal: spacing.md, marginTop: -spacing.xs },
});
