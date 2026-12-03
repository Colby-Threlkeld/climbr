import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui';
import { EmptyPanel, ErrorPanel, StatePicker, useAiState } from '@/dev/demo/AiStates';
import { CrewButton } from '@/dev/demo/crew/CrewButton';
import { useCrew } from '@/dev/demo/crew/CrewContext';
import { CrewGate } from '@/dev/demo/crew/CrewGate';
import { PostCard } from '@/dev/demo/crew/PostCard';
import { feedFor } from '@/dev/demo/crew/state';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { spacing } from '@/theme/tokens';

// Crew tab (decisions S1, D25; demo only): sessions from you and the climbers who approved you.
// Just the feed: your crew and follow requests sit behind the people button in the header.
export default function CrewTab() {
  return (
    <CrewGate tab>
      <Feed />
    </CrewGate>
  );
}

function Feed() {
  const { state } = useCrew();
  const [preview, setPreview] = useAiState('ready');
  const posts = preview === 'empty' ? [] : feedFor(state);
  const findClimbers = () => router.push('/_dev/demo/crew/people');

  return (
    <DemoScreen
      title="Crew"
      back={false}
      tabBarInset
      titleAction={
        <Button
          label="Log"
          icon="add"
          compact
          accessibilityLabel="Log a session"
          onPress={() => router.push('/_dev/demo/crew/new')}
        />
      }
      headerRight={
        <View style={styles.header}>
          <CrewButton />
          <StatePicker value={preview} onChange={setPreview} states={['ready', 'empty', 'error']} />
        </View>
      }
    >
      {preview === 'error' ? (
        <ErrorPanel
          message="We couldn't load your crew's sessions. Check your connection and try again."
          onRetry={() => setPreview('ready')}
        />
      ) : posts.length ? (
        posts.map((post) => <PostCard key={post.id} post={post} />)
      ) : (
        <EmptyPanel
          icon="people-outline"
          title="No sessions yet"
          message="Log your next session, or follow friends to see theirs once they approve you."
          action={{ label: 'Find climbers', onPress: findClimbers }}
        />
      )}
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
