import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card, Text } from '@/components/ui';
import { EmptyPanel } from '@/dev/demo/AiStates';
import { useCrew, useFindClimber } from '@/dev/demo/crew/CrewContext';
import { CrewGate, NotAvailable } from '@/dev/demo/crew/CrewGate';
import { FollowButton } from '@/dev/demo/crew/FollowButton';
import { InitialsAvatar } from '@/dev/demo/crew/InitialsAvatar';
import { PostCard } from '@/dev/demo/crew/PostCard';
import { canViewClimbs, postsBy, statsFor } from '@/dev/demo/crew/state';
import { ME } from '@/dev/demo/crew/types';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { GymLogo } from '@/dev/demo/GymLogo';
import { HardestTile } from '@/dev/demo/HomeTiles';
import { size, spacing } from '@/theme/tokens';

export default function ClimberPage() {
  return (
    <CrewGate>
      <Profile />
    </CrewGate>
  );
}

// Until they approve you, a climber is only a name: no gym, stats or posts.
function Profile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useCrew();
  const climber = useFindClimber()(id);
  if (!climber) return <NotAvailable />;

  const mine = id === ME;
  const allowed = canViewClimbs(state, id);
  const posts = allowed ? postsBy(state, id) : [];
  const stats = statsFor(posts);

  return (
    <DemoScreen title={mine ? 'Your climbs' : climber.name}>
      <View style={styles.row}>
        <InitialsAvatar name={climber.name} large />
        <View style={styles.about}>
          {mine ? <Text variant="title3">{climber.name}</Text> : null}
          {allowed ? (
            <View style={styles.gym}>
              <GymLogo gym={climber.gym} size={size.glyph.lg} />
              <Text color="textSecondary" style={styles.shrink}>
                {climber.gym}
              </Text>
            </View>
          ) : null}
          {mine ? null : <FollowButton climber={climber} />}
        </View>
      </View>

      {allowed ? (
        <>
          {/* The same tiles as Home and Profile (D29): the grade's holo rank card, not the old
              hold drawing. */}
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
              <Text variant="hero" dense color="tint" style={styles.figure}>
                {stats.climbs}
              </Text>
              <Text variant="footnote" color="textSecondary">
                {posts.length} {posts.length === 1 ? 'session' : 'sessions'}
              </Text>
            </Card>
          </View>
          {posts.length ? (
            posts.map((post) => <PostCard key={post.id} post={post} />)
          ) : (
            <EmptyPanel
              icon="images-outline"
              title="No climbs yet"
              message="Climbs show up here once they're posted."
            />
          )}
        </>
      ) : (
        <EmptyPanel
          icon="lock-closed"
          title="Follow to see their climbs"
          message={
            state.following[id] === 'requested'
              ? "Request sent. You'll see their climbs if they approve it."
              : 'They approve each follower.'
          }
        />
      )}
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  tiles: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.sm },
  sends: { flex: 1, gap: spacing.xxs, justifyContent: 'space-between' },
  figure: { fontVariant: ['tabular-nums'] },
  gym: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  shrink: { flexShrink: 1 },
  about: { flex: 1, alignItems: 'flex-start', gap: spacing.xs },
});
