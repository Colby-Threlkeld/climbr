import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import type { Figure as Kind, Gender } from '@/dev/demo/DemoContext';
import { radii, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Figure } from '../Figure';

import { SolidChoice } from './Choices';

// The first question (D37): man, woman or other, as the two climbers you'll see all through the
// app. Other is a plain row under them; picking it asks which drawing should stand for you,
// so nobody is pushed into one. The answer only picks a drawing.
export function FigurePick({
  gender,
  figure,
  onPick,
}: {
  gender: Gender | null;
  figure: Kind;
  onPick: (gender: Gender, figure: Kind | null) => void; // null figure = still to choose
}) {
  const { colors } = useTheme();
  const other = gender === 'other';
  return (
    <View style={styles.root}>
      <View role="radiogroup" aria-label="You are" style={styles.pair}>
        {(['man', 'woman'] as const).map((k) => (
          <SolidChoice
            key={k}
            role="radio"
            on={gender === k}
            onPress={() => onPick(k, k)}
            accessibilityLabel={k === 'man' ? 'Man' : 'Woman'}
            style={styles.tile}
          >
            <View style={[styles.stage, { backgroundColor: colors.surfaceAlt }]}>
              <Figure height={128} kind={k} />
            </View>
            <Text variant="headline">{k === 'man' ? 'Man' : 'Woman'}</Text>
          </SolidChoice>
        ))}
      </View>
      <SolidChoice
        role="radio"
        on={other}
        onPress={() => onPick('other', null)}
        accessibilityLabel="Other"
        style={styles.row}
      >
        <Text variant="headline">Other</Text>
        <Text variant="footnote" color="textSecondary">
          Pick whichever climber feels like you
        </Text>
      </SolidChoice>

      {other ? (
        <View style={styles.root}>
          <Text variant="subhead" color="textSecondary" style={styles.center}>
            Which climber should stand for you?
          </Text>
          <View role="radiogroup" aria-label="Your climber" style={styles.pair}>
            {(['man', 'woman'] as const).map((k) => (
              <SolidChoice
                key={k}
                role="radio"
                on={figure === k}
                onPress={() => onPick('other', k)}
                accessibilityLabel={
                  k === 'man' ? 'The climber with curly hair' : 'The climber with a ponytail'
                }
                style={[styles.tile, styles.small]}
              >
                <Figure height={72} kind={k} />
                <Text variant="footnote">{k === 'man' ? 'Curly hair' : 'Ponytail'}</Text>
              </SolidChoice>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const STAGE = 150; // room for the standing climber

const styles = StyleSheet.create({
  root: { gap: spacing.sm },
  pair: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, alignItems: 'center', gap: spacing.sm, padding: spacing.sm },
  stage: {
    alignSelf: 'stretch',
    height: STAGE,
    borderRadius: radii.tile,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: spacing.sm,
    overflow: 'hidden',
  },
  small: { paddingVertical: spacing.sm, gap: spacing.xxs },
  row: { gap: spacing.hair, padding: spacing.md },
  center: { textAlign: 'center' },
});
