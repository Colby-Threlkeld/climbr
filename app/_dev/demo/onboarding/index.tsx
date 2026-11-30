import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState, type ComponentProps } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOut,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Button, ListRow, ListSection, Text } from '@/components/ui';
import { ClimbWall } from '@/dev/demo/climb/ClimbWall';
import { climbSteps, type StepCtx } from '@/dev/demo/climb/questions';
import { useDemo } from '@/dev/demo/DemoContext';
import { BackButton, SampleTag } from '@/dev/demo/DemoScreen';
import { formatApeIndex, formatLength } from '@/dev/demo/format';
import { ThemeToggle } from '@/dev/demo/ThemeToggle';
import { haptics } from '@/lib/haptics';
import { layout, motion, spacing, touch } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const TOP = climbSteps.length; // the finish hold; reaching it = onboarding done
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const CATCH = 0.1; // a move "lands" when the hand is 90% of the way to the next hold

// Onboarding as a climb (screens 5–8 in one flow). Each answer is one move up your problem:
// the climber reaches for the next hold, the wall scrolls down, your answer is pinned beside
// the hold, and the next question drops in from above. The last move is a top-out.
// ?step=n jumps to a question (demo hub); ?edit=body is Profile's "Edit": height + wingspan,
// then straight back.
export default function Onboarding() {
  const params = useLocalSearchParams<{ step?: string; edit?: string }>();
  const editing = params.edit === 'body';
  const first = Math.min(Math.max(Number(params.step) || 0, 0), TOP);
  const { profile, update, age } = useDemo();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const wide = width >= layout.wideBreakpoint;
  const reduced = useReducedMotion();

  const [step, setStep] = useState(first);
  const [dir, setDir] = useState<1 | -1>(1);
  // A single-choice pick waiting to become a move (see pickThenNext).
  const [pending, setPending] = useState<number | null>(null);

  // Every question from here up starts unanswered: the demo's sample profile would otherwise
  // show answers as already picked. Questions below a ?step= jump keep the sample answers, so
  // their tags still appear on the wall. Editing from Profile keeps everything.
  useEffect(() => {
    if (editing) return;
    update(Object.assign({}, ...climbSteps.slice(first).map((q) => q.blank ?? {})));
  }, [editing, first, update]);

  const progress = useSharedValue(first);
  const match = useSharedValue(first === TOP ? 1 : 0);
  const burst = useSharedValue(0);

  // Drive the climber from the step. Linear here on purpose: pose.ts eases each limb on its
  // own schedule, which is what makes a move read as climbing rather than sliding.
  useEffect(() => {
    const move = reduced ? 0 : motion.avatarMove;
    progress.set(withTiming(step, { duration: move, easing: Easing.linear }));
    if (step === TOP) {
      match.set(
        withDelay(move, withTiming(1, { duration: reduced ? 0 : motion.avatarMove * 0.6 })),
      );
      // Chalk puff only with motion on: it's pure delight, there is nothing to explain.
      if (!reduced) {
        burst.set(0);
        burst.set(
          withDelay(move * 1.4, withTiming(1, { duration: motion.avatarMove, easing: EASE_OUT })),
        );
      }
    } else {
      match.set(withTiming(0, { duration: reduced ? 0 : motion.screen }));
      burst.set(0);
    }
  }, [step, reduced, progress, match, burst]);

  // One light haptic as each hand catches its hold: the same frame the move visibly lands.
  useAnimatedReaction(
    () => Math.floor(progress.get() + CATCH),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(haptics.tap);
    },
  );

  // `from` guards against double moves: a second tap on a question that's already leaving
  // (it stays tappable while it fades) can't skip the next question.
  const next = useCallback(
    (from: number) => {
      if (editing && climbSteps[from].key === 'wingspan') {
        router.back();
        return;
      }
      setDir(1);
      setStep((cur) => (cur === from ? from + 1 : cur));
    },
    [editing],
  );

  // Show the selected answer for a beat before moving, so the tap visibly "took". The timer
  // lives in an effect so going back (or leaving) cancels it.
  useEffect(() => {
    if (pending === null) return;
    const timer = setTimeout(() => {
      setPending(null);
      next(pending);
    }, motion.screen);
    return () => clearTimeout(timer);
  }, [pending, next]);

  const back = () => {
    setPending(null);
    if (step === 0 || editing) {
      if (router.canGoBack()) router.back();
      else router.replace('/_dev/demo');
    } else {
      setDir(-1);
      setStep(step - 1);
    }
  };

  const minor = age !== null && age < 18;
  const ctxFor = (i: number): StepCtx => ({
    profile,
    update,
    minor,
    editing,
    next: () => next(i),
    pickThenNext: () => setPending(i),
  });

  const tags = useMemo(() => {
    const out: (string | null)[] = Array(TOP + 1).fill(null);
    climbSteps.forEach((s, i) => {
      if (i < step) out[i + 1] = s.tag(profile);
    });
    return out;
  }, [profile, step]);

  // Phone: wall on top (about 40% of the screen), question below. Desktop: side by side.
  const wallHeight = wide
    ? height - insets.top - insets.bottom - touch.min - spacing.xl * 2
    : Math.round(Math.min(Math.max(height * 0.38, 240), 420));

  // New question drops in from above as the wall scrolls down (and rises from below when
  // climbing back down), so text and wall move the same way. Reduced motion: fade only.
  const enter: Enter = (delay) =>
    reduced
      ? FadeIn.duration(motion.screen).delay(delay)
      : (dir > 0 ? FadeInDown : FadeInUp).duration(motion.screen).delay(delay).easing(EASE_OUT);

  const s = climbSteps[step];
  const ctx = step < TOP ? ctxFor(step) : null;
  const moveLabel = step < TOP ? `Move ${step + 1} of ${TOP}` : 'Topped out';

  return (
    <View
      style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top + spacing.xs }]}
    >
      <View style={styles.header}>
        <BackButton onPress={back} label={step === 0 || editing ? 'Back' : 'Previous question'} />
        <Text variant="footnote" color="textSecondary" aria-live="polite">
          {moveLabel}
        </Text>
        <View style={styles.headerRight}>
          <ThemeToggle />
          <SampleTag />
        </View>
      </View>

      <View style={[styles.body, wide && styles.bodyWide]}>
        <View style={[styles.wallSlot, wide && styles.wallSlotWide]}>
          <ClimbWall
            progress={progress}
            match={match}
            burst={burst}
            top={TOP}
            reached={step}
            tags={tags}
            height={wallHeight}
            label={`Your onboarding climb: ${moveLabel.toLowerCase()}. Each answer is pinned beside a hold.`}
          />
        </View>

        <View style={[styles.questionSlot, wide && styles.questionSlotWide]}>
          {/* Keyed by step: the old question fades out while the new one drops in. Stacked
              absolutely so the two never push each other around mid-swap. */}
          <Animated.View
            key={step}
            exiting={FadeOut.duration(motion.betaDotIn)}
            style={StyleSheet.absoluteFill}
          >
            <ScrollView
              contentContainerStyle={[styles.scroll, styles.column]}
              keyboardShouldPersistTaps="handled"
            >
              {ctx ? (
                <>
                  <Animated.View entering={enter(0)} style={styles.titleBlock}>
                    <Text variant="largeTitle" role="heading" aria-level={1}>
                      {s.title}
                    </Text>
                    {s.why ? (
                      <Text variant="body" color="textSecondary">
                        {s.why}
                      </Text>
                    ) : null}
                  </Animated.View>
                  <Animated.View entering={enter(motion.betaStagger)} style={styles.answer}>
                    {s.body(ctx)}
                  </Animated.View>
                </>
              ) : (
                <ToppedOut enter={enter} />
              )}
            </ScrollView>
            {ctx && s.footer ? (
              <Animated.View
                entering={FadeIn.duration(motion.screen).delay(motion.betaStagger * 2)}
                style={[
                  styles.footer,
                  styles.column,
                  { paddingBottom: insets.bottom + spacing.sm },
                ]}
              >
                {s.footer(ctx)}
              </Animated.View>
            ) : null}
            {!ctx ? (
              <View
                style={[
                  styles.footer,
                  styles.column,
                  { paddingBottom: insets.bottom + spacing.sm },
                ]}
              >
                <Button label="Start climbing" onPress={() => router.replace('/_dev/demo/home')} />
                <Button label="Change an answer" variant="ghost" onPress={back} />
              </View>
            ) : null}
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

function ToppedOut({ enter }: { enter: Enter }) {
  const { profile } = useDemo();
  const span = profile.wingspanCm ?? profile.heightCm;
  const rows: [string, string][] = [
    ['Height', formatLength(profile.heightCm, profile.units)],
    ['Wingspan', formatLength(span, profile.units)],
    ['Ape index', formatApeIndex(profile.heightCm, span, profile.units)],
    ['Hardest send', profile.grade ?? 'Not set'],
    ['Home gym', profile.gym ?? 'Not set'],
  ];
  return (
    <>
      <Animated.View entering={enter(motion.avatarMove)} style={styles.titleBlock}>
        <Text variant="largeTitle" role="heading" aria-level={1}>
          Topped out.
        </Text>
        <Text variant="body" color="textSecondary">
          Every suggestion now fits your reach and your level. Change any of this in Profile.
        </Text>
      </Animated.View>
      <Animated.View entering={enter(motion.avatarMove + motion.betaStagger * 2)}>
        <ListSection>
          {rows.map(([label, value]) => (
            <ListRow key={label} label={label} value={value} />
          ))}
        </ListSection>
      </Animated.View>
    </>
  );
}

type Enter = (delay: number) => NonNullable<ComponentProps<typeof Animated.View>['entering']>;

const styles = StyleSheet.create({
  root: { flex: 1 },
  column: { width: '100%', maxWidth: layout.maxContent, alignSelf: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touch.min,
    paddingHorizontal: spacing.screen,
    marginBottom: spacing.xs,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  body: { flex: 1 },
  bodyWide: { flexDirection: 'row', padding: spacing.xl, gap: spacing.xxl },
  wallSlot: { paddingHorizontal: spacing.screen },
  wallSlotWide: { flexGrow: 1, flexShrink: 1, flexBasis: 0, paddingHorizontal: 0 },
  questionSlot: { flex: 1 },
  questionSlotWide: { flexGrow: 1, flexShrink: 1, flexBasis: 0, maxWidth: layout.maxContent },
  scroll: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.xl,
  },
  titleBlock: { gap: spacing.xs },
  answer: { gap: spacing.md },
  footer: { paddingHorizontal: spacing.screen, paddingTop: spacing.sm, gap: spacing.xs },
});
