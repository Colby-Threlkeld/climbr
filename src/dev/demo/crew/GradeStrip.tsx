import { StyleSheet, View } from 'react-native';

import { GRADES, GradeBadge, Icon, Text, type Grade } from '@/components/ui';
import { borderWidth, gradeCard, radii, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { resultLabel } from './data';
import { pyramid, sessionStats } from './state';
import type { SessionClimb } from './types';

const STRIP_H = 64; // px: the tallest block
const MIN_SHARE = 0.32; // the easiest climb is still a visible block
const LABELS_UP_TO = 10; // more climbs than this and the grade labels would crowd

const face = (g: Grade) => gradeCard.faces[GRADES.indexOf(g)];

// A session at a glance (decision D25): one block per climb, easiest first, so it reads as a
// little pyramid. Taller = harder, and each block wears its grade's own color (D21), with the
// grade written under it so color is never the only clue. A flash gets a bolt; a project is an
// empty outline because it isn't sent yet.
export function GradeStrip({ climbs }: { climbs: SessionClimb[] }) {
  const { colors } = useTheme();
  const list = pyramid(climbs);
  const idx = list.map((c) => GRADES.indexOf(c.grade));
  const lo = Math.min(...idx);
  const hi = Math.max(...idx);
  const labels = list.length <= LABELS_UP_TO;
  const summary = list.map((c) => `${c.grade} ${resultLabel(c.result).toLowerCase()}`).join(', ');

  return (
    <View accessible role="img" aria-label={`Climbs: ${summary}.`} style={styles.wrap}>
      <View style={[styles.strip, { borderBottomColor: colors.hairline }]}>
        {list.map((c, i) => {
          const share = hi === lo ? 1 : MIN_SHARE + ((1 - MIN_SHARE) * (idx[i] - lo)) / (hi - lo);
          const [top, bottom = top] = face(c.grade);
          const sent = c.result !== 'project';
          return (
            <View key={c.id} style={styles.col}>
              <View
                style={[
                  styles.block,
                  { height: STRIP_H * share },
                  sent
                    ? { backgroundImage: `linear-gradient(180deg, ${top}, ${bottom})` }
                    : [styles.project, { borderColor: top }],
                ]}
              >
                {c.result === 'flash' ? (
                  <Icon name="flash" size="sm" color={gradeCard.onCard} />
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
      {labels ? (
        <View style={styles.labels}>
          {list.map((c) => (
            <Text key={c.id} variant="caption" dense color="textSecondary" style={styles.label}>
              {c.grade}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

// The three numbers that lead a session card, Strava-style: the hardest send as a grade
// badge, then sends and flashes as big figures.
export function SessionStats({ climbs }: { climbs: SessionClimb[] }) {
  const s = sessionStats(climbs);
  return (
    <View style={styles.stats}>
      <View style={styles.stat}>
        <GradeBadge grade={s.top} size="lg" />
        <Text variant="caption" color="textSecondary">
          Top send
        </Text>
      </View>
      <Stat value={s.sends} label={s.sends === 1 ? 'Send' : 'Sends'} />
      <Stat value={s.flashes} label={s.flashes === 1 ? 'Flash' : 'Flashes'} />
      {s.projects ? (
        <Stat value={s.projects} label={s.projects === 1 ? 'Project' : 'Projects'} />
      ) : null}
    </View>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat} accessible aria-label={`${value} ${label}`}>
      <Text variant="title1" dense style={styles.figure}>
        {value}
      </Text>
      <Text variant="caption" color="textSecondary">
        {label}
      </Text>
    </View>
  );
}

const COL_MAX = 40; // a grade column stops widening on big screens
const BLOCK_PAD = 3;

const styles = StyleSheet.create({
  wrap: { gap: spacing.xxs },
  strip: {
    height: STRIP_H,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xxs,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  col: { flex: 1, maxWidth: COL_MAX, alignItems: 'stretch' },
  block: {
    borderTopLeftRadius: radii.tag,
    borderTopRightRadius: radii.tag,
    alignItems: 'center',
    paddingTop: BLOCK_PAD,
  },
  project: { borderWidth: borderWidth.thick, borderStyle: 'dashed', borderBottomWidth: 0 },
  labels: { flexDirection: 'row', gap: spacing.xxs },
  label: { flex: 1, maxWidth: COL_MAX, textAlign: 'center', fontVariant: ['tabular-nums'] },
  stats: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.lg },
  stat: { alignItems: 'flex-start', gap: spacing.hair },
  figure: { fontVariant: ['tabular-nums'] },
});
