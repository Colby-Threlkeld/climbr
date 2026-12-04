import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { Button, GRADES, Icon, PanelLayer, SketchUnderline, Text } from '@/components/ui';
import type { DemoProfile } from '@/dev/demo/DemoContext';
import { borderWidth, layout, radii, spacing, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { TRAITS, traitLevels, type Trait } from './archetype';
import { climberType, firstSession, focusAreas, gradeLadder, positive } from './analysis';
import { gradeTop } from '../percentile';

import { RankCard } from './RankCard';
import { StyleMap } from './StyleMap';

// The end of onboarding (D20). In order: what type of climber they are, how their styles
// compare, where they are and where they want to be, then what to work on. Everything comes from
// their answers (analysis.ts), and the goal is the one they chose. Nothing here is predicted.
export function Report({
  profile,
  show,
  top,
  bottom,
  onStart,
}: {
  profile: DemoProfile;
  show: boolean;
  top: number; // space for the header
  bottom: number; // safe area
  onStart: () => void;
}) {
  const { colors } = useTheme();
  const [footer, setFooter] = useState(0);
  const type = climberType(profile);
  const ladder = gradeLadder(profile);
  return (
    <View style={[styles.page, { paddingTop: top }]}>
      <ScrollView
        bounces={false}
        overScrollMode="never"
        contentContainerStyle={[styles.scroll, styles.column, { paddingBottom: footer }]}
      >
        <View style={styles.hero}>
          <Text variant="headline" color="textSecondary">
            Your climber type
          </Text>
          <Text variant="display" role="heading" aria-level={1} style={styles.center}>
            {type.name}
          </Text>
          <SketchUnderline draw seed={type.name.length} />
          {type.flavor ? (
            <Text variant="title3" color="tint" style={styles.center}>
              {type.flavor}
            </Text>
          ) : null}
          <Text variant="body" style={styles.center}>
            {type.line}
          </Text>
        </View>

        <Section title="Your climbing traits">
          <Panel>
            <TraitBars profile={profile} show={show} edge={type.edge} top={type.top} />
          </Panel>
        </Section>

        <StyleMap strengths={profile.strengths} weaknesses={profile.weaknesses} show={show} />

        {/* Where their grade sits among other climbers, the same way Home shows it. */}
        {profile.grade ? (
          <Panel>
            <View
              accessible
              aria-label={`Your hardest grade, ${profile.grade}, is in the top ${gradeTop(profile.grade)}% of climbers.`}
              style={styles.standing}
            >
              <RankCard grade={profile.grade} width={RANK_W} />
              <View style={styles.words}>
                <Text variant="headline" color="textSecondary">
                  Your grade
                </Text>
                <Text variant="bigNumber" dense>
                  Top {gradeTop(profile.grade)}%
                </Text>
                <Text variant="body">
                  {gradeTop(profile.grade) <= 50
                    ? `Sending ${profile.grade} puts you ahead of most climbers in the gym.`
                    : `${profile.grade} is where most climbers build their base. Next stop: ${GRADES[Math.min(GRADES.indexOf(profile.grade) + 1, GRADES.length - 1)]}.`}
                </Text>
              </View>
            </View>
          </Panel>
        ) : null}

        {ladder ? (
          <Panel>
            <View>
              <Text variant="hero" dense>
                {ladder.gap ? `+${ladder.gap}` : GRADES[ladder.target]}
              </Text>
              <Text variant="headline">
                {ladder.gap
                  ? `${ladder.gap === 1 ? 'grade' : 'grades'} from your hardest to your goal`
                  : 'is your hardest grade, and your goal'}
              </Text>
            </View>
            <Ladder
              steps={[
                ...(ladder.flash === null
                  ? []
                  : [{ label: 'You flash', grade: GRADES[ladder.flash] }]),
                { label: 'Hardest', grade: GRADES[ladder.hardest] },
                { label: 'Goal', grade: GRADES[ladder.target] },
              ]}
            />
          </Panel>
        ) : null}

        <Section title="What’s working">
          <Text variant="body">{positive(profile)}</Text>
        </Section>

        <Section title="What to work on">
          <Panel>
            {focusAreas(profile).map((f, i) => (
              <View key={f.title} style={styles.focus}>
                <Text variant="stat" aria-hidden style={styles.count}>
                  {i + 1}
                </Text>
                <View style={styles.words}>
                  <Text variant="headline">{f.title}</Text>
                  <Text variant="subhead" color="textSecondary">
                    {f.how}
                  </Text>
                </View>
              </View>
            ))}
          </Panel>
        </Section>

        <Section title="Your first session">
          <Text variant="body">{firstSession(profile)}</Text>
        </Section>

        <Text variant="footnote" color="textSecondary">
          This demo report uses only your answers, not a test or a video. Your goal is the one you
          chose, not a prediction.
        </Text>
      </ScrollView>
      {/* Text fades out under the header and the button, instead of being cut off. */}
      <View
        pointerEvents="none"
        style={[styles.edge, { top, backgroundImage: fade(180, 0, colors.bg) }]}
      />
      <View
        onLayout={(e) => setFooter(e.nativeEvent.layout.height)}
        style={[
          styles.footer,
          { paddingBottom: bottom + spacing.sm, backgroundImage: fade(0, 60, colors.bg) },
        ]}
      >
        <View style={styles.column}>
          <Button label="Start climbing" onPress={onStart} />
        </View>
      </View>
    </View>
  );
}

const fade = (angle: number, solid: number, color: string) =>
  `linear-gradient(${angle}deg, ${withAlpha(color, 1)} ${solid}%, ${withAlpha(color, 0)} 100%)`;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="title2" role="heading" aria-level={2}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function Panel({ children }: { children: ReactNode }) {
  return (
    <View style={styles.panel}>
      <PanelLayer />
      {children}
    </View>
  );
}

// Where they are, then where they want to be. The goal is the filled dot.
function Ladder({ steps }: { steps: { label: string; grade: string }[] }) {
  const { colors } = useTheme();
  return (
    <View style={styles.ladder}>
      {steps.map(({ label, grade }, i) => {
        const goal = i === steps.length - 1;
        return (
          <View key={label} accessible aria-label={`${label}: ${grade}`} style={styles.rung}>
            <View style={styles.rail}>
              <View
                style={[styles.wire, i === 0 ? null : { backgroundColor: colors.controlEdge }]}
              />
              <View
                style={[
                  styles.dot,
                  { borderColor: colors.tint },
                  goal && { backgroundColor: colors.tint },
                ]}
              />
              <View style={[styles.wire, goal ? null : { backgroundColor: colors.controlEdge }]} />
            </View>
            <Text variant="title2">{grade}</Text>
            <Text variant="footnote" color="textSecondary">
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// Five traits as bars (D26), each 1–5 relative to the climber's own answers, so it shows their
// shape rather than a grade. The strongest and the edge are labelled in words too, so the bars
// are never the only clue. They fill once as the report rises (transform only); still with
// Reduce Motion.
function TraitBars({
  profile,
  show,
  top,
  edge,
}: {
  profile: DemoProfile;
  show: boolean;
  top: Trait | null;
  edge: Trait | null;
}) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const levels = traitLevels(profile);
  return (
    <View style={styles.traits}>
      {TRAITS.map((t, i) => {
        const level = levels.find((l) => l.trait === t.key)?.level ?? 3;
        const tag = t.key === top ? 'Strongest' : t.key === edge ? 'Grow this' : null;
        return (
          <View
            key={t.key}
            accessible
            aria-label={`${t.label}: ${level} of 5.${tag ? ` ${tag}.` : ''} ${t.short}.`}
            style={styles.trait}
          >
            <View style={styles.traitHead}>
              <Icon name={t.icon} size="sm" tint />
              <Text variant="headline" style={styles.words}>
                {t.label}
              </Text>
              {tag ? (
                <Text
                  variant="footnote"
                  color={t.key === top ? 'tint' : 'textSecondary'}
                  style={styles.bold}
                >
                  {tag}
                </Text>
              ) : null}
            </View>
            <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
              {/* Reanimated's view runs CSS transitions on web and native alike. */}
              <Animated.View
                style={[
                  styles.fillBar,
                  {
                    width: `${level * 20}%`,
                    backgroundColor: colors.tint,
                    transformOrigin: 'left',
                    transform: [{ scaleX: show || reduced ? 1 : 0 }],
                    transitionProperty: 'transform',
                    transitionDuration: reduced ? 0 : 600,
                    transitionDelay: reduced ? 0 : 200 + i * 80,
                    transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
                  },
                ]}
              />
            </View>
            <Text variant="footnote" color="textSecondary">
              {t.short}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const DOT = 16; // px
const RANK_W = 104; // px: the grade's rank card

const TRACK = 10; // score bars in the report

const styles = StyleSheet.create({
  page: { flex: 1 },
  column: { width: '100%', maxWidth: layout.maxContent, alignSelf: 'center' },
  center: { textAlign: 'center' },
  scroll: {
    gap: spacing.xxl,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md, // clear of the top fade
  },
  hero: { alignItems: 'center', gap: spacing.xs },
  section: { gap: spacing.sm },
  panel: { padding: spacing.lg, gap: spacing.lg, borderRadius: radii.card },
  focus: { flexDirection: 'row', gap: spacing.md },
  traits: { gap: spacing.md },
  trait: { gap: spacing.xxs },
  traitHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  track: { height: TRACK, borderRadius: radii.full, overflow: 'hidden' },
  fillBar: { height: '100%', borderRadius: radii.full },
  bold: { fontWeight: '700' },
  standing: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  count: { minWidth: spacing.xl },
  words: { flex: 1, gap: spacing.xxs },
  ladder: { flexDirection: 'row' },
  rung: { flex: 1, alignItems: 'center' },
  rail: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  wire: { flex: 1, height: borderWidth.thick },
  dot: { width: DOT, height: DOT, borderWidth: borderWidth.thick, borderRadius: radii.full },
  edge: { position: 'absolute', left: 0, right: 0, height: spacing.md },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.xxl,
  },
});
