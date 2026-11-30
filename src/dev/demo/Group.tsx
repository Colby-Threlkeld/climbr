import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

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

// Wrapping row of chips.
export function ChipRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.chips} aria-label={label}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  head: { gap: spacing.xxs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
