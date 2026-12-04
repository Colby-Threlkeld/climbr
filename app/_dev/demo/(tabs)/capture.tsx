import { router, useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePinchGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  cubicBezier,
  Easing,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import {
  Button,
  Card,
  Icon,
  GlassLayer,
  Material,
  PressableScale,
  SegmentedControl,
  Text,
  useToast,
} from '@/components/ui';
import {
  MAX_RECORD_S,
  MIN_RECORD_S,
  nearestStop,
  nextTimer,
  pinchZoom,
  ZOOM_STOPS,
  type Mode,
} from '@/dev/demo/camera';
import { useDemo } from '@/dev/demo/DemoContext';
import { formatTimestamp } from '@/dev/demo/format';
import { GymPicker } from '@/dev/demo/GymPicker';
import { PhotoCrop } from '@/dev/demo/PhotoCrop';
import { ThemeToggle } from '@/dev/demo/ThemeToggle';
import { haptics } from '@/lib/haptics';
import {
  borderWidth,
  brand,
  layout,
  liquid,
  motion,
  overlay,
  radii,
  shadow,
  size,
  spacing,
  spring,
  tileColors,
  touch,
  withAlpha,
} from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type Phase =
  | { name: 'idle' }
  | { name: 'taken' } // the photo's shutter just fired
  | { name: 'countdown'; left: number }
  | { name: 'recording'; seconds: number };

const IDLE: Phase = { name: 'idle' };
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Illustration sizes (px).
const RING = { r: (touch.capture + spacing.sm) / 2, line: 4 };
const RING_BOX = (RING.r + RING.line) * 2;
const RING_LENGTH = 2 * Math.PI * RING.r;
const UNSEEN = 1; // too small to see, but screen readers still find it

// Capture tab (screens 8 and 11). Redesigned Dec 2026 after the iPhone camera, Halide and
// Instagram: the picture sits in a rounded frame, with the gym above it and the controls below
// it, so nothing important is ever laid over a busy wall. The page follows the mode (D24): in
// light mode it's the app's light page with the viewfinder as a raised card, so the light glass
// controls sit on what they were designed for. (It used to be ink in both modes, which left
// light-mode glass looking washed out.) The mode switch
// names what you'll get ("Read a route" / "Review a climb"), and the buttons either side of the
// shutter are the same size: your library on the left, the timer on the right. The picture is the sample wall, and
// nothing is recorded. The real camera arrives in steps 28 and 33.
export default function Capture() {
  const { colors, scheme } = useTheme();
  const { profile, age } = useDemo();
  const toast = useToast();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ mode?: string }>();
  // In the URL, so Home's two shortcuts can each open the right camera, however it was left.
  const mode: Mode = params.mode === 'video' ? 'video' : 'photo';
  const [phase, setPhase] = useState<Phase>(IDLE);
  const [timer, setTimer] = useState(0);
  const [picking, setPicking] = useState(false);
  // Rule 9: under-18s can't upload until a guardian says yes (server-enforced in the real app).
  const locked = age !== null && age < 18;
  const busy = phase.name !== 'idle';
  const recording = phase.name === 'recording';
  // Also used while the tab bar is hidden, so the stop button never moves.
  const controlsBottom = size.tabBar + Math.max(insets.bottom, spacing.sm) + spacing.md;

  // Leaving the screen stops everything, so nothing carries on out of sight.
  useFocusEffect(useCallback(() => () => setPhase(IDLE), []));

  // While it's counting down or recording, the tab bar is hidden, so a stray tap can't end it.
  useEffect(() => {
    navigation.setOptions({ tabBarStyle: busy ? { display: 'none' } : undefined });
  }, [navigation, busy]);

  const flash = useSharedValue(0);
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.get() }));
  const openResult = useCallback((seconds?: number) => {
    router.push(
      seconds === undefined ? '/_dev/demo/route/holds' : `/_dev/demo/review/trim?length=${seconds}`,
    );
  }, []);

  const begin = useCallback(() => {
    haptics.tap();
    if (mode === 'video') return setPhase({ name: 'recording', seconds: 0 });
    // One soft blink, like a shutter. Opacity only, so it's fine with Reduce Motion.
    const blink = { reduceMotion: ReduceMotion.Never };
    flash.set(
      withSequence(
        withTiming(0.85, { duration: 60, ...blink }),
        withTiming(0, { duration: motion.betaDotIn, ...blink }),
      ),
    );
    setPhase({ name: 'taken' });
  }, [mode, flash]);

  const stop = useCallback(
    (seconds: number) => {
      setPhase(IDLE);
      if (seconds < MIN_RECORD_S) {
        toast({ message: `That was too short. Film for at least ${MIN_RECORD_S} seconds.` });
      } else openResult(seconds);
    },
    [openResult, toast],
  );

  // One tick at a time. The clock is read each time, so a busy phone can't make it run slow.
  const startedAt = useRef(0);
  useEffect(() => {
    if (phase.name === 'taken') {
      const t = setTimeout(() => openResult(), motion.screen);
      return () => clearTimeout(t);
    }
    if (phase.name === 'countdown') {
      const t = setTimeout(() => {
        if (phase.left <= 1) begin();
        else setPhase({ name: 'countdown', left: phase.left - 1 });
      }, 1000);
      return () => clearTimeout(t);
    }
    if (phase.name === 'recording') {
      if (phase.seconds === 0) startedAt.current = Date.now();
      const next = startedAt.current + (phase.seconds + 1) * 1000;
      const t = setTimeout(
        () => {
          const seconds = Math.floor((Date.now() - startedAt.current) / 1000);
          if (seconds >= MAX_RECORD_S) stop(MAX_RECORD_S);
          else setPhase({ name: 'recording', seconds: Math.max(seconds, phase.seconds + 1) });
        },
        Math.max(next - Date.now(), 0),
      );
      return () => clearTimeout(t);
    }
  }, [phase, begin, stop, openResult]);

  const press = () => {
    if (phase.name === 'taken') return;
    if (phase.name === 'recording') {
      haptics.tap();
      stop(phase.seconds);
    } else if (phase.name === 'countdown') setPhase(IDLE);
    else if (timer) setPhase({ name: 'countdown', left: timer });
    else begin();
  };
  const shutterLabel =
    phase.name === 'recording'
      ? 'Stop recording'
      : phase.name === 'countdown'
        ? 'Cancel timer'
        : mode === 'photo'
          ? 'Take photo'
          : 'Start recording';

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + spacing.xs, backgroundColor: colors.bg }]}
    >
      {/* The picture is the page, so its heading is only for screen readers. */}
      <Text role="heading" aria-level={1} style={styles.hidden}>
        Capture
      </Text>

      {/* Top bar: where you are, above the picture, never over it. */}
      <View style={[styles.top, styles.column]}>
        {recording ? (
          <View style={styles.rec} accessible role="timer" aria-label="Recording">
            <View style={styles.recDot} />
            <Text variant="numeric" dense style={styles.white}>
              {formatTimestamp(phase.seconds)}
            </Text>
          </View>
        ) : (
          <>
            <Button
              label={profile.gym ?? 'Pick a gym'}
              accessibilityLabel={`Gym: ${profile.gym ?? 'not set'}`}
              icon="chevron-down"
              variant="glass"
              disabled={busy}
              onPress={() => setPicking(true)}
              style={styles.gym}
            />
            <ThemeToggle />
          </>
        )}
      </View>

      {/* The viewfinder: a framed window, like Halide or the iPhone's 4:3 camera, so the
          controls get their own space instead of floating over a busy wall. */}
      <View style={[styles.column, styles.finderBox]}>
        <Viewfinder
          cardShadow={shadow.card[scheme]}
          squeeze={phase.name === 'taken'}
          flashStyle={flashStyle}
        >
          <FramingGuide />
          {/* Always on screen: this isn't their camera, and nothing is saved. */}
          <View pointerEvents="none" style={styles.finderTop}>
            <Material variant="regular" style={styles.tip}>
              <Text variant="caption" dense>
                Sample wall
              </Text>
            </Material>
          </View>
          {phase.name === 'countdown' ? (
            <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center]}>
              <Material variant="regular" style={styles.count}>
                <Text variant="hero" dense role="timer" aria-live="assertive">
                  {phase.left}
                </Text>
              </Material>
            </View>
          ) : null}
        </Viewfinder>
      </View>

      <View style={[styles.column, styles.bottom, { paddingBottom: controlsBottom - spacing.md }]}>
        {locked ? (
          <Card style={styles.notice}>
            <Text variant="headline">Waiting for your guardian</Text>
            <Text variant="subhead" color="textSecondary">
              Uploads unlock once they confirm the email we sent.
            </Text>
          </Card>
        ) : busy ? null : (
          <View style={styles.modeBlock}>
            <View style={styles.modes}>
              <SegmentedControl
                accessibilityLabel="Capture type"
                options={[
                  { value: 'photo', label: 'Read a route' },
                  { value: 'video', label: 'Review a climb' },
                ]}
                value={mode}
                onChange={(next) => router.setParams({ mode: next })}
              />
            </View>
            {/* What you'll get back, and the one tip that matters for it. */}
            <Text
              variant="footnote"
              color="textSecondary"
              style={styles.modeNote}
              numberOfLines={1}
            >
              {mode === 'photo'
                ? 'Fit the whole problem in, floor included.'
                : 'Prop your phone 3–5 m back. Film only yourself.'}
            </Text>
          </View>
        )}

        <View style={styles.controls}>
          <View style={styles.side}>
            {busy ? null : (
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={mode === 'photo' ? 'Choose a photo' : 'Choose a video'}
                disabled={locked}
                aria-disabled={locked}
                onPress={() => (mode === 'photo' ? openResult() : openResult(SAMPLE_S))}
                style={[
                  styles.library,
                  { borderColor: colors.surface, boxShadow: liquid.lift[scheme] },
                ]}
              >
                {/* Your last picture, like every camera app: the way into the library. */}
                <PhotoCrop crop={LIBRARY_CROP} width={SIDE} height={SIDE} />
              </PressableScale>
            )}
          </View>
          <Shutter
            mode={mode}
            recording={recording}
            locked={locked}
            label={shutterLabel}
            onPress={press}
          />
          <View style={styles.side}>
            {busy ? null : (
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={timer ? `Timer: ${timer} seconds` : 'Timer: off'}
                accessibilityHint="Changes the timer"
                disabled={locked}
                aria-disabled={locked}
                glass
                onPress={() => {
                  haptics.selection();
                  setTimer(nextTimer(timer));
                }}
                style={styles.round}
              >
                <GlassLayer tone={timer ? 'selected' : 'clear'} />
                <Icon name="timer-outline" size="md" />
                {timer ? (
                  <View style={[styles.timerBadge, { backgroundColor: tileColors.blue }]}>
                    <Text variant="caption" dense style={styles.timerText}>
                      {timer}s
                    </Text>
                  </View>
                ) : null}
              </PressableScale>
            )}
          </View>
        </View>
      </View>

      <GymPicker visible={picking} onClose={() => setPicking(false)} />
    </View>
  );
}

const SAMPLE_S = 34; // how long the sample clip is
const SIDE = 52; // px: the library and timer buttons either side of the shutter
const LIBRARY_CROP = { x: 0.6, y: 0.4, zoom: 2.2 };
// Points the camera at the yellow problem. Centered, a phone's tall screen cuts it off.
const AIM = { x: 0.31, y: 0.5, zoom: 1 };

// The picture, in its frame. Pinch to zoom, or use the buttons, for anyone who can't pinch.
function Viewfinder({
  squeeze,
  flashStyle,
  cardShadow,
  children,
}: {
  cardShadow: string;
  squeeze: boolean;
  flashStyle: ReturnType<typeof useAnimatedStyle>;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const zoom = useSharedValue(1);
  const from = useSharedValue(1);
  const [stopAt, setStopAt] = useState<(typeof ZOOM_STOPS)[number]>(1);
  const settle = (z: number) => setStopAt(nearestStop(z));
  const pinch = usePinchGesture({
    onActivate: () => {
      'worklet';
      from.set(zoom.get());
    },
    onUpdate: (e) => {
      'worklet';
      zoom.set(pinchZoom(from.get(), e.scale));
    },
    onDeactivate: () => {
      'worklet';
      scheduleOnRN(settle, zoom.get());
    },
  });
  const picture = useAnimatedStyle(() => ({ transform: [{ scale: zoom.get() }] }));

  return (
    <View
      style={[styles.finder, { boxShadow: cardShadow }]}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setBox((b) => (b.w === width && b.h === height ? b : { w: width, h: height }));
      }}
    >
      <GestureDetector gesture={pinch}>
        <View
          accessible
          role="img"
          aria-label={`Camera preview (a sample wall), zoomed to ${stopAt}×`}
          style={StyleSheet.absoluteFill}
        >
          {box.w ? (
            <Animated.View style={[StyleSheet.absoluteFill, picture]}>
              <PhotoCrop crop={AIM} width={box.w} height={box.h} />
            </Animated.View>
          ) : null}
        </View>
      </GestureDetector>
      {/* The frame closes in as the photo is taken: it's caught what was inside. */}
      <Animated.View
        pointerEvents="box-none"
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{ scale: squeeze && !reduced ? 0.96 : 1 }],
            transitionProperty: 'transform',
            transitionDuration: motion.betaDotIn,
            transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
          },
        ]}
      >
        {children}
      </Animated.View>
      {/* Zoom, along the bottom of the frame like the iPhone's. */}
      <View role="radiogroup" aria-label="Zoom" style={styles.zoom}>
        <Material variant="thin" style={[StyleSheet.absoluteFill, styles.zoomTrack]} />
        {ZOOM_STOPS.map((z) => {
          const on = z === stopAt;
          return (
            <PressableScale
              key={z}
              accessibilityRole="radio"
              aria-checked={on}
              accessibilityLabel={`Zoom ${z}×`}
              glass
              onPress={() => {
                haptics.selection();
                setStopAt(z);
                zoom.set(reduced ? z : withSpring(z, spring.settle));
              }}
              style={styles.zoomStop}
            >
              {on ? <GlassLayer tone="lens" /> : null}
              <Text variant="footnote" dense style={on ? styles.bold : null}>
                {z}×
              </Text>
            </PressableScale>
          );
        })}
      </View>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.flash, flashStyle]}
      />
    </View>
  );
}

// The 76 pt button (C5): a glass ring around a blue core. For video the core turns into a
// rounded square while recording, and the ring around it fills up toward the time limit.
function Shutter({
  mode,
  recording,
  locked,
  label,
  onPress,
}: {
  mode: Mode;
  recording: boolean;
  locked: boolean;
  label: string;
  onPress: () => void;
}) {
  const { colors, scheme } = useTheme();
  const reduced = useReducedMotion();
  const used = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(used);
    used.set(0);
    if (!recording) return;
    used.set(
      withTiming(1, {
        duration: MAX_RECORD_S * 1000,
        easing: Easing.linear,
        reduceMotion: ReduceMotion.Never, // it shows time passing, it isn't decoration
      }),
    );
  }, [recording, used]);
  const ring = useAnimatedProps(() => ({ strokeDashoffset: RING_LENGTH * (1 - used.get()) }));
  const core = locked ? colors.surfaceAlt : mode === 'video' ? tileColors.red : colors.accent;

  return (
    <View style={styles.shutterBox}>
      {recording ? (
        <View pointerEvents="none" style={styles.ring}>
          <Svg width={RING_BOX} height={RING_BOX}>
            <AnimatedCircle
              animatedProps={ring}
              cx={RING_BOX / 2}
              cy={RING_BOX / 2}
              r={RING.r}
              fill="none"
              stroke={colors.tint}
              strokeWidth={RING.line}
              strokeDasharray={RING_LENGTH}
              strokeLinecap="round"
              transform={`rotate(-90 ${RING_BOX / 2} ${RING_BOX / 2})`}
            />
          </Svg>
        </View>
      ) : null}
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={locked}
        aria-disabled={locked}
        onPress={onPress}
        glass
        style={[styles.shutter, !locked && { boxShadow: liquid.lift[scheme] }]}
      >
        <GlassLayer />
        <Animated.View
          style={[
            styles.core,
            {
              backgroundColor: core,
              borderRadius: recording ? CORE * 0.32 : CORE / 2,
              transform: [{ scale: recording ? 0.5 : 1 }],
              transitionProperty: ['transform', 'borderRadius', 'backgroundColor'],
              transitionDuration: reduced ? 0 : motion.betaDotIn,
              transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
            },
          ]}
        />
      </PressableScale>
    </View>
  );
}

const CORE = touch.capture - spacing.md;

// Corner brackets: where the problem should sit. White with an ink halo, like every overlay.
function FramingGuide() {
  return (
    <View pointerEvents="none" aria-hidden style={styles.frame}>
      <View style={[styles.corner, styles.tl]} />
      <View style={[styles.corner, styles.tr]} />
      <View style={[styles.corner, styles.bl]} />
      <View style={[styles.corner, styles.br]} />
    </View>
  );
}

const line = size.sequenceLine;
const shade = (alpha: number) => withAlpha(brand.ink, alpha);
const MODES_MAX = 360; // the photo/video switch stops widening here
const ZOOM_PAD = 3; // the zoom pill hugs its stops

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden', gap: spacing.sm },
  flash: { backgroundColor: brand.white },
  center: { alignItems: 'center', justifyContent: 'center' },
  hidden: { position: 'absolute', width: UNSEEN, height: UNSEEN, overflow: 'hidden' },
  white: { color: brand.white },
  bold: { fontWeight: '700' },
  // Centered on wide screens, with the controls close together.
  column: {
    width: '100%',
    maxWidth: layout.maxContent,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.sm,
  },
  top: {
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  gym: { flexShrink: 1 },
  finderBox: { flex: 1 },
  finder: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: radii.sheet,
    borderCurve: 'continuous',
    backgroundColor: shade(1),
  },
  finderTop: { position: 'absolute', top: spacing.sm, left: 0, right: 0, alignItems: 'center' },
  rec: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    backgroundColor: tileColors.red,
  },
  recDot: {
    width: size.jointDot,
    height: size.jointDot,
    borderRadius: radii.full,
    backgroundColor: brand.white,
  },
  count: {
    width: touch.capture * 2,
    height: touch.capture * 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
  },
  bottom: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xs },
  notice: { alignSelf: 'stretch', gap: spacing.xxs },
  tip: {
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  modeBlock: { alignSelf: 'stretch', alignItems: 'center', gap: spacing.xs },
  modes: { alignSelf: 'stretch', maxWidth: MODES_MAX, width: '100%' },
  modeNote: { textAlign: 'center' },
  controls: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  // Both side buttons are the same size and sit on the same line as the shutter's middle.
  side: { width: SIDE + spacing.sm, alignItems: 'center' },
  library: {
    width: SIDE,
    height: SIDE,
    overflow: 'hidden',
    borderRadius: radii.control,
    borderCurve: 'continuous',
    borderWidth: borderWidth.thick,
  },
  round: {
    width: SIDE,
    height: SIDE,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerBadge: {
    position: 'absolute',
    top: -4,
    right: -6,
    paddingHorizontal: size.countBadge.pad,
    borderRadius: radii.full,
  },
  timerText: { color: brand.white, fontWeight: '700' },
  shutterBox: {
    width: RING_BOX,
    height: RING_BOX,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: { position: 'absolute', top: 0, left: 0 },
  shutter: {
    width: touch.capture,
    height: touch.capture,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  core: { width: CORE, height: CORE },
  zoom: {
    position: 'absolute',
    bottom: spacing.sm,
    alignSelf: 'center',
    flexDirection: 'row',
    padding: ZOOM_PAD,
    gap: spacing.hair,
    borderRadius: radii.full,
  },
  zoomTrack: { borderRadius: radii.full },
  zoomStop: {
    width: touch.min - 6,
    height: touch.min - 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
  },
  frame: {
    position: 'absolute',
    top: spacing.xxl + spacing.md,
    bottom: spacing.xxl + spacing.xl,
    left: spacing.lg,
    right: spacing.lg,
  },
  corner: {
    position: 'absolute',
    width: touch.min,
    height: touch.min,
    borderColor: overlay.holdOutline.color,
  },
  tl: {
    top: 0,
    left: 0,
    borderTopWidth: line,
    borderLeftWidth: line,
    borderTopLeftRadius: radii.control,
  },
  tr: {
    top: 0,
    right: 0,
    borderTopWidth: line,
    borderRightWidth: line,
    borderTopRightRadius: radii.control,
  },
  bl: {
    bottom: 0,
    left: 0,
    borderBottomWidth: line,
    borderLeftWidth: line,
    borderBottomLeftRadius: radii.control,
  },
  br: {
    bottom: 0,
    right: 0,
    borderBottomWidth: line,
    borderRightWidth: line,
    borderBottomRightRadius: radii.control,
  },
});
