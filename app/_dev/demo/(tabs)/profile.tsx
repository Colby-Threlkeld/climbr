import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  GradeBadge,
  Icon,
  ListRow,
  ListSection,
  PressableScale,
  SegmentedControl,
  Sheet,
  Text,
  useToast,
} from '@/components/ui';
import { useDemo } from '@/dev/demo/DemoContext';
import { pillarHistory, pillars } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { formatApeIndex, formatLength } from '@/dev/demo/format';
import { radii, size, spacing, touch, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const experienceLabel = { new: 'Under 1 year', '1-3y': '1–3 years', '3y+': '3+ years' } as const;

// Profile tab (screen 16), laid out like Apple's Settings and Health profile: an identity
// header, a card of big rounded body stats, then inset grouped lists. Destructive last, alone.
export default function Profile() {
  const { profile, update } = useDemo();
  const toast = useToast();
  const { colors } = useTheme();
  const [estimateOpen, setEstimateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [retention, setRetention] = useState<'30d' | 'keep' | 'now'>('30d');
  const u = profile.units;
  const wingspan = profile.wingspanCm ?? profile.heightCm;
  const summary = [profile.grade && `Sends ${profile.grade}`, profile.gym]
    .filter(Boolean)
    .join(' · ');

  return (
    <DemoScreen title="Profile" back={false} tabBarInset>
      <View style={styles.identity}>
        <View style={[styles.avatar, { backgroundColor: colors.surfaceAlt }]}>
          <Icon name="person" size="lg" color={colors.textSecondary} />
        </View>
        <View style={styles.identityText}>
          <Text variant="title3">Your climber profile</Text>
          <Text variant="subhead" color="textSecondary">
            {summary || 'Finish onboarding to personalize your beta'}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <Text variant="headline" role="heading" aria-level={2}>
            Body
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
        <Card style={styles.stats}>
          <Stat label="Height" value={formatLength(profile.heightCm, u)} />
          <View style={[styles.divider, { backgroundColor: colors.hairline }]} />
          <Stat label="Wingspan" value={profile.wingspanCm ? formatLength(wingspan, u) : '—'} />
          <View style={[styles.divider, { backgroundColor: colors.hairline }]} />
          <Stat label="Ape index" value={formatApeIndex(profile.heightCm, wingspan, u)} />
        </Card>
        <ListSection>
          <ListRow
            icon="camera"
            iconColor="blue"
            label="Estimate wingspan from a photo"
            onPress={() => setEstimateOpen(true)}
          />
        </ListSection>
      </View>

      <ListSection header="Climbing">
        <ListRow
          icon="time"
          iconColor="indigo"
          label="Experience"
          value={profile.experience ? experienceLabel[profile.experience] : 'Not set'}
        />
        <ListRow
          icon="trophy"
          iconColor="green"
          label="Hardest recent send"
          value={<GradeBadge grade={profile.grade} />}
        />
        <ListRow
          icon="location"
          iconColor="teal"
          label="Home gym"
          value={profile.gym ?? 'Not set'}
          onPress={() => toast({ message: 'Gym picker (demo).' })}
        />
      </ListSection>

      <ListSection header="Progress" footer="Technique pillars over your last 4 reviews.">
        {pillars.map((p) => (
          <PillarTrend key={p.key} label={p.label} scores={pillarHistory[p.key]} />
        ))}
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

// Fitness-style stat: small label, big rounded number, its unit small beside it ("175 cm").
function Stat({ label, value }: { label: string; value: string }) {
  const match = /^(.*\d)\s+([a-z]+)$/i.exec(value);
  return (
    <View style={styles.stat} accessible aria-label={`${label}: ${value}`}>
      <Text variant="footnote" color="textSecondary">
        {label}
      </Text>
      <Text variant="stat" numberOfLines={1}>
        {match ? match[1] : value}
        {match ? (
          <Text variant="subhead" color="textSecondary">
            {` ${match[2]}`}
          </Text>
        ) : null}
      </Text>
    </View>
  );
}

// One pillar row: label and change, four session bars (oldest → newest), latest score.
function PillarTrend({ label, scores }: { label: string; scores: number[] }) {
  const { colors } = useTheme();
  const latest = scores[scores.length - 1];
  const change = latest - scores[0];
  return (
    <View
      style={styles.trend}
      accessible
      aria-label={`${label}: ${latest} out of 100, ${change >= 0 ? 'up' : 'down'} ${Math.abs(change)} over 4 reviews`}
    >
      <View style={styles.trendText}>
        <Text variant="body">{label}</Text>
        <Text variant="footnote" color="textSecondary">
          {change >= 0 ? '+' : '−'}
          {Math.abs(change)} since first review
        </Text>
      </View>
      <View style={styles.bars} aria-hidden>
        {scores.map((s, i) => (
          <View
            key={i}
            style={[
              styles.bar,
              {
                // 30–100 baseline: scores cluster there, and a 0–100 scale hid the change.
                height: (size.thumbnail / 2) * Math.max(0.15, (s - 30) / 70),
                // Only the latest session is tinted; earlier ones step back.
                backgroundColor: i === scores.length - 1 ? colors.tint : colors.surfaceAlt,
              },
            ]}
          />
        ))}
      </View>
      <Text variant="headline" style={styles.score}>
        {latest}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: size.avatar,
    height: size.avatar,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityText: { flex: 1, gap: spacing.xxs },
  section: { gap: spacing.xs },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingLeft: spacing.md,
  },
  indent: { paddingHorizontal: spacing.md },
  inlineAction: {
    minHeight: touch.min,
    paddingHorizontal: spacing.sm,
    justifyContent: 'center',
    borderRadius: radii.control,
  },
  stats: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stat: { flex: 1, gap: spacing.xxs },
  divider: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  trend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  trendText: { flex: 1, gap: spacing.xxs },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xxs,
    height: size.thumbnail / 2,
  },
  bar: { width: spacing.xs, borderRadius: radii.full },
  score: { minWidth: spacing.xl, textAlign: 'right', fontVariant: type.numeric.fontVariant },
});
