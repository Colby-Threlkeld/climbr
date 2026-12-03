import { StyleSheet, View } from 'react-native';

import { borderWidth, brand, gradeCard, radii, size, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Material } from './Material';
import { Text } from './Text';

// Decision G10b: V0–V10 plus "V11+".
export const GRADES = [
  'V0',
  'V1',
  'V2',
  'V3',
  'V4',
  'V5',
  'V6',
  'V7',
  'V8',
  'V9',
  'V10',
  'V11+',
] as const;
export type Grade = (typeof GRADES)[number];

export type GradeBadgeProps = {
  // null = not graded yet (e.g. a scan before the climber picks a grade): shows "V?".
  grade: Grade | null;
  size?: 'md' | 'lg';
  // 'glass' only when the badge floats over a wall photo (decision D1); solid everywhere else.
  material?: 'solid' | 'glass';
};

// A display badge, not a control: it has no press states. Tabular figures so "V4" and "V10"
// line up in lists. A solid badge takes its grade's color (decision D21), with ink or white
// text. Text is never blue (blue is for actions, CLAUDE.md rule 10).
export function GradeBadge({ grade, size: badgeSize = 'md', material = 'solid' }: GradeBadgeProps) {
  const { colors } = useTheme();
  const label = grade ?? 'V?';
  const index = grade ? GRADES.indexOf(grade) : -1;
  const tinted = grade !== null && material === 'solid';
  const height = size.gradeBadge[badgeSize];
  // Squared "hang-tag" corners: a display element must not share the pill shape of controls.
  const shape = { minHeight: height, minWidth: height, borderRadius: radii.tag };

  return (
    <View
      accessible
      accessibilityLabel={grade ? `Grade ${grade}` : 'Grade not set'}
      style={[
        styles.base,
        shape,
        material === 'solid' && {
          backgroundImage: grade
            ? `linear-gradient(165deg, ${gradeCard.faces[index].join(', ')})`
            : undefined,
          borderWidth: borderWidth.hairline,
          borderColor: colors.controlEdge,
          // "Not graded yet" is an outline waiting to be filled in, not a grade of its own.
          borderStyle: grade ? 'solid' : 'dashed',
        },
        material === 'glass' && styles.clip,
      ]}
    >
      {material === 'glass' ? (
        // Radius goes on the Material too, or web blur keeps square corners (CLAUDE.md gotcha).
        <Material variant="thin" style={[StyleSheet.absoluteFill, shape]} />
      ) : null}
      <Text
        variant={badgeSize === 'lg' ? 'headline' : 'numeric'}
        // Only textPrimary is allowed on glass (D1); "not set" is quieter on solid only.
        color={grade || material === 'glass' ? 'textPrimary' : 'textSecondary'}
        style={[
          styles.label,
          tinted && { color: index >= gradeCard.darkFrom ? brand.white : brand.ink },
        ]}
        dense
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clip: { overflow: 'hidden' },
  // Tabular figures on the lg variant too, which uses the headline style.
  label: { fontVariant: ['tabular-nums'] },
});
