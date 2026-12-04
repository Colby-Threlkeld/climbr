import { router } from 'expo-router';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  StyleSheet,
  useWindowDimensions,
  View,
  type HostInstance,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { MountainBackdrop } from '@/components/scenery/MountainBackdrop';
import { haptics } from '@/lib/haptics';
import { borderWidth, motion } from '@/theme/tokens';

import { Climber } from './Climber';
import { ChalkBurst, wallAnchor } from './ClimbWall';
import { fallOffset, panLeft, tumble } from './fall';
import { HIP_BELOW, STEP } from './pose';

// "Start climbing": the wall dissolves, the climber falls, and the camera pans down into Home.
//
// This lives above the navigator, because the climber has to outlive the onboarding screen:
//   1. cover - a copy of the page's mountains fades in over onboarding, with the climber on top.
//              Only the wall, text and buttons seem to fade. (Fading those directly would break
//              iOS glass, which can't be faded.)
//   2. enter - Home replaces onboarding, hidden behind the cover. The climber hangs still, so a
//              slow load doesn't show. The fall waits for Home instead of a guessed delay.
//   3. fall  - the cover goes away (Home starts one screen down, with the same mountains, so you
//              can't see the swap) and one clock drives the climber, camera and mountains.
// With Reduce Motion it's only a cross-fade: no climber, pan or fall.

type Phase = 'idle' | 'cover' | 'enter' | 'fall';

export type ClimbScene = {
  progress: SharedValue<number>;
  match: SharedValue<number>;
  breath: SharedValue<number>;
  sink: SharedValue<number>;
  top: number;
  reduced: boolean;
};
type Scene = ClimbScene & { x: number; y: number; anchor: number };

type FinaleContext = {
  // 1 = settled on Home, which is also its normal value. See fall.ts.
  clock: SharedValue<number>;
  active: boolean;
  start: (wall: RefObject<HostInstance | null>, scene: ClimbScene) => void;
  arrived: () => void;
  cancel: () => void;
};

const Context = createContext<FinaleContext | null>(null);

export function useFinale() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('useFinale must be used inside <FinaleProvider>');
  return ctx;
}

const HOME = '/_dev/demo/home';
const HOME_TIMEOUT = 1500; // carry on anyway if Home never reports in, so nobody gets stuck
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
// Fades still run with Reduce Motion on: opacity is what explains the change.
const FADE = {
  duration: motion.finaleFade,
  easing: EASE_OUT,
  reduceMotion: ReduceMotion.Never,
};

export function FinaleProvider({ children }: { children: ReactNode }) {
  const root = useRef<HostInstance>(null);
  const phase = useRef<Phase>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [scene, setScene] = useState<Scene | null>(null);
  const [blocking, setBlocking] = useState(false);

  const cover = useSharedValue(0);
  const slip = useSharedValue(0);
  const clock = useSharedValue(1);
  const puff = useSharedValue(0);

  const done = useCallback(() => {
    phase.current = 'idle';
    setScene(null);
  }, []);

  const arrived = useCallback(() => {
    if (phase.current !== 'enter') return;
    phase.current = 'fall';
    if (timer.current) clearTimeout(timer.current);
    const reduced = scene?.reduced ?? true;
    // Two frames, so Home has really been painted before the cover goes.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setBlocking(false); // Home can be tapped as soon as you can see it
        if (reduced) {
          cover.set(
            withTiming(0, FADE, () => {
              scheduleOnRN(done);
            }),
          );
          return;
        }
        cover.set(0);
        slip.set(
          withTiming(1, { duration: motion.finaleSlip, easing: Easing.linear }), // eased in fallPose
        );
        // The drop starts before the slip ends, so it looks like one movement.
        const letGo = motion.finaleSlip * 0.6;
        puff.set(
          withDelay(letGo, withTiming(1, { duration: motion.avatarMove, easing: EASE_OUT })),
        );
        clock.set(
          withDelay(
            letGo,
            withTiming(1, { duration: motion.finaleFall, easing: Easing.linear }, () => {
              scheduleOnRN(done);
            }),
          ),
        );
        timer.current = setTimeout(haptics.heavy, letGo); // felt as the hands let go (D35)
      }),
    );
  }, [scene, cover, slip, clock, puff, done]);

  const enter = useCallback(() => {
    if (phase.current !== 'cover') return;
    phase.current = 'enter';
    if (!scene?.reduced) clock.set(0); // Home's first frame is already one screen down
    router.replace(HOME);
    timer.current = setTimeout(arrived, HOME_TIMEOUT);
  }, [scene, clock, arrived]);

  // Starts once the overlay is mounted, so the climber's copy is in place before anything fades.
  useEffect(() => {
    if (!scene) return;
    cover.set(
      withTiming(1, FADE, (finished) => {
        if (finished) scheduleOnRN(enter);
      }),
    );
  }, [scene, cover, enter]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const start = useCallback(
    (wall: RefObject<HostInstance | null>, climb: ClimbScene) => {
      if (phase.current !== 'idle') return; // a second tap does nothing
      if (!wall.current || !root.current) {
        router.replace(HOME);
        return;
      }
      phase.current = 'cover';
      setBlocking(true);
      cover.set(0);
      slip.set(0);
      puff.set(0);
      const frame = root.current;
      wall.current.measureInWindow((x, y, width, height) => {
        frame.measureInWindow((rootX, rootY) => {
          if (phase.current !== 'cover') return;
          // The wall's scene sits just inside its ink edge (styles.scene in ClimbWall).
          setScene({
            ...climb,
            x: x - rootX + borderWidth.thick + width / 2,
            y: y - rootY + borderWidth.thick,
            anchor: wallAnchor(height),
          });
        });
      });
    },
    [cover, slip, puff],
  );

  // Onboarding closed (Back) while the wall was still fading: stay where the user went.
  const cancel = useCallback(() => {
    if (phase.current !== 'cover') return;
    phase.current = 'idle';
    setBlocking(false);
    setScene(null);
  }, []);

  const active = scene !== null;
  const value = useMemo(
    () => ({ clock, active, start, arrived, cancel }),
    [clock, active, start, arrived, cancel],
  );

  return (
    <Context value={value}>
      {/* Web: a double tap on the button would select text, and Home would arrive highlighted. */}
      <View style={[styles.root, (blocking || active) && styles.noSelect]}>
        {children}
        <View
          ref={root}
          collapsable={false} // Android removes empty views, and this one gets measured
          aria-hidden
          pointerEvents={blocking ? 'auto' : 'none'}
          style={[StyleSheet.absoluteFill, styles.clip, styles.noSelect]}
        >
          {scene ? (
            <Overlay scene={scene} cover={cover} slip={slip} clock={clock} puff={puff} />
          ) : null}
        </View>
      </View>
    </Context>
  );
}

function Overlay({
  scene: { progress, match, breath, sink, top, reduced, x, y, anchor },
  cover,
  slip,
  clock,
  puff,
}: {
  scene: Scene;
  cover: SharedValue<number>;
  slip: SharedValue<number>;
  clock: SharedValue<number>;
  puff: SharedValue<number>;
}) {
  const { height } = useWindowDimensions();
  const fall = useMemo(() => ({ slip, clock }), [slip, clock]);
  // `clock` rests at 1 until Home is entered, so only use it once the climber has let go.
  // A derived value, not a helper function: useAnimatedStyle only watches the shared values it
  // uses directly, so ones read inside a helper would never move the climber.
  const now = useDerivedValue(() => (slip.get() === 0 ? 0 : clock.get()));

  const coverStyle = useAnimatedStyle(() => ({ opacity: cover.get() }));
  // The climber turns around their hips, which are at this height whenever they're on a hold.
  const hips = anchor + HIP_BELOW;
  const climberStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: fallOffset(now.get()) * height + hips },
      { rotate: `${tumble(now.get())}rad` },
      { translateY: progress.get() * STEP - hips },
    ],
  }));
  // The chalk stays where the hands let go, so the camera leaves it behind.
  const puffStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: top * STEP - (1 - panLeft(now.get())) * height }],
  }));

  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, coverStyle]}>
        <MountainBackdrop sink={sink} />
      </Animated.View>
      {reduced ? null : (
        <>
          <Animated.View style={[styles.origin, { left: x, top: y }, puffStyle]}>
            <ChalkBurst burst={puff} anchor={anchor} top={top} />
          </Animated.View>
          <Animated.View style={[styles.origin, { left: x, top: y }, climberStyle]}>
            <Climber
              progress={progress}
              match={match}
              breath={breath}
              fall={fall}
              top={top}
              anchor={anchor}
            />
          </Animated.View>
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  clip: { overflow: 'hidden' },
  // React Native only types this for text, but on web it works on any view.
  noSelect: { userSelect: 'none' } as ViewStyle,
  origin: { position: 'absolute', width: 0, height: 0 },
});
