import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';

import { GlassLayer, Icon, PanelLayer, PressableScale, Text } from '@/components/ui';
import { BareInput } from '@/dev/demo/crew/BareInput';
import { useCrew, useFindClimber } from '@/dev/demo/crew/CrewContext';
import { CrewGate, NotAvailable } from '@/dev/demo/crew/CrewGate';
import { InitialsAvatar } from '@/dev/demo/crew/InitialsAvatar';
import { PostCard } from '@/dev/demo/crew/PostCard';
import { findPost, visibleComments } from '@/dev/demo/crew/state';
import { ME } from '@/dev/demo/crew/types';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { radii, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export default function PostPage() {
  return (
    <CrewGate>
      <Post />
    </CrewGate>
  );
}

// A post's own page (D36): the session, then the conversation, with the comment box pinned to
// the bottom like Instagram and Strava, so replying never means scrolling to find a field.
// The comment button on the card (and arriving with ?comment=1) puts the cursor in it.
function Post() {
  const { id, comment } = useLocalSearchParams<{ id: string; comment?: string }>();
  const { state, dispatch } = useCrew();
  const { profile } = useDemo();
  const { colors } = useTheme();
  const findClimber = useFindClimber();
  const [text, setText] = useState('');
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const post = findPost(state, id);

  useEffect(() => {
    if (comment) setTimeout(() => input.current?.focus(), 350); // after the push animation
  }, [comment]);

  if (!post) return <NotAvailable />;
  const comments = visibleComments(state, post);
  const send = () => {
    if (!text.trim()) return;
    dispatch({ type: 'comment', id: post.id, text });
    setText('');
  };

  return (
    <DemoScreen
      title="Session"
      footer={
        <View style={styles.composer}>
          <GlassLayer tone="clear" />
          <InitialsAvatar name={profile.name || 'You'} />
          <BareInput
            ref={input}
            accessibilityLabel="Add a comment"
            value={text}
            onChangeText={setText}
            maxLength={200}
            placeholder="Add a comment…"
            onSubmitEditing={send}
            returnKeyType="send"
            style={styles.field}
          />
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Post comment"
            disabled={!text.trim()}
            aria-disabled={!text.trim()}
            onPress={send}
            style={[
              styles.send,
              { backgroundColor: text.trim() ? colors.accent : colors.surfaceAlt },
            ]}
          >
            <Icon
              name="arrow-up"
              size="md"
              color={text.trim() ? colors.onAccent : colors.textSecondary}
            />
          </PressableScale>
        </View>
      }
    >
      <PostCard
        post={post}
        full
        onGone={() => router.dismissTo('/_dev/demo/crew')}
        onComment={() => input.current?.focus()}
      />

      <View style={styles.thread}>
        <PanelLayer />
        <Text variant="headline" role="heading" aria-level={2}>
          {comments.length
            ? `${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}`
            : 'Comments'}
        </Text>
        {comments.length ? (
          comments.map((c) => {
            const who = findClimber(c.authorId);
            if (!who) return null;
            return (
              <View key={c.id} style={styles.comment}>
                <PressableScale
                  accessibilityRole="link"
                  accessibilityLabel={`${who.name}'s profile`}
                  onPress={() =>
                    c.authorId === ME
                      ? router.push('/_dev/demo/profile')
                      : router.push(`/_dev/demo/crew/climber/${c.authorId}`)
                  }
                  pressScale={0.96}
                  style={styles.avatar}
                >
                  <InitialsAvatar name={who.name} />
                </PressableScale>
                <View style={styles.bubble}>
                  <Text variant="subhead" style={styles.bold}>
                    {c.authorId === ME ? 'You' : who.name}
                  </Text>
                  <Text variant="body">{c.text}</Text>
                </View>
              </View>
            );
          })
        ) : (
          <Text variant="subhead" color="textSecondary">
            No comments yet. Say something encouraging.
          </Text>
        )}
      </View>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  thread: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.card,
    borderCurve: 'continuous',
  },
  comment: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  avatar: { borderRadius: radii.full },
  bubble: { flex: 1, gap: spacing.hair, paddingTop: spacing.hair },
  bold: { fontWeight: '700' },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.xs,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  field: { flex: 1 },
  send: {
    width: touch.min,
    height: touch.min,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
