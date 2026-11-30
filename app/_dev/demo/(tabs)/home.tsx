import { router } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  GradeBadge,
  Icon,
  ListRow,
  ListSection,
  PressableScale,
  Text,
  type IconName,
} from '@/components/ui';
import { EmptyPanel, StatePicker, useAiState } from '@/dev/demo/AiStates';
import { history, wallPhoto } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { formatDay } from '@/dev/demo/format';
import { radii, size, spacing, tileColors, type, type TileColor } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Home tab (screen 15), laid out like Apple's Fitness/Health summary: the one thing to do next
// as a featured card, two shortcut tiles, then history as an inset grouped list.
export default function Home() {
  const [state, setState] = useAiState('ready');
  const empty = state === 'empty';
  const latest = history[0];

  return (
    <DemoScreen
      title="Home"
      back={false}
      tabBarInset
      headerRight={<StatePicker value={state} onChange={setState} states={['ready', 'empty']} />}
    >
      {empty ? (
        <EmptyPanel
          icon="images-outline"
          title="Your first wall goes here"
          message="Photograph a problem for suggested beta, or film an attempt for feedback."
          action={{ label: 'Open the camera', onPress: () => router.push('/_dev/demo/capture') }}
        />
      ) : (
        <>
          <Card style={styles.featured}>
            <Kicker icon="videocam" label="Technique review" />
            <Text variant="title2">{latest.title}</Text>
            <Text variant="subhead" color="textSecondary">
              Your review is ready: 3 key moments and one drill.
            </Text>
            <Button
              label="Open review"
              onPress={() => router.push('/_dev/demo/review/results')}
              style={styles.featuredAction}
            />
          </Card>

          <View style={styles.tiles}>
            <Shortcut
              icon="scan"
              color="indigo"
              title="Read a route"
              note="Photo → suggested beta"
              onPress={() => router.push('/_dev/demo/capture')}
            />
            <Shortcut
              icon="videocam"
              color="teal"
              title="Review a climb"
              note="Video → 3 key moments"
              onPress={() => router.push('/_dev/demo/capture')}
            />
          </View>

          <ListSection header="History">
            {history.map((item) => {
              const kind = item.kind === 'route' ? 'Route scan' : 'Technique review';
              return (
                <ListRow
                  key={item.id}
                  label={item.title}
                  detail={`${kind} · ${item.gym} · ${formatDay(item.date)}`}
                  accessibilityLabel={`${kind}: ${item.title}, ${item.gym}, ${formatDay(item.date)}`}
                  leading={
                    <Image source={wallPhoto} style={styles.thumb} resizeMode="cover" alt="" />
                  }
                  value={<GradeBadge grade={item.grade} />}
                  onPress={() =>
                    router.push(
                      item.kind === 'route' ? '/_dev/demo/route/beta' : '/_dev/demo/review/results',
                    )
                  }
                />
              );
            })}
          </ListSection>
        </>
      )}
    </DemoScreen>
  );
}

// The small tinted label at the top of a Health/Fitness card: icon + category.
function Kicker({ icon, label }: { icon: IconName; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.kicker}>
      <Icon name={icon} size="sm" color={colors.tint} />
      <Text variant="subhead" color="tint" style={styles.kickerText}>
        {label}
      </Text>
    </View>
  );
}

function Shortcut({
  icon,
  color,
  title,
  note,
  onPress,
}: {
  icon: IconName;
  color: TileColor;
  title: string;
  note: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${title}: ${note}`}
      onPress={onPress}
      style={[styles.shortcut, { backgroundColor: colors.surface }]}
    >
      <View style={[styles.tile, { backgroundColor: tileColors[color] }]}>
        <Icon name={icon} size="md" color={colors.onAccent} />
      </View>
      <View style={styles.shortcutText}>
        <Text variant="headline">{title}</Text>
        <Text variant="footnote" color="textSecondary">
          {note}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  featured: { gap: spacing.xs },
  featuredAction: { marginTop: spacing.sm },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  kickerText: { fontWeight: type.headline.fontWeight, flex: 1 },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  shortcut: {
    flex: 1,
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.card,
    borderCurve: 'continuous',
  },
  tile: {
    width: size.avatar * 0.625,
    height: size.avatar * 0.625,
    borderRadius: radii.control,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutText: { gap: spacing.xxs },
  thumb: {
    width: size.thumbnail * 0.75,
    height: size.thumbnail * 0.75,
    borderRadius: radii.tile * 1.5,
    borderCurve: 'continuous',
  },
});
