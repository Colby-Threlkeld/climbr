import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  GradeBadge,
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
import { Group } from '@/dev/demo/Group';
import { borderWidth, radii, size, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const experienceLabel = { new: 'Under 1 year', '1-3y': '1–3 years', '3y+': '3+ years' } as const;

// Profile tab (screen 16): body, climbing, progress, settings, feedback, privacy, delete.
export default function Profile() {
  const { profile, update } = useDemo();
  const toast = useToast();
  const [estimateOpen, setEstimateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [retention, setRetention] = useState<'30d' | 'keep' | 'now'>('30d');
  const u = profile.units;
  const wingspan = profile.wingspanCm ?? profile.heightCm;

  return (
    <DemoScreen title="Profile" back={false} tabBarInset>
      <Card style={styles.card}>
        <View style={styles.cardHead}>
          <Text variant="title2" role="heading" aria-level={2}>
            Body
          </Text>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Edit body measurements"
            onPress={() => router.push('/_dev/demo/onboarding/body')}
            style={styles.inlineAction}
          >
            <Text variant="headline">Edit</Text>
          </PressableScale>
        </View>
        <View style={styles.stats}>
          <Stat label="Height" value={formatLength(profile.heightCm, u)} />
          <Stat
            label="Wingspan"
            value={profile.wingspanCm ? formatLength(wingspan, u) : 'Not set'}
          />
          <Stat label="Ape index" value={formatApeIndex(profile.heightCm, wingspan, u)} />
        </View>
        <Button
          label="Estimate wingspan from a photo"
          variant="secondary"
          onPress={() => setEstimateOpen(true)}
        />
      </Card>

      <Card style={styles.card}>
        <Text variant="title2" role="heading" aria-level={2}>
          Climbing
        </Text>
        <Line label="Experience" value={experienceLabel[profile.experience]} />
        <Line label="Hardest recent send" value={<GradeBadge grade={profile.grade} />} />
        <Line label="Home gym" value={profile.gym ?? 'Not set'} />
      </Card>

      <Group title="Progress" note="Technique pillars over your last 4 reviews.">
        <Card style={styles.card}>
          {pillars.map((p) => (
            <PillarTrend key={p.key} label={p.label} scores={pillarHistory[p.key]} />
          ))}
        </Card>
      </Group>

      <Group title="Settings">
        <SegmentedControl
          accessibilityLabel="Units"
          options={[
            { value: 'metric', label: 'Metric' },
            { value: 'imperial', label: 'Imperial' },
          ]}
          value={u}
          onChange={(units) => update({ units })}
        />
        <Text variant="subhead" color="textSecondary">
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
        <View>
          <Row
            label="Send feedback"
            onPress={() => toast({ message: 'Feedback form (demo).' })}
            first
          />
          <Row
            label="Privacy & data"
            onPress={() => toast({ message: 'Privacy & data (demo).' })}
          />
          <Row label="Delete account" onPress={() => setDeleteOpen(true)} />
        </View>
      </Group>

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
            router.push('/_dev/demo/onboarding/body');
          }}
        />
      </Sheet>

      {/* Destructive actions confirm first (and never use orange: it's not a primary action). */}
      <Sheet visible={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete your account?">
        <Text variant="body" color="textSecondary">
          This deletes your profile, scans, videos and feedback. It can&apos;t be undone.
        </Text>
        <Button
          label="Delete account"
          variant="secondary"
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="footnote" color="textSecondary">
        {label}
      </Text>
      <Text variant="numeric">{value}</Text>
    </View>
  );
}

function Line({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <View style={styles.line}>
      <Text variant="body" color="textSecondary">
        {label}
      </Text>
      {typeof value === 'string' ? <Text variant="body">{value}</Text> : value}
    </View>
  );
}

// One pillar: four session bars (oldest → newest) and the latest score with its change.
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
        <Text variant="subhead">{label}</Text>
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
                // Only the latest session is ink; earlier ones step back.
                backgroundColor: i === scores.length - 1 ? colors.textPrimary : colors.controlEdge,
              },
            ]}
          />
        ))}
      </View>
      <Text variant="numeric" style={styles.score}>
        {latest}
      </Text>
    </View>
  );
}

function Row({
  label,
  onPress,
  first = false,
}: {
  label: string;
  onPress: () => void;
  first?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.row,
        !first && { borderTopWidth: borderWidth.hairline, borderColor: colors.hairline },
      ]}
    >
      <Text variant="body">{label}</Text>
      <Text variant="body" color="textSecondary" aria-hidden>
        ›
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inlineAction: {
    minHeight: touch.min,
    paddingHorizontal: spacing.xs,
    justifyContent: 'center',
    borderRadius: radii.control,
  },
  stats: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { gap: spacing.xxs },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: touch.min - spacing.xs,
  },
  trend: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  trendText: { flex: 1, gap: spacing.xxs },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xxs,
    height: size.thumbnail / 2,
  },
  bar: { width: spacing.xs, borderRadius: radii.full },
  score: { minWidth: spacing.xxl, textAlign: 'right' },
  row: {
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
