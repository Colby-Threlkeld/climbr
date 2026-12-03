import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Icon, Material, PressableScale, Text } from '@/components/ui';
import { radii, size, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { PHOTO_CREDIT } from '../data';
import { formatDay } from '../format';
import { GymLogo } from '../GymLogo';
import { WallPhoto } from '../Overlays';

import { ChalkButton } from './ChalkButton';
import { useCrew, useFindClimber } from './CrewContext';
import { sampleCrops } from './data';
import { GradeStrip, SessionStats } from './GradeStrip';
import { InitialsAvatar } from './InitialsAvatar';
import { PostMenu } from './PostMenu';
import { visibleComments } from './state';
import type { CrewPost } from './types';

// One session (decision D25). Read top to bottom like a Strava activity: who and where, what
// it was, the numbers, the shape of the session, then the optional highlight and caption.
// Everything else (the climb list, comments) lives on the post's own page, so the feed stays
// calm. The card isn't a button because it holds several; its title opens the post.
export function PostCard({
  post,
  full = false,
  onGone,
}: {
  post: CrewPost;
  full?: boolean;
  onGone?: () => void;
}) {
  const { state, dispatch } = useCrew();
  const { colors } = useTheme();
  const author = useFindClimber()(post.authorId);
  if (!author) return null;

  const open = () => router.push(`/_dev/demo/crew/post/${post.id}`);
  const comments = visibleComments(state, post).length;
  const chalks = post.chalks + (post.chalkedByMe ? 1 : 0);

  return (
    <Card style={styles.card}>
      {/* Who, where and when in one block. The day, never the time; a gym from the list,
          never GPS. */}
      <View style={styles.row}>
        <PressableScale
          accessibilityRole="link"
          accessibilityLabel={`${author.name}'s profile`}
          onPress={() => router.push(`/_dev/demo/crew/climber/${author.id}`)}
          pressScale={1}
          style={styles.author}
        >
          <InitialsAvatar name={author.name} />
          <View style={styles.who}>
            <Text variant="headline" numberOfLines={1}>
              {author.name}
            </Text>
            <View style={styles.meta}>
              <GymLogo gym={post.gym} size={size.glyph.sm} />
              <Text
                variant="footnote"
                color="textSecondary"
                style={styles.shrink}
                numberOfLines={1}
              >
                {post.gym} · {formatDay(post.date)}
              </Text>
              {post.audience === 'me' ? (
                <View accessible aria-label="Only me">
                  <Icon name="lock-closed" size="sm" color={colors.textSecondary} />
                </View>
              ) : null}
            </View>
          </View>
        </PressableScale>
        <PostMenu post={post} authorName={author.name} onGone={onGone} />
      </View>

      {full ? (
        <Text variant="title2" role="heading" aria-level={2}>
          {post.title}
        </Text>
      ) : (
        <PressableScale
          accessibilityRole="link"
          accessibilityLabel={`Open ${post.title} by ${author.name}`}
          onPress={open}
          pressScale={1}
          style={styles.title}
        >
          <Text variant="title3">{post.title}</Text>
        </PressableScale>
      )}

      <SessionStats climbs={post.climbs} />
      <GradeStrip climbs={post.climbs} />

      {post.video ? (
        <View style={styles.media}>
          {/* Nothing tappable inside: WallPhoto is one image to screen readers. */}
          <WallPhoto
            label={`Sample highlight video from ${post.title}. It doesn't play in the demo.`}
            crop={sampleCrops[post.id]}
            // Wide and short in the feed: the numbers lead, the clip is a bonus.
            style={full ? undefined : styles.clip}
            badge={
              <Material variant="regular" style={styles.badge}>
                <Icon name="play" size="sm" />
                <Text variant="footnote">Highlight</Text>
              </Material>
            }
          />
          {full ? (
            <Text variant="caption" color="textSecondary">
              {PHOTO_CREDIT}
            </Text>
          ) : null}
        </View>
      ) : null}

      {post.caption ? <Text>{post.caption}</Text> : null}

      <View style={[styles.actions, { borderTopColor: colors.hairline }]}>
        <ChalkButton
          count={chalks}
          label={`Chalk up ${post.title} by ${author.name}, ${chalks} so far`}
          on={post.chalkedByMe}
          onToggle={() => dispatch({ type: 'toggleChalk', id: post.id })}
        />
        {full ? null : (
          <Button
            label={String(comments)}
            icon="chatbubble-outline"
            accessibilityLabel={`Comments on ${post.title} by ${author.name}: ${comments}`}
            variant="ghost"
            onPress={open}
          />
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  author: {
    flex: 1,
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radii.control,
  },
  shrink: { flexShrink: 1 },
  who: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  media: { gap: spacing.xxs },
  clip: { aspectRatio: 2 },
  badge: {
    position: 'absolute',
    left: spacing.sm,
    bottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  title: {
    minHeight: touch.min,
    justifyContent: 'center',
    borderRadius: radii.tile,
    marginBottom: -spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
