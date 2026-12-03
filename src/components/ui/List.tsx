import { Children, isValidElement, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  borderWidth,
  radii,
  size,
  spacing,
  tileColors,
  touch,
  type TileColor,
} from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Icon, type IconName } from './Icon';
import { PanelLayer } from './Panel';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

// iOS "inset grouped" list on one solid panel (decision D7), with an optional bold header
// above and footer note below.
export function ListSection({
  header,
  footer,
  children,
}: {
  header?: string;
  footer?: string;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  // Rows draw their own separator; the first one skips it.
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={styles.section}>
      {header ? (
        <Text variant="headline" role="heading" aria-level={2} style={styles.header}>
          {header}
        </Text>
      ) : null}
      <View>
        <PanelLayer />
        <View style={styles.card}>
          {rows.map((row, i) => (
            <View key={row.key ?? i}>
              {i > 0 ? (
                // Inset separator: starts where the row's text starts.
                <View
                  style={[
                    styles.separator,
                    { backgroundColor: colors.hairline },
                    (row.props as { icon?: unknown }).icon ? styles.separatorIcon : null,
                  ]}
                />
              ) : null}
              {row}
            </View>
          ))}
        </View>
      </View>
      {footer ? (
        <Text variant="footnote" color="textSecondary" style={styles.header}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

export type ListRowProps = {
  label: string;
  // Small line under the label.
  detail?: string;
  // Trailing value text ("175 cm") or any element (a grade tag).
  value?: ReactNode;
  icon?: IconName;
  iconColor?: TileColor;
  // Leading element instead of an icon tile (e.g. a thumbnail).
  leading?: ReactNode;
  onPress?: () => void;
  // A choice row. Pick-one lists (`radio`) show a checkmark on the chosen row; an on/off row
  // (`checkbox`) always shows its circle, so it reads as something you can tick.
  choice?: { role: 'radio' | 'checkbox'; on: boolean };
  // Announces a link. `external` swaps the chevron for an "opens elsewhere" icon.
  link?: 'internal' | 'external';
  // Red label, no chevron: Apple's style for "Delete account".
  destructive?: boolean;
  accessibilityLabel?: string;
};

export function ListRow({
  label,
  detail,
  value,
  icon,
  iconColor = 'blue',
  leading,
  onPress,
  choice,
  link,
  destructive = false,
  accessibilityLabel,
}: ListRowProps) {
  const { colors } = useTheme();
  const body = (
    <>
      {leading ??
        (icon ? (
          <View style={[styles.tile, { backgroundColor: tileColors[iconColor] }]}>
            <Icon name={icon} size="sm" color={colors.onAccent} />
          </View>
        ) : null)}
      <View style={styles.text}>
        {/* Two lines, not one: names wrap (as in iOS) instead of losing their ending. */}
        <Text variant="body" color={destructive ? 'danger' : 'textPrimary'} numberOfLines={2}>
          {label}
        </Text>
        {detail ? (
          <Text variant="subhead" color="textSecondary" numberOfLines={2}>
            {detail}
          </Text>
        ) : null}
      </View>
      {typeof value === 'string' ? (
        <Text variant="body" color="textSecondary" numberOfLines={2} style={styles.value}>
          {value}
        </Text>
      ) : (
        value
      )}
      {choice ? <ChoiceMark {...choice} /> : null}
      {onPress && !destructive && !choice ? (
        <Icon
          name={link === 'external' ? 'open-outline' : 'chevron-forward'}
          size="sm"
          color={link === 'external' ? colors.textSecondary : colors.controlEdge}
        />
      ) : null}
    </>
  );
  if (!onPress) {
    return <View style={styles.row}>{body}</View>;
  }
  // Rows are content, not floating controls: they highlight on press instead of swelling.
  return (
    <PressableScale
      accessibilityRole={choice?.role ?? (link ? 'link' : 'button')}
      accessibilityLabel={accessibilityLabel ?? label}
      aria-checked={choice?.on}
      onPress={onPress}
      style={styles.row}
      pressScale={1}
      ringInside
    >
      {body}
    </PressableScale>
  );
}

function ChoiceMark({ role, on }: { role: 'radio' | 'checkbox'; on: boolean }) {
  const { colors } = useTheme();
  if (role === 'checkbox') {
    return (
      <Icon
        name={on ? 'checkmark-circle' : 'ellipse-outline'}
        size="lg"
        color={on ? colors.tint : colors.textSecondary}
      />
    );
  }
  // Keeps its space when off, so picking a row never shifts its text.
  return (
    <View style={on ? null : styles.hidden}>
      <Icon name="checkmark" size="md" tint />
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { opacity: 0 },
  section: { gap: spacing.xs },
  header: { paddingHorizontal: spacing.md },
  card: { borderRadius: radii.card, borderCurve: 'continuous', overflow: 'hidden' },
  row: {
    minHeight: touch.min + spacing.xxs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  tile: {
    width: size.rowIcon,
    height: size.rowIcon,
    borderRadius: radii.tile,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0, gap: spacing.xxs },
  // A long value wraps in its part of the row instead of pushing the label off it.
  value: { flexShrink: 1, maxWidth: '40%', textAlign: 'right' },
  separator: { height: borderWidth.hairline, marginLeft: spacing.md },
  separatorIcon: { marginLeft: spacing.md + size.rowIcon + spacing.sm },
});
