import { router } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';

import { Card, GradeBadge, PressableScale, Text } from '@/components/ui';
import { EmptyPanel, StatePicker, useAiState } from '@/dev/demo/AiStates';
import { history, wallPhoto, type HistoryItem } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { formatDay } from '@/dev/demo/format';
import { borderWidth, radii, size, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Home tab (screen 15): continue where you left off, then history. Empty for a new climber.
export default function Home() {
  const [state, setState] = useAiState('ready');
  const empty = state === 'empty';
  const latest = history[0];

  return (
    <DemoScreen title="Home" back={false} tabBarInset>
      <StatePicker value={state} onChange={setState} states={['ready', 'empty']} />
      {empty ? (
        <EmptyPanel
          title="Your first wall goes here"
          message="Photograph a problem for suggested beta, or film an attempt for feedback."
          action={{ label: 'Open the camera', onPress: () => router.push('/_dev/demo/capture') }}
        />
      ) : (
        <>
          <Card style={styles.continue}>
            <Text variant="footnote" color="textSecondary">
              Continue where you left off
            </Text>
            <Text variant="title2">{latest.title}</Text>
            <Text variant="subhead" color="textSecondary">
              Your review is ready: 3 key moments and one drill.
            </Text>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Open your latest review"
              onPress={() => router.push('/_dev/demo/review/results')}
              style={styles.link}
            >
              <Text variant="headline">Open review ›</Text>
            </PressableScale>
          </Card>

          <View style={styles.section}>
            <Text variant="title2" role="heading" aria-level={2}>
              History
            </Text>
            <View>
              {history.map((item, i) => (
                <HistoryRow key={item.id} item={item} first={i === 0} />
              ))}
            </View>
          </View>
        </>
      )}
    </DemoScreen>
  );
}

function HistoryRow({ item, first }: { item: HistoryItem; first: boolean }) {
  const { colors } = useTheme();
  const kind = item.kind === 'route' ? 'Route scan' : 'Technique review';
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${kind}: ${item.title}, ${item.gym}, ${formatDay(item.date)}`}
      onPress={() =>
        router.push(item.kind === 'route' ? '/_dev/demo/route/beta' : '/_dev/demo/review/results')
      }
      style={[
        styles.row,
        !first && { borderTopWidth: borderWidth.hairline, borderColor: colors.hairline },
      ]}
    >
      <Image source={wallPhoto} style={styles.thumb} resizeMode="cover" alt="" />
      <View style={styles.rowText}>
        <Text variant="footnote" color="textSecondary">
          {kind} · {formatDay(item.date)}
        </Text>
        <Text variant="headline" numberOfLines={1}>
          {item.title}
        </Text>
        <Text variant="subhead" color="textSecondary" numberOfLines={1}>
          {item.gym} · {item.detail}
        </Text>
      </View>
      <GradeBadge grade={item.grade} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  continue: { gap: spacing.xs },
  link: { alignSelf: 'flex-start', paddingVertical: spacing.sm, borderRadius: radii.control },
  section: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  thumb: { width: size.thumbnail, height: size.thumbnail, borderRadius: radii.control },
  rowText: { flex: 1, gap: spacing.xxs, minWidth: 0 },
});
