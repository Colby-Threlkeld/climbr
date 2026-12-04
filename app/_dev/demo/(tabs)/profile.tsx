import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  ListRow,
  ListSection,
  PressableScale,
  SegmentedControl,
  Sheet,
  Text,
  useToast,
} from '@/components/ui';
import { BodyCard } from '@/dev/demo/BodyCard';
import { climberType } from '@/dev/demo/climb/analysis';
import { StyleMap } from '@/dev/demo/climb/StyleMap';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { Group } from '@/dev/demo/Group';
import { GymLogo } from '@/dev/demo/GymLogo';
import { GymPicker } from '@/dev/demo/GymPicker';
import { HistoryList } from '@/dev/demo/HistoryList';
import { DaysTile, HardestTile } from '@/dev/demo/HomeTiles';
import { TechniqueTrends } from '@/dev/demo/TechniqueTrends';
import { monthLog } from '@/dev/demo/data';
import { sampleToday } from '@/dev/demo/format';
import { weeksOf } from '@/dev/demo/week';
import { StatTile } from '@/dev/demo/StatTile';
import { radii, shadow, size, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { Figure } from '@/dev/demo/climb/Figure';

const experienceLabel = { new: 'Under 1 year', '1-3y': '1–3 years', '3y+': '3+ years' } as const;

// Profile tab (screen 16, decision D21). The climber comes first: their type, their body drawn to
// scale, their styles and their progress. Settings are below that, with deleting last, alone.
export default function Profile() {
  const { profile, update } = useDemo();
  const toast = useToast();
  const [gymOpen, setGymOpen] = useState(false);
  const [estimateOpen, setEstimateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [retention, setRetention] = useState<'30d' | 'keep' | 'now'>('30d');
  const u = profile.units;
  const kind = climberType(profile);
  const { colors, scheme } = useTheme();

  return (
    <DemoScreen title="Profile" back={false} tabBarInset>
      {/* Hero on the sky (D33): the climber, your name, and your archetype as a pill. */}
      <View
        style={styles.hero}
        accessible
        aria-label={`${profile.name}. ${kind.name}${kind.flavor ? `, ${kind.flavor}` : ''}. ${kind.line}`}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: colors.surface, boxShadow: shadow.card[scheme] },
          ]}
        >
          <Figure height={86} />
        </View>
        <Text variant="display" dense style={styles.center}>
          {profile.name}
        </Text>
        <View style={[styles.pill, { backgroundColor: colors.accent }]}>
          <Text variant="headline" color="onAccent">
            {kind.name}
          </Text>
        </View>
        <Text variant="subhead" color="textSecondary" style={styles.center}>
          {kind.flavor ? `${kind.flavor[0].toUpperCase()}${kind.flavor.slice(1)}. ` : ''}
          {kind.line}
        </Text>
      </View>

      <View style={styles.section}>
        <View style={styles.identity}>
          <Text variant="title3" style={styles.identityText}>
            Your body
          </Text>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Edit body measurements"
            onPress={() => router.push('/_dev/demo/onboarding?edit=body')}
            style={styles.inlineAction}
          >
            <Text variant="body" color="tint">
              Edit
            </Text>
          </PressableScale>
        </View>
        <BodyCard heightCm={profile.heightCm} wingspanCm={profile.wingspanCm} units={u} />
      </View>

      <View style={styles.tiles}>
        {profile.grade ? (
          <HardestTile grade={profile.grade} />
        ) : (
          <StatTile value="V?" label="Hardest climb" />
        )}
        <DaysTile days={profile.climbDays} weeks={weeksOf(sampleToday(), monthLog, 4)} />
      </View>

      <Group title="Your styles">
        <Card>
          <StyleMap strengths={profile.strengths} weaknesses={profile.weaknesses} show still />
        </Card>
      </Group>

      <Group title="Technique" note="Your last 4 reviews, out of 100.">
        <TechniqueTrends />
      </Group>

      <HistoryList />

      <ListSection header="Climbing">
        <ListRow
          leading={profile.gym ? <GymLogo gym={profile.gym} size={size.rowIcon} /> : undefined}
          icon="location"
          iconColor="teal"
          label="Home gym"
          value={profile.gym ?? 'Not set'}
          onPress={() => setGymOpen(true)}
        />
        <ListRow
          icon="time"
          iconColor="indigo"
          label="Experience"
          value={profile.experience ? experienceLabel[profile.experience] : 'Not set'}
        />
        <ListRow
          icon="camera"
          iconColor="blue"
          label="Estimate wingspan from a photo"
          onPress={() => setEstimateOpen(true)}
        />
      </ListSection>

      <View style={styles.section}>
        <Text variant="headline" role="heading" aria-level={2} style={styles.indent}>
          Units
        </Text>
        <SegmentedControl
          accessibilityLabel="Units"
          options={[
            { value: 'metric', label: 'Metric' },
            { value: 'imperial', label: 'Imperial' },
          ]}
          value={u}
          onChange={(units) => update({ units })}
        />
      </View>

      <View style={styles.section}>
        <Text variant="headline" role="heading" aria-level={2} style={styles.indent}>
          Keep videos
        </Text>
        <SegmentedControl
          accessibilityLabel="Keep videos"
          options={[
            { value: '30d', label: '30 days' },
            { value: 'keep', label: 'Longer' },
            { value: 'now', label: 'Delete now' },
          ]}
          value={retention}
          onChange={setRetention}
        />
      </View>

      <ListSection>
        <ListRow
          icon="chatbubble-ellipses"
          iconColor="blue"
          label="Send feedback"
          onPress={() => toast({ message: 'Feedback form (demo).' })}
        />
        <ListRow
          icon="lock-closed"
          iconColor="gray"
          label="Privacy & data"
          onPress={() => toast({ message: 'Privacy & data (demo).' })}
        />
      </ListSection>

      <ListSection>
        <ListRow label="Delete account" destructive onPress={() => setDeleteOpen(true)} />
      </ListSection>

      <GymPicker
        visible={gymOpen}
        onClose={() => setGymOpen(false)}
        title="Where do you climb most?"
      />

      <Sheet
        visible={estimateOpen}
        onClose={() => setEstimateOpen(false)}
        title="Estimate your wingspan"
      >
        <Text variant="body" color="textSecondary">
          Take one photo with your arms out. It takes 20 seconds, and the photo is deleted right
          after measuring.
        </Text>
        <Button
          label="Use a photo"
          onPress={() => {
            setEstimateOpen(false);
            toast({ message: 'Photo estimate arrives in step 20.', tone: 'info' });
          }}
        />
        <Button
          label="Type it in"
          variant="secondary"
          onPress={() => {
            setEstimateOpen(false);
            router.push('/_dev/demo/onboarding?edit=body');
          }}
        />
      </Sheet>

      {/* Destructive actions confirm first (and never use blue: it's not a primary action). */}
      <Sheet visible={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete your account?">
        <Text variant="body" color="textSecondary">
          This deletes your profile, scans, videos and feedback. It can&apos;t be undone.
        </Text>
        <Button
          label="Delete account"
          variant="destructive"
          onPress={() => {
            setDeleteOpen(false);
            toast({ message: 'Account deleted (demo, nothing was stored).', tone: 'success' });
          }}
        />
        <Button label="Keep my account" variant="ghost" onPress={() => setDeleteOpen(false)} />
      </Sheet>
    </DemoScreen>
  );
}

const AVATAR = 120; // the climber in the profile circle
const FIGURE_SINK = 10; // lets the climber sit a little low in the circle

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.xs, paddingBottom: spacing.sm },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: FIGURE_SINK,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs + 2,
    borderRadius: radii.full,
  },
  center: { textAlign: 'center' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  identityText: { flex: 1, gap: spacing.xxs },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  section: { gap: spacing.sm },
  indent: { paddingHorizontal: spacing.md },
  inlineAction: {
    minHeight: touch.min,
    paddingHorizontal: spacing.sm,
    justifyContent: 'center',
    borderRadius: radii.control,
  },
});
