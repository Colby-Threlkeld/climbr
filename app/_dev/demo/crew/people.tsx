import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon, PanelLayer, PressableScale, SearchField, Text } from '@/components/ui';
import { EmptyPanel } from '@/dev/demo/AiStates';
import { ConfirmSheet } from '@/dev/demo/crew/ConfirmSheet';
import { useCrew } from '@/dev/demo/crew/CrewContext';
import { CrewGate } from '@/dev/demo/crew/CrewGate';
import { FollowButton } from '@/dev/demo/crew/FollowButton';
import { InitialsAvatar } from '@/dev/demo/crew/InitialsAvatar';
import { SmallButton } from '@/dev/demo/crew/SmallButton';
import { findClimber } from '@/dev/demo/crew/state';
import type { Climber, CrewState } from '@/dev/demo/crew/types';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { haptics } from '@/lib/haptics';
import { borderWidth, radii, size, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type View_ = 'find' | 'requests' | 'followers';
const STACK = 32; // px: each face in a stacked pair

export default function PeoplePage() {
  return (
    <CrewGate>
      <People />
    </CrewGate>
  );
}

// The second line under a name, the way Instagram explains a suggestion: why you might know
// them. Only things already visible to you (D36): who follows them that you follow, or that
// they follow you. Never their gym until they approve you.
function reason(state: CrewState, c: Climber): string {
  if (state.requests.includes(c.id)) return 'Asked to follow you';
  if (state.followers.includes(c.id)) return 'Follows you';
  const mutual = Object.keys(state.following).find(
    (id) => state.following[id] === 'following' && id !== c.id,
  );
  const friend = mutual ? findClimber(state, mutual) : undefined;
  return friend ? `Followed by ${friend.name.split(' ')[0]}` : (c.bio ?? 'New to Crew');
}

// Climbers (D36), rebuilt on the patterns people know from Instagram: a search bar, a follow
// requests row that opens its own list, then people as rows with one button each. Requests use
// Confirm and Delete, the same words and order as Instagram.
function People() {
  const { show } = useLocalSearchParams<{ show?: string }>();
  const view: View_ = show === 'requests' || show === 'followers' ? show : 'find';
  const { state, dispatch } = useCrew();
  const [query, setQuery] = useState('');
  const [removing, setRemoving] = useState<Climber | null>(null);

  const pick = (ids: string[]) =>
    ids.map((id) => findClimber(state, id)).filter((c) => c !== undefined);
  const requests = pick(state.requests);
  const followers = pick(state.followers);
  const search = query.trim().toLowerCase();
  const everyone = pick(state.climbers.map((c) => c.id));
  const found = everyone.filter((c) => c.name.toLowerCase().includes(search));
  const suggested = everyone.filter((c) => (state.following[c.id] ?? 'none') !== 'following');
  const yourCrew = everyone.filter((c) => state.following[c.id] === 'following');

  if (view === 'requests')
    return (
      <DemoScreen title="Follow requests">
        <Text variant="subhead" color="textSecondary" style={styles.note}>
          People you confirm see the sessions you share with your crew, including the gym. You
          won&apos;t follow them back automatically.
        </Text>
        {requests.length ? (
          <Rows>
            {requests.map((c) => (
              <PersonRow key={c.id} climber={c} detail="Wants to follow you">
                <SmallButton
                  label="Confirm"
                  accessibilityLabel={`Confirm ${c.name}`}
                  strong
                  onPress={() => {
                    haptics.success();
                    dispatch({ type: 'approve', id: c.id });
                  }}
                />
                <SmallButton
                  label="Delete"
                  accessibilityLabel={`Delete the request from ${c.name}`}
                  onPress={() => dispatch({ type: 'decline', id: c.id })}
                />
              </PersonRow>
            ))}
          </Rows>
        ) : (
          <EmptyPanel
            icon="people-outline"
            title="You're all caught up"
            message="New follow requests show up here."
          />
        )}
      </DemoScreen>
    );

  if (view === 'followers')
    return (
      <DemoScreen title="Followers">
        {followers.length ? (
          <Rows>
            {followers.map((c) => (
              <PersonRow key={c.id} climber={c} detail={c.bio}>
                <SmallButton
                  label="Remove"
                  accessibilityLabel={`Remove ${c.name} as a follower`}
                  onPress={() => setRemoving(c)}
                />
              </PersonRow>
            ))}
          </Rows>
        ) : (
          <EmptyPanel
            icon="people-outline"
            title="No followers yet"
            message="Climbers you confirm show up here."
          />
        )}
        <ConfirmSheet
          visible={removing !== null}
          onClose={() => setRemoving(null)}
          title={`Remove ${removing?.name ?? 'follower'}?`}
          message="They won't see your sessions unless they ask again and you confirm. We don't tell them."
          action="Remove"
          onConfirm={() => {
            if (removing) dispatch({ type: 'removeFollower', id: removing.id });
          }}
        />
      </DemoScreen>
    );

  return (
    <DemoScreen title="Climbers">
      <SearchField
        label="Search climbers"
        placeholder="Search"
        value={query}
        onChangeText={setQuery}
      />

      {search ? (
        found.length ? (
          <Rows>
            {found.map((c) => (
              <PersonRow key={c.id} climber={c} detail={reason(state, c)}>
                <FollowButton climber={c} compact />
              </PersonRow>
            ))}
          </Rows>
        ) : (
          <EmptyPanel icon="search" title="No climbers found" message="Try a different name." />
        )
      ) : (
        <>
          <Rows>
            <LinkRow
              label="Follow requests"
              detail={
                requests.length
                  ? `${requests[0].name}${requests.length > 1 ? ` + ${requests.length - 1} more` : ''}`
                  : 'None right now'
              }
              people={requests}
              badge={requests.length}
              onPress={() => router.push('/_dev/demo/crew/people?show=requests')}
            />
            <LinkRow
              label="Followers"
              detail={`${followers.length} ${followers.length === 1 ? 'climber' : 'climbers'}`}
              people={followers}
              onPress={() => router.push('/_dev/demo/crew/people?show=followers')}
            />
          </Rows>

          {suggested.length ? (
            <Section title="Suggested for you">
              {suggested.map((c) => (
                <PersonRow key={c.id} climber={c} detail={reason(state, c)}>
                  <FollowButton climber={c} compact />
                </PersonRow>
              ))}
            </Section>
          ) : null}

          {yourCrew.length ? (
            <Section title="Following">
              {yourCrew.map((c) => (
                <PersonRow key={c.id} climber={c} detail={c.gym}>
                  <FollowButton climber={c} compact />
                </PersonRow>
              ))}
            </Section>
          ) : null}
        </>
      )}
    </DemoScreen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="headline" role="heading" aria-level={2} style={styles.note}>
        {title}
      </Text>
      <Rows>{children}</Rows>
    </View>
  );
}

// One solid box holding rows split by hairlines, like an inset list.
function Rows({ children }: { children: ReactNode }) {
  return (
    <View style={styles.rows}>
      <PanelLayer />
      {children}
    </View>
  );
}

// A person: their avatar and name open their profile; the buttons sit at the end of the row.
function PersonRow({
  climber,
  detail,
  children,
}: {
  climber: Climber;
  detail?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.row}>
      <PressableScale
        accessibilityRole="link"
        accessibilityLabel={`${climber.name}'s profile${detail ? `. ${detail}` : ''}`}
        onPress={() => router.push(`/_dev/demo/crew/climber/${climber.id}`)}
        pressScale={0.98}
        style={styles.person}
      >
        <InitialsAvatar name={climber.name} />
        <View style={styles.text}>
          <Text variant="headline" numberOfLines={1}>
            {climber.name}
          </Text>
          {detail ? (
            <Text variant="footnote" color="textSecondary" numberOfLines={1}>
              {detail}
            </Text>
          ) : null}
        </View>
      </PressableScale>
      <View style={styles.actions}>{children}</View>
    </View>
  );
}

// A row that opens a list: stacked faces, a label, a count badge and a chevron.
function LinkRow({
  label,
  detail,
  people,
  badge = 0,
  onPress,
}: {
  label: string;
  detail: string;
  people: Climber[];
  badge?: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={`${label}. ${detail}`}
      onPress={onPress}
      pressScale={0.98}
      style={[styles.row, styles.person]}
    >
      <View style={styles.stack}>
        {people.length ? (
          people.slice(0, 2).map((c, i) => (
            <View
              key={c.id}
              style={[
                styles.stacked,
                { borderColor: colors.surface, backgroundColor: colors.surface, zIndex: 2 - i },
                i ? styles.second : null,
              ]}
            >
              <InitialsAvatar name={c.name} px={people.length > 1 ? STACK : touch.min - 4} />
            </View>
          ))
        ) : (
          <View style={[styles.emptyFace, { backgroundColor: colors.surfaceAlt }]}>
            <Icon name="people-outline" size="md" color={colors.textSecondary} />
          </View>
        )}
      </View>
      <View style={styles.text}>
        <Text variant="headline">{label}</Text>
        <Text variant="footnote" color="textSecondary" numberOfLines={1}>
          {detail}
        </Text>
      </View>
      {badge ? (
        <View style={[styles.badge, { backgroundColor: colors.danger }]}>
          <Text variant="caption" dense color="onAccent" style={styles.bold}>
            {badge}
          </Text>
        </View>
      ) : null}
      <Icon name="chevron-forward" size="sm" color={colors.textSecondary} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  note: { paddingHorizontal: spacing.xxs },
  section: { gap: spacing.sm },
  rows: {
    borderRadius: radii.card,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  person: {
    flex: 1,
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radii.control,
  },
  text: { flex: 1, gap: spacing.hair },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  stack: { width: touch.min, height: touch.min },
  // Two faces overlapping corner to corner, as on Instagram. Each sits on a solid disc, since
  // the avatar's own fill is a see-through wash.
  stacked: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderWidth: borderWidth.thick,
    borderRadius: radii.full,
  },
  second: { left: touch.min - STACK, top: touch.min - STACK },
  emptyFace: {
    width: touch.min,
    height: touch.min,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    minWidth: size.countBadge.md,
    height: size.countBadge.md,
    paddingHorizontal: size.countBadge.pad,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bold: { fontWeight: '800' },
});
