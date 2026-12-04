import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type HostInstance,
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  ReduceMotion,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { MountainBackdrop } from '@/components/scenery/MountainBackdrop';
import { Button, GlassLayer, Icon, PressableScale, Text } from '@/components/ui';
import { ClimbWall } from '@/dev/demo/climb/ClimbWall';
import { CLIMB_SINK } from '@/dev/demo/climb/fall';
import { useFinale } from '@/dev/demo/climb/Finale';
import { climbSteps, type StepCtx } from '@/dev/demo/climb/questions';
import { Report } from '@/dev/demo/climb/Report';
import { useDemo } from '@/dev/demo/DemoContext';
import { BackButton } from '@/dev/demo/DemoScreen';
import { ThemeToggle } from '@/dev/demo/ThemeToggle';
import { haptics } from '@/lib/haptics';
import {
  layout,
  liquid,
  motion,
  prominent,
  radii,
  shadow,
  size,
  spacing,
  spring,
  touch,
  withAlpha,
} from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const CLIMB = climbSteps.length; // the climb past your answers
const REPORT = CLIMB + 1;
const HEIGHT_STEP = climbSteps.findIndex((s) => s.key === 'height');
const CLIMB_TITLE = 'Built from your answers';
// One move per question (D18's first idea, back in Dec 2026): each answer sends the climber one
// hold up the wall, so the wall rewards every answer instead of all at the end.
const INTERLUDE_IN = motion.screen; // the wall slides up over the next question
const INTERLUDE_MOVE = motion.wallMove * 1.4; // one unhurried move
const INTERLUDE_HOLD = 380; // a beat to see the answer pinned beside the new hold
// The wall pops up full screen between questions (D27): it springs in from a little smaller
// with an overshoot, so it catches the eye, and shrinks away when the move is done. It's a
// solid page, not glass, so it may scale and fade.
const POP = { duration: 520, dampingRatio: 0.58 };
const POP_FROM = 0.82;
const POP_CHROME = 72; // px: the line above the wall and the hint below it
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
const CATCH = 0.1; // a hand "catches" a hold when it's 90% of the way there

// Onboarding (decision D20): one question per screen. Each answer opens the wall for a moment
// and the climber makes one move (tap to skip), so the climb builds up as you go. After the last
// question they top out, and the report rises over the wall.
//
// Screens sit side by side on a track, and one spring (`pos`) slides it. Going back, or tapping
// again mid-slide, only changes where the spring is heading, so it never jumps. Only positions
// move: a screen can hold glass, which can't be faded (D1).
// ?step=n jumps to a screen (demo hub); ?edit=body is Profile's "Edit": height + wingspan, then
// straight back.
export default function Onboarding() {
  const params = useLocalSearchParams<{ step?: string; edit?: string }>();
  const editing = params.edit === 'body';
  // Editing starts at height (step 0 is which climber you are, D37).
  const first = editing
    ? HEIGHT_STEP
    : Math.min(Math.max(Math.floor(Number(params.step)) || 0, 0), REPORT);
  const { profile, update, age } = useDemo();
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();

  // `panes` are the mounted screens: this one, and any still leaving. They're one state, so a
  // move changes both or neither (see `go`). `interlude`: this move plays on the pop-up wall.
  // It lives in state rather than a ref because `next` reaches render through the step context,
  // and React's compiler forbids touching refs there.
  const [{ step, panes, interlude }, setView] = useState({
    step: first,
    panes: [Math.min(first, CLIMB)],
    interlude: false,
  });
  const track = Math.min(step, CLIMB); // the report isn't on the track: it rises over the climb
  const pos = useSharedValue(track);
  // Questions they've used or answered. Saved answers count when editing, or before a ?step=.
  const [touched, setTouched] = useState(() =>
    climbSteps.slice(0, editing ? undefined : first).map((s) => s.key),
  );
  const markTouched = useCallback(
    (key: string) => setTouched((t) => (t.includes(key) ? t : [...t, key])),
    [],
  );
  // A single-choice pick waiting to move on (see pickThenNext).
  const [pending, setPending] = useState<number | null>(null);
  // The wall that pops up over the questions for one move. `next` opens it, in the same update
  // as the step, so the step effect only has to animate it.
  const [wallOpen, setWallOpen] = useState(false);

  // Every question from here on starts unanswered: the demo's sample profile would otherwise
  // show answers as already picked. Editing from Profile keeps everything.
  useEffect(() => {
    if (editing) return;
    update(Object.assign({}, ...climbSteps.slice(first).map((q) => q.blank ?? {})));
  }, [editing, first, update]);

  // `from` guards against double taps: a second tap on a screen that's already leaving does
  // nothing.
  const go = useCallback((from: number, to: number, interlude = false) => {
    Keyboard.dismiss();
    setPending(null);
    const pane = Math.min(to, CLIMB);
    setView((v) =>
      v.step === from
        ? { step: to, panes: v.panes.includes(pane) ? v.panes : [...v.panes, pane], interlude }
        : v,
    );
  }, []);

  useEffect(() => {
    const arrived = () => setView((v) => ({ ...v, panes: [Math.min(v.step, CLIMB)] }));
    if (reduced) {
      pos.set(track);
      const timer = setTimeout(arrived, 0);
      return () => clearTimeout(timer);
    }
    pos.set(
      withSpring(track, spring.settle, (finished) => {
        if (finished) scheduleOnRN(arrived);
      }),
    );
  }, [track, reduced, pos]);

  // Tell screen readers the screen changed. Nothing else does: it's all one route.
  const announced = useRef(step);
  useEffect(() => {
    if (announced.current === step) return;
    announced.current = step;
    AccessibilityInfo.announceForAccessibility(
      step === REPORT ? 'Your report' : step === CLIMB ? CLIMB_TITLE : climbSteps[step].title,
    );
  }, [step]);

  const next = useCallback(
    (from: number) => {
      const { key } = climbSteps[from];
      if (editing && key === 'wingspan') {
        router.back();
        return;
      }
      markTouched(key);
      // The wall opens for one move, except into the climb itself, which has the wall already.
      const interlude = !reduced && from + 1 < CLIMB;
      if (interlude) setWallOpen(true);
      go(from, from + 1, interlude);
    },
    [editing, go, markTouched, reduced],
  );

  // Show the selected answer for a beat before moving on, so the tap visibly "took". The timer
  // lives in an effect so going back (or leaving) cancels it.
  useEffect(() => {
    if (pending === null) return;
    const timer = setTimeout(() => next(pending), motion.pickBeat);
    return () => clearTimeout(timer);
  }, [pending, next]);

  // --- The climb: one move for each answer pinned to the wall. It doesn't stand in for any work, so it shows no
  // fake progress, and it can be skipped. ---
  // Hold k+1 carries question k's answer. Hold 0 is the start, the last is the finish jug.
  const tagFor = useMemo(() => climbSteps.map((s) => s.tag(profile)), [profile]);
  const answers = tagFor.filter((t): t is string => t !== null);
  const top = CLIMB + 1;
  const start = first === REPORT ? top : Math.min(first, CLIMB);
  const progress = useSharedValue(start);
  const match = useSharedValue(first === REPORT ? 1 : 0);
  const burst = useSharedValue(0);
  const breath = useSharedValue(0);
  const [reached, setReached] = useState(start);
  const [topped, setTopped] = useState(false);
  const climbing = step === CLIMB;

  // The wall that opens over the questions for one move (`wallOpen` is up top: `next` opens it).
  const pop = useSharedValue(0); // 0 = gone, 1 = full screen
  const wallStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, pop.get() * 2),
    transform: [{ scale: POP_FROM + (1 - POP_FROM) * pop.get() }],
  }));
  const closeWall = useCallback(() => {
    pop.set(
      withTiming(0, { duration: motion.screen, easing: EASE_IN_OUT }, (finished) => {
        if (finished) scheduleOnRN(setWallOpen, false);
      }),
    );
  }, [pop]);
  const closeWallLater = useCallback(() => {
    setTimeout(closeWall, INTERLUDE_HOLD);
  }, [closeWall]);
  const skipWall = () => {
    progress.set(withTiming(Math.min(step, CLIMB), { duration: motion.betaDotIn }));
    closeWall();
  };

  // Questions: one move per answer, played on the wall that opens over the next question.
  // Going back (or Reduce Motion) just puts the climber on the right hold.
  useEffect(() => {
    if (step >= CLIMB) return;
    match.set(0);
    burst.set(0);
    if (interlude) {
      haptics.success(); // your answer locked in (D35); the grab follows as the hand lands
      pop.set(withSpring(1, POP));
      progress.set(
        withDelay(
          INTERLUDE_IN,
          withTiming(step, { duration: INTERLUDE_MOVE, easing: EASE_IN_OUT }, (finished) => {
            if (finished) scheduleOnRN(closeWallLater);
          }),
        ),
      );
      return;
    }
    progress.set(step);
    const timer = setTimeout(() => {
      setReached(step);
      setTopped(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [step, interlude, progress, match, burst, pop, closeWallLater]);

  // The climb: the last move, to the finish jug, then the top-out and the report.
  useEffect(() => {
    if (!climbing) return;
    if (reduced) {
      progress.set(top);
      match.set(1);
      const timer = setTimeout(() => {
        setReached(top);
        setTopped(true);
      }, 0);
      return () => clearTimeout(timer);
    }
    // Wait for the wall to slide in first. Usually one move is left (two after the last question).
    const moves = Math.max(1, top - progress.get());
    progress.set(
      withDelay(
        motion.screen,
        withTiming(
          top,
          { duration: INTERLUDE_MOVE * moves * 0.8, easing: EASE_IN_OUT },
          (finished) => {
            if (finished) scheduleOnRN(setTopped, true);
          },
        ),
      ),
    );
  }, [climbing, reduced, top, progress, match]);

  useEffect(() => {
    if (!topped || !climbing) return;
    // The top-out: the strongest buzz (D35), as the second hand lands and the chalk puffs.
    const felt = setTimeout(haptics.summit, reduced ? 0 : motion.wallMove * 0.6);
    if (!reduced) {
      match.set(withTiming(1, { duration: motion.wallMove, easing: EASE_IN_OUT }));
      // Chalk puff as the second hand lands. Only with motion on: it's pure delight.
      burst.set(
        withDelay(
          motion.wallMove * 0.6,
          withTiming(1, { duration: motion.avatarMove, easing: EASE_OUT }),
        ),
      );
    }
    const timer = setTimeout(() => go(CLIMB, REPORT), motion.wallMove + motion.wallHold);
    return () => {
      clearTimeout(timer);
      clearTimeout(felt);
    };
  }, [topped, climbing, reduced, match, burst, go]);

  // As each hand catches its hold: chalk it, pin the answer, and a solid thud in your hand
  // (D35), so every answer is felt as the climber grabs it.
  const caught = useCallback((hold: number) => {
    setReached(hold);
    haptics.heavy();
  }, []);
  useAnimatedReaction(
    () => Math.floor(progress.get() + CATCH),
    (now, before) => {
      if (before !== null && now > before) scheduleOnRN(caught, now);
    },
  );

  // Ends on the finish hold, because the fall into Home starts there.
  const toTop = () => {
    if (reduced) return;
    const quick = { duration: motion.screen, easing: EASE_OUT };
    const there = progress.get() >= top;
    progress.set(withTiming(top, quick));
    match.set(withDelay(there ? 0 : motion.screen, withTiming(1, quick)));
  };

  // The higher you climb, the lower the mountains sit, so the fall has somewhere to pan down to.
  const sink = useDerivedValue(() =>
    reduced ? 0 : (Math.min(Math.max(progress.get(), 0), top) / top) * CLIMB_SINK,
  );

  // --- The report rises over the wall. It slides back down to show the climber again before the
  // fall into Home. ---
  const [reportOn, setReportOn] = useState(first === REPORT);
  const sheet = useSharedValue(first === REPORT ? 0 : 1); // 1 = one screen down
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheet.get() * height }],
  }));
  const raiseReport = useCallback(() => {
    setReportOn(true);
    sheet.set(reduced ? 0 : withSpring(0, spring.settle));
  }, [reduced, sheet]);
  useEffect(() => {
    if (step !== REPORT) return;
    const timer = setTimeout(raiseReport, 0);
    return () => clearTimeout(timer);
  }, [step, raiseReport]);
  const lowerReport = (then?: () => void) => {
    const done = () => {
      setReportOn(false);
      then?.();
    };
    if (reduced) {
      sheet.set(1);
      done();
      return;
    }
    sheet.set(
      withSpring(1, spring.settle, (finished) => {
        if (finished) scheduleOnRN(done);
      }),
    );
  };

  const wallRef = useRef<HostInstance>(null);
  const leaving = useRef(false);
  const { start: startFinale, cancel } = useFinale();
  useEffect(() => cancel, [cancel]);

  // "Start climbing" (back by request, Dec 2 2026): the report slides down to show the climber
  // on the finish jug, then they slip and fall into Home (Finale.tsx, fall.ts). With Reduce
  // Motion the finale is a cross-fade. A second tap does nothing.
  const finish = () => {
    if (leaving.current) return;
    leaving.current = true;
    if (!reduced) {
      progress.set(top);
      match.set(1);
    }
    lowerReport(() =>
      startFinale(wallRef, { progress, match, breath, sink, top, reduced: reduced ?? false }),
    );
  };

  const back = () => {
    if (leaving.current) return;
    if (step > (editing ? HEIGHT_STEP : 0)) {
      if (step === REPORT) lowerReport();
      go(step, step >= CLIMB ? CLIMB - 1 : step - 1);
    } else if (router.canGoBack()) router.back();
    else router.replace('/_dev/demo');
  };

  // --- Layout ---
  const bottom = insets.bottom + spacing.sm;
  const headerHeight = insets.top + spacing.xs + touch.min + spacing.xs;
  // Always the same, so nothing jumps when the button appears.
  const footerSpace = bottom + prominent.height + spacing.lg;
  const minor = age !== null && age < 18;
  const ctxFor = (i: number): StepCtx => ({
    profile,
    update,
    minor,
    editing,
    touched: touched.includes(climbSteps[i].key),
    touch: () => markTouched(climbSteps[i].key),
    next: () => next(i),
    pickThenNext: () => setPending(i),
    footerSpace,
  });

  const s = step < CLIMB && pending === null ? climbSteps[step] : null;
  const action = s?.go?.(ctxFor(step)) ?? null;
  const unsure = action ? null : (s?.unsure?.(ctxFor(step)) ?? null);

  return (
    <View style={styles.root}>
      <MountainBackdrop sink={sink} />
      {/* A soft sky glow at the top, the same on every question (D33). */}
      <View
        pointerEvents="none"
        style={[styles.aurora, { backgroundImage: skyGlow(colors.accent) }]}
      />

      <View style={[styles.track, { top: headerHeight }]}>
        {panes.map((i) => (
          <Pane key={i} index={i} pos={pos} width={width} active={i === step}>
            {i === CLIMB ? (
              <ClimbPane bottom={footerSpace}>
                {(wallHeight) => (
                  <ClimbWall
                    ref={wallRef}
                    progress={progress}
                    match={match}
                    breath={breath}
                    burst={burst}
                    top={top}
                    reached={reached}
                    tags={[null, ...tagFor.map((t, k) => (k < reached ? t : null)), null]}
                    height={wallHeight}
                    label={`A climber on your route, with your answers pinned beside the holds: ${answers.join(', ')}.`}
                  />
                )}
              </ClimbPane>
            ) : (
              <Question index={i} ctx={ctxFor(i)} />
            )}
          </Pane>
        ))}
      </View>

      {action || unsure || climbing ? (
        <View pointerEvents="box-none" style={styles.footer}>
          <View
            pointerEvents="none"
            // Pictures and lists run under the button, so they fade out behind it.
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundImage: `linear-gradient(0deg, ${withAlpha(colors.bg, 1)} 30%, ${withAlpha(colors.bg, 0)} 100%)`,
              },
            ]}
          />
          <View
            pointerEvents="box-none"
            style={[styles.column, styles.footerInner, { paddingBottom: bottom }]}
          >
            {action ? (
              // Solid, so it may fade. The gray one is glass, so it doesn't.
              <Animated.View
                entering={FadeInDown.duration(motion.screen)
                  .easing(EASE_OUT)
                  .reduceMotion(ReduceMotion.System)}
              >
                <Button {...action} />
              </Animated.View>
            ) : unsure ? (
              <Button {...unsure} variant="secondary" style={styles.gray} />
            ) : (
              <Button
                label="Show my report"
                variant="secondary"
                style={styles.gray}
                onPress={() => {
                  toTop();
                  go(CLIMB, REPORT);
                }}
              />
            )}
          </View>
        </View>
      ) : null}

      {reportOn ? (
        <Animated.View
          pointerEvents={step === REPORT ? 'auto' : 'none'}
          aria-hidden={step !== REPORT}
          style={[StyleSheet.absoluteFill, sheetStyle]}
        >
          {/* Hides the wall. The same mountains, so the page never changes color. */}
          <MountainBackdrop sink={sink} />
          <Report
            profile={profile}
            show={step === REPORT}
            top={headerHeight}
            bottom={insets.bottom}
            onStart={finish}
          />
        </Animated.View>
      ) : null}

      <View style={[styles.header, { paddingTop: insets.top + spacing.xs }]}>
        <BackButton onPress={back} />
        {editing || step === REPORT ? (
          <View style={styles.bar} />
        ) : (
          <ProgressBar value={(track + 1) / (CLIMB + 1)} />
        )}
        <ThemeToggle />
      </View>
      {wallOpen ? (
        // One move, full screen, over everything (D27). Tap anywhere to skip.
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.interlude,
            {
              paddingTop: insets.top + spacing.md,
              paddingBottom: insets.bottom + spacing.md,
              backgroundColor: colors.bg,
            },
            wallStyle,
          ]}
        >
          <MountainBackdrop sink={sink} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip the climbing move"
            onPress={skipWall}
            style={[styles.column, styles.fill, { paddingHorizontal: spacing.screen }]}
          >
            <Text variant="headline" color="textSecondary" style={styles.popTitle}>
              One move closer
            </Text>
            <View style={styles.fill}>
              <ClimbWall
                progress={progress}
                match={match}
                breath={breath}
                burst={burst}
                top={top}
                reached={reached}
                tags={[null, ...tagFor.map((t, k) => (k < reached ? t : null)), null]}
                height={height - insets.top - insets.bottom - spacing.md * 2 - POP_CHROME}
                label="The climber makes one move up the wall, with your answer pinned beside the hold."
              />
            </View>
            <Text variant="footnote" color="textSecondary" style={styles.popTitle}>
              Tap to skip
            </Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  );
}

// One screen on the track.
function Pane({
  index,
  pos,
  width,
  active,
  children,
}: {
  index: number;
  pos: SharedValue<number>;
  width: number;
  active: boolean;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (index - pos.get()) * width }],
  }));
  return (
    <Animated.View
      pointerEvents={active ? 'auto' : 'none'}
      aria-hidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      style={[StyleSheet.absoluteFill, style]}
    >
      <View style={[styles.column, styles.pane]}>{children}</View>
    </Animated.View>
  );
}

// One soft sky glow behind every question (D33). It used to change color per question (D32),
// which was too much; now it's the same blue throughout, so the page stays calm.
function skyGlow(accent: string) {
  return [
    `radial-gradient(80% 60% at 15% 0%, ${withAlpha(accent, 0.2)} 0%, ${withAlpha(accent, 0)} 100%)`,
    `radial-gradient(60% 50% at 100% 10%, ${withAlpha(accent, 0.12)} 0%, ${withAlpha(accent, 0)} 100%)`,
  ].join(', ');
}

function TitleBlock({ title, note, help }: { title: string; note?: string; help?: string }) {
  const { colors, scheme } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.titleBlock}>
      <View style={styles.titleRow}>
        <Text variant="title1" role="heading" aria-level={1} style={styles.titleText}>
          {title}
        </Text>
        {help ? (
          // "What does this mean?" for beginners (D26): a plain explanation, never a hint
          // toward one answer.
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="What does this question mean?"
            aria-expanded={open}
            onPress={() => {
              haptics.selection();
              setOpen((o) => !o);
            }}
            glass
            style={[styles.help, { boxShadow: liquid.lift[scheme] }]}
          >
            <GlassLayer tone={open ? 'selected' : 'clear'} />
            <Text variant="headline" style={styles.helpMark}>
              ?
            </Text>
          </PressableScale>
        ) : null}
      </View>
      {note ? <Text variant="body">{note}</Text> : null}
      {help && open ? (
        <Animated.View
          entering={FadeInDown.duration(motion.betaDotIn).reduceMotion(ReduceMotion.System)}
          style={[
            styles.helpCard,
            { backgroundColor: colors.surface, boxShadow: shadow.card[scheme] },
          ]}
          role="note"
        >
          <Icon name="bulb-outline" size="sm" tint />
          <Text variant="subhead" style={styles.helpText}>
            {help}
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

function Question({ index, ctx }: { index: number; ctx: StepCtx }) {
  const { title, note, help, fill, body } = climbSteps[index];
  return (
    <>
      <TitleBlock title={title} note={note} help={help} />
      {fill ? (
        body(ctx)
      ) : (
        <ScrollView
          // The title stays put, and nothing moves unless the answers don't fit.
          bounces={false}
          overScrollMode="never"
          keyboardShouldPersistTaps="handled"
          // Out to the screen's edges, so the cards' shadows aren't cut off.
          style={styles.bleed}
          contentContainerStyle={[styles.scroll, { paddingBottom: ctx.footerSpace }]}
        >
          {body(ctx)}
        </ScrollView>
      )}
    </>
  );
}

function ClimbPane({
  bottom,
  children,
}: {
  bottom: number;
  children: (height: number) => ReactNode;
}) {
  const [room, setRoom] = useState(0);
  return (
    <>
      <TitleBlock title={CLIMB_TITLE} />
      <View
        onLayout={(e) => setRoom(e.nativeEvent.layout.height)}
        style={[styles.fill, { marginBottom: bottom }]}
      >
        {room > 0 ? children(room) : null}
      </View>
    </>
  );
}

// How far along they are, but never how many screens there are (D20). It's honest: it only moves
// when they do, and by the same amount for every screen.
function ProgressBar({ value }: { value: number }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const fill = useDerivedValue(() => (reduced ? value : withSpring(value, spring.settle)));
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (fill.get() - 1) * width }],
  }));
  return (
    <View
      accessible
      role="progressbar"
      aria-label="Progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[styles.bar, { backgroundColor: colors.surfaceAlt }]}
    >
      {width > 0 ? (
        <Animated.View style={[styles.barFill, { backgroundColor: colors.tint }, style]} />
      ) : null}
    </View>
  );
}

const AURORA = 460; // how far the sky glow reaches down from the top

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  aurora: { position: 'absolute', left: 0, right: 0, top: 0, height: AURORA },
  fill: { flex: 1 },
  column: { width: '100%', maxWidth: layout.maxContent, alignSelf: 'center' },
  header: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.screen,
  },
  bar: {
    flex: 1,
    height: size.climbProgress,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  barFill: { flex: 1, borderRadius: radii.full },
  track: { position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  pane: { flex: 1, paddingHorizontal: spacing.screen },
  titleBlock: { gap: spacing.xxs, paddingTop: spacing.xs, paddingBottom: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  titleText: { flex: 1 },
  help: {
    width: touch.min,
    height: touch.min,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpMark: { fontWeight: '800' },
  helpCard: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    marginTop: spacing.xs,
    borderRadius: radii.tile,
    borderCurve: 'continuous',
  },
  helpText: { flex: 1 },
  bleed: { flex: 1, marginHorizontal: -spacing.screen },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.screen, paddingTop: spacing.xxs },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  footerInner: { paddingHorizontal: spacing.screen, paddingTop: spacing.lg },
  gray: { minHeight: prominent.height },
  interlude: { zIndex: 10 },
  popTitle: { textAlign: 'center', paddingVertical: spacing.xs },
});
