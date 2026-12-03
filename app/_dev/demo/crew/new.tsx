import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  Chip,
  GRADES,
  Icon,
  PressableScale,
  SegmentedControl,
  Text,
  TextField,
  useToast,
  type Grade,
} from '@/components/ui';
import { useCrew } from '@/dev/demo/crew/CrewContext';
import { CrewGate } from '@/dev/demo/crew/CrewGate';
import { results, resultLabel, sessionTitle } from '@/dev/demo/crew/data';
import { GradeStrip, SessionStats } from '@/dev/demo/crew/GradeStrip';
import { addClimb, canShare, MAX_CLIMBS, removeClimb } from '@/dev/demo/crew/state';
import type { Draft, Result } from '@/dev/demo/crew/types';
import { gyms, history, PHOTO_CREDIT } from '@/dev/demo/data';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { sampleToday } from '@/dev/demo/format';
import { ChipRow, Group } from '@/dev/demo/Group';
import { WallPhoto } from '@/dev/demo/Overlays';
import { haptics } from '@/lib/haptics';
import { borderWidth, brand, gradeCard, radii, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export default function NewPostPage() {
  return (
    <CrewGate>
      <NewPost />
    </CrewGate>
  );
}

const face = (g: Grade) => gradeCard.faces[GRADES.indexOf(g)];
const gradient = (g: Grade) => {
  const [top, bottom = top] = face(g);
  return `linear-gradient(165deg, ${top}, ${bottom})`;
};

// Log a session (decision D25), after Strava's "Save activity": the preview at the top is the
// card your crew will see, and it fills in as you go. Logging a climb is one tap: choose how it
// went (Flash, Sent, Project) once, then tap a grade for each climb, like keeping a tally.
// Everything optional (highlight video, caption) is folded away.
function NewPost() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { profile } = useDemo();
  const { dispatch } = useCrew();
  const { colors } = useTheme();
  const toast = useToast();
  const nextId = useRef(0);
  const newId = () => `draft-${nextId.current++}`;
  const [result, setResultMode] = useState<Result>('sent');
  const [more, setMore] = useState(from === 'review');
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

  const share = () => {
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
      footer={<Button label="Share" disabled={!canShare(draft)} onPress={share} />}
    >
      {/* The card as your crew will see it. */}
      <Card style={styles.preview}>
        <Text variant="caption" color="textSecondary" style={styles.eyebrow}>
          PREVIEW
        </Text>
        <Text variant="title3" numberOfLines={2}>
          {draft.title.trim() || 'Untitled session'}
        </Text>
        {draft.climbs.length ? (
          <>
            <SessionStats climbs={draft.climbs} />
            <GradeStrip climbs={draft.climbs} />
          </>
        ) : (
          <View style={[styles.empty, { borderColor: colors.controlEdge }]}>
            <Icon name="add-circle-outline" size="md" color={colors.textSecondary} />
            <Text variant="subhead" color="textSecondary" style={styles.center}>
              Tap a grade below for each climb.
            </Text>
          </View>
        )}
      </Card>

      <Group title="Add climbs" note="Pick how it went, then tap the grade. Tap again for another.">
        <SegmentedControl
          accessibilityLabel="How it went"
          options={results.map((r) => ({ value: r.value, label: r.label }))}
          value={result}
          onChange={setResultMode}
        />
        <View role="group" aria-label="Grades" style={styles.grid}>
          {GRADES.map((g) => (
            <PressableScale
              key={g}
              accessibilityRole="button"
              accessibilityLabel={`Add a ${g} ${resultLabel(result).toLowerCase()}`}
              disabled={full}
              aria-disabled={full}
              onPress={() => {
                haptics.selection();
                setDraft((d) => addClimb(d, g, result, newId()));
              }}
              style={[styles.grade, { backgroundImage: gradient(g) }]}
            >
              <Text variant="headline" style={styles.onGrade}>
                {g}
              </Text>
            </PressableScale>
          ))}
        </View>
        {draft.climbs.length ? (
          <View style={styles.logged}>
            <Text variant="footnote" color="textSecondary">
              Logged · tap one to remove it
            </Text>
            <View style={styles.chips}>
              {draft.climbs.map((c) => (
                <PressableScale
                  key={c.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${c.grade} ${resultLabel(c.result).toLowerCase()}`}
                  onPress={() => {
                    haptics.selection();
                    setDraft((d) => removeClimb(d, c.id));
                  }}
                  style={[
                    styles.logChip,
                    c.result === 'project'
                      ? [styles.projectChip, { borderColor: face(c.grade)[0] }]
                      : { backgroundImage: gradient(c.grade) },
                  ]}
                >
                  {c.result === 'flash' ? (
                    <Icon name="flash" size="sm" color={gradeCard.onCard} />
                  ) : null}
                  <Text
                    variant="footnote"
                    style={[styles.bold, c.result === 'project' ? null : styles.onGrade]}
                  >
                    {c.grade}
                  </Text>
                  <Icon
                    name="close"
                    size="sm"
                    color={c.result === 'project' ? colors.textSecondary : gradeCard.onCard}
                  />
                </PressableScale>
              ))}
            </View>
          </View>
        ) : null}
      </Group>

      <TextField
        label="Title"
        value={draft.title}
        onChangeText={(title) => update({ title })}
        maxLength={60}
        placeholder="Evening session"
      />

      <Group title="Gym" note="Anyone who can see this post can see the gym. We never use GPS.">
        <ChipRow label="Gym" single>
          {gyms.map((gym) => (
            <Chip
              key={gym}
              label={gym}
              single
              selected={draft.gym === gym}
              onToggle={() => update({ gym })}
            />
          ))}
        </ChipRow>
      </Group>

      {/* Optional extras stay folded away, so logging is quick by default. */}
      {more ? (
        <>
          <Group title="Highlight video" note="One short clip. Film only yourself.">
            {draft.clip ? (
              <>
                <WallPhoto label="Sample highlight attached. It doesn't play in the demo." />
                <Text variant="caption" color="textSecondary">
                  {PHOTO_CREDIT}
                </Text>
              </>
            ) : null}
            <Button
              label={draft.clip ? 'Remove video' : 'Choose a video'}
              icon={draft.clip ? 'trash-outline' : 'videocam-outline'}
              variant="secondary"
              onPress={() => update({ clip: !draft.clip })}
            />
          </Group>
          <TextField
            label="Caption"
            value={draft.caption}
            onChangeText={(caption) => update({ caption })}
            maxLength={280}
            placeholder="What clicked today?"
          />
        </>
      ) : (
        <Button
          label="Add a video or caption"
          icon="add"
          variant="ghost"
          onPress={() => setMore(true)}
        />
      )}

      <Group title="Who can see it">
        <SegmentedControl
          accessibilityLabel="Who can see it"
          options={[
            { value: 'followers', label: 'My crew' },
            { value: 'me', label: 'Only me' },
          ]}
          value={draft.audience}
          onChange={(audience) => update({ audience })}
        />
      </Group>

      {canShare(draft) ? null : (
        <Text variant="footnote" color="textSecondary" style={styles.hint}>
          To share, add at least one climb, a title and a gym.
        </Text>
      )}
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  preview: { gap: spacing.sm },
  eyebrow: { letterSpacing: 1, fontWeight: '700' },
  empty: {
    minHeight: 96,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    borderWidth: borderWidth.thick,
    borderStyle: 'dashed',
    borderRadius: radii.tile,
    padding: spacing.md,
  },
  center: { textAlign: 'center' },
  // Four across: big, chunky targets for chalky fingers (C5's 48 pt and more).
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  grade: {
    flexBasis: '22%',
    flexGrow: 1,
    minHeight: touch.min + spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.control,
    borderCurve: 'continuous',
  },
  onGrade: { color: brand.white },
  bold: { fontWeight: '700' },
  logged: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  logChip: {
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.full,
  },
  projectChip: { borderWidth: 2, borderStyle: 'dashed' },
  hint: { paddingBottom: spacing.sm },
});
