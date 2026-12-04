import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon, ListRow, ListSection } from '@/components/ui';
import { radii, size, spacing, tileColors } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { RankCard } from './climb/RankCard';
import { history } from './data';
import { formatDay } from './format';
import { PhotoCrop } from './PhotoCrop';

const THUMB = size.thumbnail;
const MINI_W = 36; // px: a mini rank card, the grade's own tag

// Every scan and review, newest first. Lives on Profile (Dec 2026): it's your record, not
// today's news, and Home stays about this week.
export function HistoryList() {
  const { colors } = useTheme();
  return (
    <ListSection header="History">
      {history.map((item) => {
        const kind = item.kind === 'route' ? 'Route scan' : 'Technique review';
        return (
          <ListRow
            key={item.id}
            label={item.title}
            detail={`${kind} · ${item.gym} · ${formatDay(item.date)}`}
            accessibilityLabel={`${kind}: ${item.title}, ${item.gym}, ${formatDay(item.date)}${item.grade ? `, ${item.grade}` : ''}`}
            leading={
              <View>
                <PhotoCrop crop={item.crop} width={THUMB} height={THUMB} style={styles.thumb} />
                <View style={[styles.kind, { backgroundColor: tileColors.blue }]}>
                  <Icon
                    name={item.kind === 'route' ? 'scan' : 'videocam'}
                    size="sm"
                    color={colors.onAccent}
                  />
                </View>
              </View>
            }
            value={
              item.grade ? <RankCard grade={item.grade} width={MINI_W} variant="mini" /> : undefined
            }
            onPress={() =>
              router.push(
                item.kind === 'route' ? '/_dev/demo/route/beta' : '/_dev/demo/review/results',
              )
            }
          />
        );
      })}
    </ListSection>
  );
}

const styles = StyleSheet.create({
  kind: {
    position: 'absolute',
    right: -spacing.xxs,
    bottom: -spacing.xxs,
    padding: spacing.xxs / 2,
    borderRadius: radii.tile,
  },
  thumb: { borderRadius: radii.tile * 1.5, borderCurve: 'continuous' },
});
