import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { GRADES, Text, type Grade } from '@/components/ui';
import { borderWidth, gradeCard, radii, shadow, size, spacing, tracking } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import type { SharedValue } from 'react-native-reanimated';

import { TIER_COUNT, tierOf } from './gradeTiers';
import { HoloFoil } from './HoloFoil';

// The rank card from onboarding's grade question (D22), as one reusable piece: tier, rank pips,
// the grade, and what that grade usually takes. Home, Profile and Crew show grades with it, so a
// grade looks the same everywhere you meet it.
//
// `full`: the tall card (onboarding, Home). `mini`: a small tag-sized card for rows and posts,
// tier pips and the grade only.
export function RankFace({
  grade,
  width,
  on = false,
  variant = 'full',
  foilShift,
}: {
  grade: Grade;
  width: number; // sizes the grade's numerals
  on?: boolean; // the picked card: a glowing edge
  variant?: 'full' | 'mini';
  foilShift?: SharedValue<number>; // slides the holo band (see HoloFoil)
}) {
  const index = GRADES.indexOf(grade);
  const tier = tierOf(grade);
  const mini = variant === 'mini';
  return (
    <View
      style={[
        styles.face,
        mini && styles.miniFace,
        { borderColor: on ? tier.glow : gradeCard.rule },
        {
          backgroundImage: `${gradeCard.sheen}, linear-gradient(165deg, ${gradeCard.faces[index].join(', ')})`,
        },
      ]}
    >
      <HoloFoil width={width} shift={foilShift} />
      <View style={[styles.top, mini && styles.miniTop]}>
        {mini ? null : (
          <Text
            variant="caption"
            dense
            numberOfLines={1}
            style={[styles.tierName, { color: tier.glow }]}
          >
            {tier.name.toUpperCase()}
          </Text>
        )}
        {/* Rank pips: how far up the tiers this grade is, so color is never the only clue. */}
        <View style={styles.pips}>
          {Array.from({ length: TIER_COUNT }, (_, i) => (
            <View
              key={i}
              style={[
                styles.pip,
                mini && styles.miniPip,
                { backgroundColor: i < tier.level ? tier.glow : gradeCard.pipOff },
              ]}
            />
          ))}
        </View>
      </View>

      <Text
        variant="hero"
        allowFontScaling={false} // part of the drawing: the label beside it says it as text
        numberOfLines={1}
        // "V11+" at full size is wider than the card.
        style={{
          color: gradeCard.onCard,
          fontSize: width * (grade.length > 3 ? 0.31 : 0.42),
          lineHeight: width * 0.5,
          letterSpacing: mini ? -0.5 : -2,
        }}
      >
        {grade}
      </Text>

      {mini ? (
        <View />
      ) : (
        <View style={[styles.key, { borderTopColor: gradeCard.rule }]}>
          <Text
            variant="caption"
            dense
            numberOfLines={1}
            style={[styles.tierName, { color: gradeCard.onCardMuted }]}
          >
            KEY
          </Text>
          <Text
            variant="footnote"
            dense
            numberOfLines={2}
            style={[styles.keyText, { color: gradeCard.onCard }]}
          >
            {tier.key}
          </Text>
        </View>
      )}
    </View>
  );
}

// A standalone card with the same shadow as onboarding's. Screen readers hear one sentence.
export function RankCard({
  grade,
  width,
  height,
  variant = 'full',
  label,
  style,
}: {
  grade: Grade;
  width: number;
  height?: number; // defaults to the card's own proportions
  variant?: 'full' | 'mini';
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, scheme } = useTheme();
  const tier = tierOf(grade);
  const h = height ?? width * (variant === 'mini' ? 1.25 : 1.62);
  return (
    <View
      accessible
      role="img"
      aria-label={label ?? `${grade}, ${tier.name} tier`}
      style={[
        styles.card,
        {
          width,
          height: h,
          backgroundColor: colors.surface,
          boxShadow: shadow.card[scheme],
          borderRadius: variant === 'mini' ? radii.control : radii.card,
        },
        style,
      ]}
    >
      <RankFace grade={grade} width={width} variant={variant} />
    </View>
  );
}

const MINI_PIP = 3; // the small card's progress pips

const styles = StyleSheet.create({
  card: { borderCurve: 'continuous' },
  face: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.sm,
    overflow: 'hidden',
    borderWidth: borderWidth.thick,
    borderRadius: radii.card,
    borderCurve: 'continuous',
  },
  miniFace: {
    padding: spacing.xxs + 2,
    borderRadius: radii.control,
    borderWidth: borderWidth.hairline,
  },
  top: { alignSelf: 'stretch', alignItems: 'center', gap: spacing.xs },
  miniTop: { gap: 0, paddingHorizontal: spacing.hair },
  tierName: { fontWeight: '700', letterSpacing: tracking.caps },
  pips: { flexDirection: 'row', alignSelf: 'stretch', gap: spacing.xxs },
  pip: { flex: 1, height: size.progressBar, borderRadius: radii.full },
  miniPip: { height: MINI_PIP },
  key: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingTop: spacing.xs,
    borderTopWidth: borderWidth.hairline,
  },
  keyText: { fontWeight: '600', textAlign: 'center' },
});
