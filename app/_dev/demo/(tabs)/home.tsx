import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  Icon,
  PanelLayer,
  PressableScale,
  Text,
  type IconName,
} from '@/components/ui';
import { EmptyPanel, StatePicker, useAiState } from '@/dev/demo/AiStates';
import { drill, history, moments, sessionLog, weeklyGoal, weekStreak } from '@/dev/demo/data';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { ClimbsTile, HardestTile } from '@/dev/demo/HomeTiles';
import { sampleToday } from '@/dev/demo/format';
import { RouteMap } from '@/dev/demo/HomeHero';
import { StreakCard } from '@/dev/demo/StreakCard';
import { weekOf } from '@/dev/demo/week';
import { radii, spacing, type } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Home tab (screen 15), alpine sky (D33): a greeting, the weekly streak card (back by request,
// Dec 3: it shows the actual days, which the ring hero didn't), where you stand (hardest grade and this week's climbs), your
// route from flash grade to goal, the review waiting for you, and the two cameras.
// History now lives on Profile, with the rest of "you" (Dec 2026).
export default function Home() {
  const [state, setState] = useAiState('ready');
  const empty = state === 'empty';
  const latest = history[0];
  const { profile } = useDemo();
  const { colors } = useTheme();
  // A new climber sees their empty week, but not a row of zeros.
  const week = weekOf(sampleToday(), empty ? [] : sessionLog);

  return (
    <DemoScreen
      title={profile.name ? `Hey ${profile.name}` : 'Hey there'}
      systemTitle
      back={false}
      tabBarInset
      arrival
      headerRight={<StatePicker value={state} onChange={setState} states={['ready', 'empty']} />}
    >
      <StreakCard streak={empty ? 0 : weekStreak} week={week} goal={weeklyGoal} />

      {empty ? (
        <EmptyPanel
          icon="images-outline"
          title="Your first wall goes here"
          message="Photograph a problem for suggested beta, or film an attempt for feedback."
          action={{ label: 'Open the camera', onPress: () => router.push('/_dev/demo/capture') }}
        />
      ) : (
        <>
          <View style={styles.tiles}>
            {profile.grade ? <HardestTile grade={profile.grade} /> : null}
            <ClimbsTile week={week} />
          </View>

          {profile.grade ? (
            <RouteMap
              flash={profile.flashGrade}
              hardest={profile.grade}
              target={profile.targetGrade}
            />
          ) : null}

          {/* The review that's waiting, as text: the moments ARE the news, not a photo of them. */}
          <Card style={styles.review}>
            <View style={styles.reviewHead}>
              <View style={[styles.badge, { backgroundColor: colors.surfaceAlt }]}>
                <Icon name="videocam" size="sm" tint />
              </View>
              <View style={styles.reviewTitle}>
                <Text variant="footnote" color="textSecondary">
                  Technique review · ready
                </Text>
                <Text variant="headline">{latest.title}</Text>
              </View>
            </View>
            <View style={styles.moments}>
              {moments.map((m, i) => (
                <View key={m.id} style={styles.moment}>
                  <MomentNumber n={i + 1} />
                  <Text variant="subhead" style={styles.momentText} numberOfLines={1}>
                    {m.title}
                  </Text>
                </View>
              ))}
              <View style={styles.moment}>
                <View style={styles.momentIcon}>
                  <Icon name="barbell-outline" size="sm" color={colors.textSecondary} />
                </View>
                <Text
                  variant="subhead"
                  color="textSecondary"
                  style={styles.momentText}
                  numberOfLines={1}
                >
                  Drill: {drill.title}
                </Text>
              </View>
            </View>
            <Button label="Open review" onPress={() => router.push('/_dev/demo/review/results')} />
          </Card>

          <View style={styles.tiles}>
            <Shortcut
              icon="scan-outline"
              title="Read a route"
              note="Photo → suggested beta"
              onPress={() => router.push('/_dev/demo/capture?mode=photo')}
            />
            <Shortcut
              icon="videocam-outline"
              title="Review a climb"
              note="Video → 3 key moments"
              onPress={() => router.push('/_dev/demo/capture?mode=video')}
            />
          </View>
        </>
      )}
    </DemoScreen>
  );
}

function MomentNumber({ n }: { n: number }) {
  const { colors } = useTheme();
  return (
    <View
      aria-hidden
      style={[styles.momentIcon, styles.number, { backgroundColor: colors.accent }]}
    >
      <Text variant="caption" dense color="onAccent" style={styles.bold}>
        {n}
      </Text>
    </View>
  );
}

// The two cameras. Solid panels like every Home tile, with the brand blue on the icon only:
// the old indigo and teal faces were colors nothing else in the app used.
function Shortcut({
  icon,
  title,
  note,
  onPress,
}: {
  icon: IconName;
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
      style={styles.shortcut}
    >
      <PanelLayer />
      <View style={[styles.shortcutIcon, { backgroundColor: colors.accent }]}>
        <Icon name={icon} size="lg" color={colors.onAccent} />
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
  tiles: { flexDirection: 'row', gap: spacing.sm },
  review: { gap: spacing.md },
  reviewHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  reviewTitle: { flex: 1, gap: 2 },
  badge: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moments: { gap: spacing.xs },
  moment: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  momentIcon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  number: { borderRadius: radii.full },
  momentText: { flex: 1 },
  bold: { fontWeight: type.headline.fontWeight },
  shortcut: {
    flex: 1,
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.card,
    borderCurve: 'continuous',
  },
  shortcutIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.control,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutText: { gap: spacing.xxs },
});
