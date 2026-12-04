import { StyleSheet, View } from 'react-native';

import { Card, GRADES, Text, type Grade } from '@/components/ui';
import { brand, gradeCard, radii, spacing } from '@/theme/tokens';

import { HoldDrawing } from './climb/HoldDrawing';

const HOLD_W = 56; // px

// A big number (decision D9). It only shows information, so it doesn't look or act like a button.
// With a grade, it takes that grade's color and hold (decision D21).
export function StatTile({
  value,
  label,
  grade = null,
}: {
  value: string;
  label: string;
  grade?: Grade | null;
}) {
  const index = grade ? GRADES.indexOf(grade) : -1;
  const ink = grade ? { color: index >= gradeCard.darkFrom ? brand.white : brand.ink } : null;
  return (
    <Card accessible role="img" aria-label={`${label}: ${value}`} style={styles.stat}>
      {grade ? (
        <View
          style={[
            styles.face,
            { backgroundImage: `linear-gradient(165deg, ${gradeCard.faces[index].join(', ')})` },
          ]}
        />
      ) : null}
      <View style={styles.row}>
        <Text variant="bigNumber" color="tint" style={ink}>
          {value}
        </Text>
        {grade ? <HoldDrawing grade={grade} width={HOLD_W} /> : null}
      </View>
      <Text variant="subhead" color="textSecondary" style={ink}>
        {label}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  stat: { flex: 1, gap: spacing.xxs },
  face: { ...StyleSheet.absoluteFill, borderRadius: radii.card, borderCurve: 'continuous' },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: spacing.xs,
  },
});
