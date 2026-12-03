import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Text, TextField } from '@/components/ui';
import { useCrew, useFindClimber } from '@/dev/demo/crew/CrewContext';
import { CrewGate, NotAvailable } from '@/dev/demo/crew/CrewGate';
import { PostCard } from '@/dev/demo/crew/PostCard';
import { findPost, visibleComments } from '@/dev/demo/crew/state';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { Group } from '@/dev/demo/Group';
import { spacing } from '@/theme/tokens';

export default function PostPage() {
  return (
    <CrewGate>
      <Post />
    </CrewGate>
  );
}

function Post() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useCrew();
  const findClimber = useFindClimber();
  const [text, setText] = useState('');
  const post = findPost(state, id);
  if (!post) return <NotAvailable />;
  const comments = visibleComments(state, post);

  return (
    <DemoScreen title="Climb">
      <PostCard post={post} full onGone={() => router.dismissTo('/_dev/demo/crew')} />

      <Group title="Comments" note={comments.length ? undefined : 'No comments yet.'}>
        {comments.map((c) => (
          <Card key={c.id} style={styles.comment}>
            <Text variant="headline">{findClimber(c.authorId)?.name}</Text>
            <Text>{c.text}</Text>
          </Card>
        ))}
        <TextField
          label="Add a comment"
          value={text}
          onChangeText={setText}
          maxLength={200}
          placeholder="Say something encouraging"
        />
        <View style={styles.send}>
          <Button
            label="Comment"
            variant="secondary"
            disabled={!text.trim()}
            onPress={() => {
              dispatch({ type: 'comment', id: post.id, text });
              setText('');
            }}
          />
        </View>
      </Group>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  comment: { gap: spacing.xxs },
  send: { alignItems: 'flex-start' },
});
