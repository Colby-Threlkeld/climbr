import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Icon, PressableScale, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { borderWidth, motion, radii, spacing, withAlpha } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { Figure, FIGURE_W } from '../Figure';
import { FIGURE_HEIGHT } from '../stand';

const STEPS = [1, 2, 3, 4] as const; // 4 means "4 or more"
type Days = (typeof STEPS)[number];

// Illustration sizes (px, or shares of the space).
const CLIMBER = { min: 92, max: 148 };
const CLIMBER_W = FIGURE_W / FIGURE_HEIGHT; // its width as a share of its height
const GROUND = 0.8; // the spot they start on, compared with a step's width
const HOP = 34;
const SHADE = 0.07; // how much bluer each step is than the one below
const SHORTEST = 320;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

// Days a week: a staircase. Tap anywhere in a step's column, and the climber hops up onto it.
export function DaySteps({ value, onPick }: { value: Days | null; onPick: (days: Days) => void }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const gap = spacing.xxs;
  const stepW = (box.w - gap * STEPS.length) / (STEPS.length + GROUND);
  const climber = Math.min(CLIMBER.max, Math.max(CLIMBER.min, box.h * 0.26));
  const rise = (box.h - climber) / STEPS.length;

  // Where the climber stands: 0 is the ground, then one for each step.
  const step = useSharedValue(value ?? 0);
  const lift = useSharedValue(0);
  useEffect(() => {
    const to = value ?? 0;
    if (step.get() === to) return;
    if (reduced) {
      step.set(to);
      return;
    }
    const half = motion.sheet / 2;
    step.set(withTiming(to, { duration: motion.sheet, easing: EASE_IN_OUT }));
    lift.set(
      withSequence(
        withTiming(HOP, { duration: half, easing: EASE_OUT }),
        withTiming(0, { duration: half, easing: EASE_IN_OUT }),
      ),
    );
  }, [value, reduced, step, lift]);
  const hop = useAnimatedStyle(() => {
    const at = step.get();
    const ground = (stepW * GROUND) / 2;
    const first = stepW * GROUND + gap + stepW / 2;
    const x = at < 1 ? ground + (first - ground) * at : first + (at - 1) * (stepW + gap);
    return {
      transform: [
        { translateX: x - (climber * CLIMBER_W) / 2 },
        { translateY: -at * rise - lift.get() },
      ],
    };
  });

  return (
    <View
      role="radiogroup"
      aria-label="Days a week"
      onLayout={(e) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
      }}
      style={[styles.stairs, { gap }]}
    >
      <View style={{ width: Math.max(stepW * GROUND, 0) }} />
      {STEPS.map((days) => {
        const on = value === days;
        return (
          <PressableScale
            key={days}
            accessibilityRole="radio"
            aria-checked={on}
            accessibilityLabel={
              days === 4 ? '4 or more days a week' : `${days} ${days === 1 ? 'day' : 'days'} a week`
            }
            onPress={() => {
              haptics.selection();
              onPick(days);
            }}
            hoverWash={false}
            pressScale={1} // a step the climber stands on can't shrink
            style={styles.column}
          >
            {({ pressed, hovered }) => (
              <View
                style={[
                  styles.step,
                  { height: Math.max(rise * days, 0), backgroundColor: colors.surface },
                ]}
              >
                {/* Each step is a little bluer than the last, so the stairs stand out from the sky. */}
                <View
                  style={[
                    styles.face,
                    {
                      backgroundColor: withAlpha(colors.tint, SHADE * days),
                      borderColor: colors.tint,
                      borderWidth: borderWidth.thick,
                    },
                  ]}
                />
                {on ? (
                  <View style={[styles.face, { backgroundColor: colors.accent }]} />
                ) : pressed || hovered ? (
                  <View style={[styles.face, { backgroundColor: colors.hairline }]} />
                ) : null}
                <Text variant="bigNumber" dense color={on ? 'onAccent' : 'textPrimary'}>
                  {days === 4 ? '4+' : days}
                </Text>
                {on && days > 1 ? (
                  <Icon name="checkmark-circle" size="md" color={colors.onAccent} />
                ) : null}
              </View>
            )}
          </PressableScale>
        );
      })}
      {box.h > 0 ? (
        <Animated.View pointerEvents="none" style={[styles.climber, hop]}>
          <Figure height={climber} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stairs: { flexGrow: 1, minHeight: SHORTEST, flexDirection: 'row' },
  column: { flex: 1, justifyContent: 'flex-end', borderRadius: radii.control },
  step: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderRadius: radii.control,
    overflow: 'hidden',
  },
  face: { ...StyleSheet.absoluteFill, borderRadius: radii.control },
  climber: { position: 'absolute', left: 0, bottom: 0 },
});
