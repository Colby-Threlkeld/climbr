import { useEffect, useRef, useState } from 'react';
import { usePanGesture } from 'react-native-gesture-handler';
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { haptics } from '@/lib/haptics';
import { liquid } from '@/theme/tokens';

export type LensSlot = { x: number; w: number };

type Options = {
  count: number;
  index: number; // the selected option
  onPick: (i: number) => void; // a drag let go over option i
  // How much the held lens grows past the track (a tab is already tall, so it grows less).
  liftX?: number;
  liftY?: number;
};

const QUIET_MS = 350; // a drag's release can also land as a tap; ignore that tap

// One engine for every iOS 26 selection lens: the tab bar and all segmented controls
// (decision D23). It moves the lens like a drop of water:
// - Picking an option (tap or code): the edge on the side it's heading races there on a stiff
//   spring and the other edge follows on a loose one, so the lens stretches, thins, then its
//   tail snaps in with a small wobble. That's the "drip".
// - Touching the selection lifts it into a raised clear lens; dragging pulls it along with the
//   same two-edge lag, ticking at each option. Letting go drops it into the nearest option.
// Reduce Motion: the lens jumps, never stretches or lifts.
// The lens is drawn from two edges (`left`, `right`) rather than x + width, which is what lets
// the two ends move on different springs.
export function useLiquidLens({ count, index, onPick, liftX, liftY }: Options) {
  const reduced = useReducedMotion();
  const [frames, setFrames] = useState<(LensSlot | undefined)[]>([]);
  const slots = useSharedValue<LensSlot[]>([]);
  const left = useSharedValue(0);
  const right = useSharedValue(0);
  const rest = useSharedValue(0); // the width it's settling to, to measure the stretch against
  const lift = useSharedValue(0); // 0 flat in the track, 1 raised clear lens
  const startX = useSharedValue(0);
  const hover = useSharedValue(-1);
  const dragging = useSharedValue(false);
  const [held, setHeld] = useState(false); // React-side copy of `lift > 0`, for magnifiers
  const [hovered, setHovered] = useState<number | null>(null); // option under a dragged lens
  const placed = useRef(false);
  const quietUntil = useRef(0);
  const { drip } = liquid;
  const lx = liftX ?? liquid.held.scaleX;
  const ly = liftY ?? liquid.held.scaleY;

  const ready = frames.filter(Boolean).length === count;
  const target = frames[index];

  // Move to the selected option: snap the first time, drip after that.
  useEffect(() => {
    if (!target || dragging.get()) return;
    const l = target.x;
    const r = target.x + target.w;
    rest.set(target.w);
    if (!placed.current || reduced) {
      placed.current = true;
      left.set(l);
      right.set(r);
      return;
    }
    const goingRight = l > left.get();
    left.set(withSpring(l, goingRight ? drip.trail : drip.lead));
    right.set(withSpring(r, goingRight ? drip.lead : drip.trail));
  }, [target, reduced, left, right, rest, dragging, drip]);

  useEffect(() => {
    if (ready) slots.set(frames as LensSlot[]);
  }, [frames, ready, slots]);

  const setSlot = (i: number, x: number, w: number) =>
    setFrames((all) => {
      if (all[i]?.x === x && all[i]?.w === w) return all;
      const next = [...all];
      next[i] = { x, w };
      return next;
    });

  const tick = (i: number) => {
    haptics.selection();
    setHovered(i);
  };
  const pick = (i: number) => {
    quietUntil.current = Date.now() + QUIET_MS;
    setHovered(null);
    onPick(i);
  };
  const raise = (on: boolean) => setHeld(on);
  // Taps call this first: false while a drag's release is still landing.
  const tapAllowed = () => Date.now() >= quietUntil.current;

  const gesture = usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-12, 12],
    // Touching the selection lifts it at once, before any movement, as on iOS.
    onBegin: (e) => {
      'worklet';
      if (reduced) return;
      if (e.x >= left.get() && e.x <= right.get()) {
        lift.set(withSpring(1, liquid.held.press));
        scheduleOnRN(raise, true);
      }
    },
    onActivate: () => {
      'worklet';
      dragging.set(true);
      startX.set(left.get());
      hover.set(-1);
      if (!reduced) {
        lift.set(withSpring(1, liquid.held.press));
        scheduleOnRN(raise, true);
      }
    },
    onUpdate: (e) => {
      'worklet';
      const list = slots.get();
      if (!list.length) return;
      const last = list[list.length - 1];
      const w = rest.get();
      const nx = Math.min(Math.max(startX.get() + e.translationX, list[0].x), last.x + last.w - w);
      // The edge in front follows the finger tightly; the one behind lags, so a quick drag
      // pulls the drop long and a slow one barely stretches it.
      const forward = e.velocityX >= 0;
      if (reduced) {
        left.set(nx);
        right.set(nx + w);
      } else {
        left.set(withSpring(nx, forward ? drip.dragTrail : drip.dragLead));
        right.set(withSpring(nx + w, forward ? drip.dragLead : drip.dragTrail));
      }
      const mid = nx + w / 2;
      let near = 0;
      for (let i = 1; i < list.length; i++) {
        if (
          Math.abs(list[i].x + list[i].w / 2 - mid) <
          Math.abs(list[near].x + list[near].w / 2 - mid)
        )
          near = i;
      }
      if (near !== hover.get()) {
        hover.set(near);
        rest.set(list[near].w);
        scheduleOnRN(tick, near);
      }
    },
    onDeactivate: () => {
      'worklet';
      dragging.set(false);
      const list = slots.get();
      const i = hover.get();
      if (i < 0 || !list[i]) return;
      const l = list[i].x;
      const r = l + list[i].w;
      const goingRight = l > left.get();
      left.set(reduced ? l : withSpring(l, goingRight ? drip.trail : drip.lead));
      right.set(reduced ? r : withSpring(r, goingRight ? drip.lead : drip.trail));
      scheduleOnRN(pick, i);
    },
    // Every touch ends here, moved or not: the lens drops back in with a bounce.
    onFinalize: () => {
      'worklet';
      dragging.set(false);
      lift.set(
        withSpring(0, liquid.held.release, (finished) => {
          if (finished) scheduleOnRN(raise, false);
        }),
      );
    },
  });

  // Width comes from the two edges. Height gives back what the width gained (a drop keeps
  // its volume), and the whole lens swells while held.
  const lensStyle = useAnimatedStyle(() => {
    const w = Math.max(right.get() - left.get(), 0);
    const extra = rest.get() > 0 ? Math.max(w / rest.get() - 1, 0) : 0;
    const l = lift.get();
    const sy = Math.max(1 - extra * drip.squash, drip.minScaleY) * (1 + (ly - 1) * l);
    return {
      width: w,
      zIndex: l > 0.01 ? 2 : 0,
      transform: [{ translateX: left.get() }, { scaleX: 1 + (lx - 1) * l }, { scaleY: sy }],
    };
  });

  return {
    gesture,
    setSlot,
    lensStyle,
    lift,
    left,
    right,
    ready,
    held,
    hovered,
    tapAllowed,
  };
}

export type LiquidLensEngine = ReturnType<typeof useLiquidLens> & { lift: SharedValue<number> };
