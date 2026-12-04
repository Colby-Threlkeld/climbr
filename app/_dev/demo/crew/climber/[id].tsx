import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card, Icon, PressableScale, Text } from '@/components/ui';
import { EmptyPanel } from '@/dev/demo/AiStates';
import { Figure } from '@/dev/demo/climb/Figure';
import { useCrew, useFindClimber } from '@/dev/demo/crew/CrewContext';
import { CrewGate, NotAvailable } from '@/dev/demo/crew/CrewGate';
import { FollowButton } from '@/dev/demo/crew/FollowButton';
import { PostCard } from '@/dev/demo/crew/PostCard';
import { canViewClimbs, postsBy, statsFor } from '@/dev/demo/crew/state';
import { ME } from '@/dev/demo/crew/types';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { GymLogo } from '@/dev/demo/GymLogo';
import { HardestTile } from '@/dev/demo/HomeTiles';
import { borderWidth, radii, shadow, size, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export default function ClimberPage() {
  return (
    <CrewGate>
      <Profile />
    </CrewGate>
  );
}

// A climber's page (D36), built like the top of an Instagram or Strava profile and like your
// own Profile tab: their climber drawing, name and line, then the counts and one Follow button.
// Below that, their sessions. A private climber shows the same header (it's what they chose to
// make public), then a lock in place of the sessions, as Instagram does.
function Profile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useCrew();
  const { profile } = useDemo();
  const { colors, scheme } = useTheme();
  const climber = useFindClimber()(id);
  if (!climber) return <NotAvailable />;

  const mine = id === ME;
  const allowed = canViewClimbs(state, id);
  const posts = allowed ? postsBy(state, id) : [];
  const stats = statsFor(posts);
  const requested = state.following[id] === 'requested';
  const counts = mine
    ? {
        sessions: postsBy(state, ME).length,
        followers: state.followers.length,
        following: Object.values(state.following).filter((s) => s === 'following').length,
      }
    : {
        sessions: allowed ? posts.length : null,
        followers: climber.followers ?? 0,
        following: climber.following ?? 0,
      };

  return (
    <DemoScreen title={mine ? 'Your sessions' : ''}>
      <View style={styles.hero}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: colors.surface, boxShadow: shadow.card[scheme] },
          ]}
        >
          <Figure height={84} kind={mine ? profile.figure : climber.figure} />
        </View>
        <Text variant="title1" dense role="heading" aria-level={1} style={styles.center}>
          {climber.name}
        </Text>
        {allowed ? (
          <View style={styles.gym}>
            <GymLogo gym={climber.gym} size={size.glyph.sm} />
            <Text variant="subhead" color="textSecondary">
              {climber.gym}
            </Text>
          </View>
        ) : null}
        {climber.bio && !mine ? (
          <Text variant="body" style={styles.center}>
            {climber.bio}
          </Text>
        ) : null}
      </View>

      {/* The counts, Instagram's row of three. */}
      <Card style={styles.counts}>
        <Count value={counts.sessions} label="Sessions" />
        <View style={[styles.rule, { backgroundColor: colors.hairline }]} />
        <Count
          value={counts.followers}
          label="Followers"
          onPress={mine ? () => router.push('/_dev/demo/crew/people?show=followers') : undefined}
        />
        <View style={[styles.rule, { backgroundColor: colors.hairline }]} />
        <Count value={counts.following} label="Following" />
      </Card>

      {mine ? null : <FollowButton climber={climber} wide />}

      {allowed ? (
        <>
          <View style={styles.tiles}>
            {stats.hardest ? <HardestTile grade={stats.hardest} /> : null}
            <Card
              accessible
              aria-label={`${stats.climbs} ${stats.climbs === 1 ? 'send' : 'sends'} shared`}
              style={styles.sends}
            >
              <Text variant="subhead" color="textSecondary">
                Sends shared
              </Text>
              <Text variant="hero" dense style={styles.figure}>
                {stats.climbs}
              </Text>
              <Text variant="footnote" color="textSecondary">
                across {posts.length} {posts.length === 1 ? 'session' : 'sessions'}
              </Text>
            </Card>
          </View>
          <Text variant="title3" role="heading" aria-level={2} style={styles.pad}>
            Sessions
          </Text>
          {posts.length ? (
            posts.map((post) => <PostCard key={post.id} post={post} />)
          ) : (
            <EmptyPanel
              icon="images-outline"
              title="No sessions yet"
              message="Sessions show up here once they're shared."
            />
          )}
        </>
      ) : (
        <View
          style={[styles.private, { borderTopColor: colors.hairline }]}
          accessible
          aria-label={`This climber is private. ${requested ? 'Request sent.' : 'Follow to see their sessions.'}`}
        >
          <View style={[styles.lock, { borderColor: colors.textPrimary }]}>
            <Icon name="lock-closed-outline" size="lg" />
          </View>
          <Text variant="headline">This climber is private</Text>
          <Text variant="subhead" color="textSecondary" style={styles.center}>
            {requested
              ? 'Request sent. You’ll see their sessions and gym once they confirm it.'
              : 'Follow them to see their sessions and gym.'}
          </Text>
        </View>
      )}
    </DemoScreen>
  );
}

function Count({
  value,
  label,
  onPress,
}: {
  value: number | null;
  label: string;
  onPress?: () => void;
}) {
  const body = (
    <>
      <Text variant="title2" dense style={styles.figure}>
        {value ?? '–'}
      </Text>
      <Text variant="footnote" color="textSecondary">
        {label}
      </Text>
    </>
  );
  const spoken = `${value ?? 'Hidden'} ${label}`;
  return onPress ? (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={spoken}
      onPress={onPress}
      style={styles.count}
    >
      {body}
    </PressableScale>
  ) : (
    <View style={styles.count} accessible aria-label={spoken}>
      {body}
    </View>
  );
}

const AVATAR = 108; // the climber in someone's profile circle
const LOCK = 72; // the circle around a private climber's lock

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.xs },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: spacing.xs,
    overflow: 'hidden',
    marginBottom: spacing.xxs,
  },
  center: { textAlign: 'center' },
  gym: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  counts: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  count: { flex: 1, alignItems: 'center', gap: spacing.hair },
  rule: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  tiles: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.sm },
  sends: { flex: 1, gap: spacing.xxs, justifyContent: 'space-between' },
  figure: { fontVariant: ['tabular-nums'] },
  pad: { paddingHorizontal: spacing.xxs, marginBottom: -spacing.xs },
  private: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  lock: {
    width: LOCK,
    height: LOCK,
    borderRadius: radii.full,
    borderWidth: borderWidth.thick,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
});
