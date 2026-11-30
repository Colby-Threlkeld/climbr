import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';

// A titled form section: heading, optional "why we ask" note, then its controls.
export function Group({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.group}>
      <View style={styles.head}>
        <Text variant="headline" role="heading" aria-level={2}>
          {title}
        </Text>
        {note ? (
          <Text variant="subhead" color="textSecondary">
            {note}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

// Give this to each Chip for an even 4-column grid (months, grades) instead of a ragged wrap.
export const chipGridCell: ViewStyle = {
  flexGrow: 1,
  flexBasis: '21%',
  paddingHorizontal: spacing.xxs,
};

// Wrapping row of chips. `single` = pick one (use it with Chip's own `single`).
export function ChipRow({
  label,
  single = false,
  children,
}: {
  label: string;
  single?: boolean;
  children: ReactNode;
}) {
  return (
    <View style={styles.chips} role={single ? 'radiogroup' : 'group'} aria-label={label}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  head: { gap: spacing.xxs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
