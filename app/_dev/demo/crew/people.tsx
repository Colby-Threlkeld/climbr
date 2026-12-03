import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, PressableScale, SegmentedControl, Text, TextField } from '@/components/ui';
import { EmptyPanel } from '@/dev/demo/AiStates';
import { ConfirmSheet } from '@/dev/demo/crew/ConfirmSheet';
import { useCrew } from '@/dev/demo/crew/CrewContext';
import { CrewGate } from '@/dev/demo/crew/CrewGate';
import { FollowButton } from '@/dev/demo/crew/FollowButton';
import { InitialsAvatar } from '@/dev/demo/crew/InitialsAvatar';
import { findClimber } from '@/dev/demo/crew/state';
import type { Climber } from '@/dev/demo/crew/types';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { radii, spacing, touch } from '@/theme/tokens';

type Section = 'find' | 'requests' | 'followers';

export default function PeoplePage() {
  return (
    <CrewGate>
      <People />
    </CrewGate>
  );
}

function People() {
  const { show } = useLocalSearchParams<{ show?: string }>();
  const { state, dispatch } = useCrew();
  const [section, setSection] = useState<Section>(show === 'requests' ? 'requests' : 'find');
  const [query, setQuery] = useState('');
  const [removing, setRemoving] = useState<Climber | null>(null);

  const pick = (ids: string[]) =>
    ids.map((id) => findClimber(state, id)).filter((c) => c !== undefined);
  const search = query.trim().toLowerCase();
  const people = {
    find: pick(state.climbers.map((c) => c.id)).filter((c) =>
      c.name.toLowerCase().includes(search),
    ),
    requests: pick(state.requests),
    followers: pick(state.followers),
  }[section];
  const empty = {
    find: { title: 'No climbers found', message: 'Try a different name.' },
    requests: { title: 'No requests', message: 'New follow requests show up here.' },
    followers: { title: 'No followers yet', message: 'Climbers you approve show up here.' },
  }[section];

  return (
    <DemoScreen title="Climbers">
      <SegmentedControl
        accessibilityLabel="Climbers to show"
        options={[
          { value: 'find', label: 'Find' },
          { value: 'requests', label: 'Requests' },
          { value: 'followers', label: 'Followers' },
        ]}
        value={section}
        onChange={setSection}
      />
      {section === 'find' ? (
        <TextField
          label="Search by name"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          placeholder="Try Priya"
        />
      ) : null}
      {section === 'requests' ? (
        <Text variant="subhead" color="textSecondary">
          Climbers you approve can see the posts you share with followers, including the gym. You
          won&apos;t follow them back automatically.
        </Text>
      ) : null}

      {people.length ? (
        people.map((c) => (
          <PersonCard key={c.id} climber={c}>
            {section === 'find' ? <FollowButton climber={c} /> : null}
            {section === 'requests' ? (
              <>
                <Button
                  label="Approve"
                  accessibilityLabel={`Approve ${c.name}`}
                  variant="secondary"
                  onPress={() => dispatch({ type: 'approve', id: c.id })}
                />
                <Button
                  label="Decline"
                  accessibilityLabel={`Decline ${c.name}`}
                  variant="ghost"
                  onPress={() => dispatch({ type: 'decline', id: c.id })}
                />
              </>
            ) : null}
            {section === 'followers' ? (
              <Button
                label="Remove"
                accessibilityLabel={`Remove ${c.name} as a follower`}
                variant="secondary"
                onPress={() => setRemoving(c)}
              />
            ) : null}
          </PersonCard>
        ))
      ) : (
        <EmptyPanel icon="people-outline" {...empty} />
      )}

      <ConfirmSheet
        visible={removing !== null}
        onClose={() => setRemoving(null)}
        title={`Remove ${removing?.name ?? 'follower'}?`}
        message="They won't see your posts unless they ask again and you approve. You'll still follow them if you do now."
        action="Remove"
        onConfirm={() => {
          if (removing) dispatch({ type: 'removeFollower', id: removing.id });
        }}
      />
    </DemoScreen>
  );
}

// The buttons sit beside the name, or below it when a long name or large text needs the room.
function PersonCard({ climber, children }: { climber: Climber; children: ReactNode }) {
  return (
    <Card style={styles.card}>
      <PressableScale
        accessibilityRole="link"
        accessibilityLabel={`${climber.name}'s profile`}
        onPress={() => router.push(`/_dev/demo/crew/climber/${climber.id}`)}
        pressScale={1}
        style={styles.person}
      >
        <InitialsAvatar name={climber.name} />
        <Text variant="headline" style={styles.name}>
          {climber.name}
        </Text>
      </PressableScale>
      <View style={styles.actions}>{children}</View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  person: {
    flexGrow: 1,
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radii.control,
  },
  name: { flexShrink: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
