import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  withSpring,
} from 'react-native-reanimated';

import {
  Chip,
  Icon,
  PanelLayer,
  PressableScale,
  SearchField,
  Text,
  type IconName,
  type PressableScaleProps,
} from '@/components/ui';
import type { Gym } from '@/dev/demo/data';
import { GymLogo } from '@/dev/demo/GymLogo';
import { haptics } from '@/lib/haptics';
import {
  borderWidth,
  motion,
  radii,
  shadow,
  spacing,
  spring,
  touch,
  type,
  withAlpha,
} from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { HAND, shoes, styleArt, type Art } from './art';
import { Drawing, HandDrawing } from './Drawing';

// Every picture answer is a real radio or checkbox: the drawing is decoration, and the words are
// always there. A pick is never shown by color alone (a check, a pin, a circle or a print).

type Role = 'radio' | 'checkbox';

// How a mark (check, pin, pen circle, print) arrives. Opacity only, so it's fine with Reduce Motion.
const markIn = FadeIn.duration(motion.betaDotIn).reduceMotion(ReduceMotion.Never);

function Choice({
  role,
  on,
  onPress,
  ...rest
}: Omit<PressableScaleProps, 'role' | 'onPress'> & {
  role: Role;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityRole={role}
      aria-checked={on}
      aria-disabled={!!rest.disabled}
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      {...rest}
    />
  );
}

// A solid answer box (D19). Picked: a blue edge and a check, so it's never color alone.
export function SolidChoice({
  style,
  children,
  ...rest
}: {
  role: Role;
  on: boolean;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <Choice {...rest} style={[styles.solid, style]}>
      <PanelLayer />
      {children}
      {rest.on ? (
        <>
          <View pointerEvents="none" style={[styles.picked, { borderColor: colors.tint }]} />
          <Animated.View entering={markIn} style={styles.check}>
            <Icon name="checkmark-circle" size="md" tint />
          </Animated.View>
        </>
      ) : null}
    </Choice>
  );
}

// Experience: three shoes, from fresh out of the box to nearly done.
export function ShoeShelf<T extends keyof typeof shoes>({
  options,
  value,
  onPick,
}: {
  options: readonly { value: T; label: string; note: string }[];
  value: string | null;
  onPick: (v: T) => void;
}) {
  return (
    <View role="radiogroup" aria-label="Experience" style={[styles.stack, styles.grow]}>
      {options.map((o, i) => (
        <SolidChoice
          key={o.value}
          role="radio"
          on={o.value === value}
          onPress={() => onPick(o.value)}
          accessibilityLabel={`${o.label}, ${o.note}`}
          style={[styles.shoe, i % 2 ? styles.shoeFlip : null]}
        >
          <Drawing art={shoes[o.value]} width={SHOE_W} />
          <View style={styles.words}>
            <Text variant="title3">{o.label}</Text>
            <Text variant="subhead">{o.note}</Text>
          </View>
        </SolidChoice>
      ))}
    </View>
  );
}

// A short list of plain answers. The rows grow to fill the screen.
export function AnswerRows<T extends string | number>({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | null;
  onPick: (v: T) => void;
}) {
  return (
    <View role="radiogroup" aria-label={label} style={[styles.stack, styles.grow]}>
      {options.map((o) => (
        <SolidChoice
          key={o.value}
          role="radio"
          on={o.value === value}
          onPress={() => onPick(o.value)}
          accessibilityLabel={o.label}
          style={styles.row}
        >
          <Text variant="title3" style={styles.rowText}>
            {o.label}
          </Text>
        </SolidChoice>
      ))}
    </View>
  );
}

// Home gym: search, then pick your gym by its logo and name. Before you type, it shows a few gyms (and
// always the one you've picked). Only the list scrolls, so the search box never moves.
export function GymList({
  gyms,
  value,
  onPick,
  footerSpace = 0,
}: {
  gyms: readonly Gym[];
  value: string | null;
  onPick: (v: string) => void;
  footerSpace?: number;
}) {
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const found = searching ? findGyms(gyms, query) : firstGyms(gyms, value);
  return (
    <View style={[styles.stack, styles.fill]}>
      <SearchField
        label="Search gyms"
        placeholder="Gym name or area"
        value={query}
        onChangeText={setQuery}
      />
      {searching ? (
        <Text variant="subhead" color="textSecondary" aria-live="polite">
          {found.length === 0
            ? `No gyms match “${query.trim()}”. Check the spelling, or try the area.`
            : `${found.length} ${found.length === 1 ? 'gym' : 'gyms'} found`}
        </Text>
      ) : null}
      <ScrollView
        role="radiogroup"
        aria-label="Home gym"
        bounces={false}
        overScrollMode="never"
        keyboardShouldPersistTaps="handled"
        // Out to the screen's edges, so the cards' shadows aren't cut off.
        style={styles.gymList}
        contentContainerStyle={[styles.gyms, { paddingBottom: footerSpace }]}
      >
        {found.map((gym) => (
          <SolidChoice
            key={gym.name}
            role="radio"
            on={gym.name === value}
            onPress={() => onPick(gym.name)}
            accessibilityLabel={`${gym.name}, ${gym.area}`}
            style={styles.pass}
          >
            <GymLogo gym={gym.name} size={LOGO} />
            <View style={styles.words}>
              <Text variant="title3">{gym.name}</Text>
              <Text variant="footnote" color="textSecondary">
                {gym.area}
              </Text>
            </View>
          </SolidChoice>
        ))}
      </ScrollView>
    </View>
  );
}

// Every word has to match the name or the area, in any order.
export function findGyms(gyms: readonly Gym[], query: string): Gym[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return gyms.filter((g) => {
    const text = `${g.name} ${g.area}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

export function firstGyms(gyms: readonly Gym[], picked: string | null): Gym[] {
  const first = gyms.slice(0, GYMS_SHOWN);
  const mine = gyms.find((g) => g.name === picked);
  return !mine || first.includes(mine) ? first : [mine, ...first.slice(0, -1)];
}

type MultiProps = {
  label: string;
  options: readonly string[];
  picked: string[];
  onToggle: (option: string, on: boolean) => void;
  max?: number; // once this many are picked, the rest can't be until one is put back
};

// Strengths: each angle, hold and move as a picture. Three wall angles on top, the rest in pairs.
export function PictureTiles({ label, options, picked, onToggle, max = Infinity }: MultiProps) {
  return (
    <View role="group" aria-label={label} style={styles.tiles}>
      {options.map((o, i) => {
        const on = picked.includes(o);
        return (
          <SolidChoice
            key={o}
            role="checkbox"
            on={on}
            disabled={!on && picked.length >= max}
            onPress={() => onToggle(o, !on)}
            accessibilityLabel={o}
            style={[styles.tile, i < 3 ? styles.tileThird : styles.tileHalf]}
          >
            <Drawing art={styleArt[o]} width={TILE_ART} />
            <Text variant="subhead" style={[styles.tileLabel, on && styles.bold]}>
              {o}
            </Text>
          </SolidChoice>
        );
      })}
    </View>
  );
}

// A scenario question (D26): one tap picks the answer that sounds most like you. Each row has
// an icon in a round badge and plain words, so it reads at a glance; picked = the blue edge,
// check and a blue badge, never color alone.
export function ScenarioRows({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly { value: string; label: string; icon: IconName }[];
  value: string | null;
  onPick: (v: string) => void;
}) {
  const { colors } = useTheme();
  return (
    <View role="radiogroup" aria-label={label} style={styles.stack}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <SolidChoice
            key={o.value}
            role="radio"
            on={on}
            onPress={() => onPick(o.value)}
            accessibilityLabel={o.label}
            style={styles.scenario}
          >
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: on ? colors.accent : withAlpha(colors.accent, 0.1) },
              ]}
            >
              <Icon name={o.icon} size="md" color={on ? colors.onAccent : colors.tint} />
            </View>
            <Text variant="headline" style={styles.scenarioText}>
              {o.label}
            </Text>
          </SolidChoice>
        );
      })}
    </View>
  );
}

// What usually stops you (Dec 2026): pick any. Big tiles with one clear icon and a short
// line each, two to a row, like the "what's holding you back" grids in Fitbod and Headspace.
// A picked tile gets the blue edge and check every other solid answer uses.
export function IconTiles<T extends string>({
  label,
  options,
  picked,
  onToggle,
}: {
  label: string;
  options: readonly { value: T; label: string; note: string; icon: IconName }[];
  picked: readonly T[];
  onToggle: (value: T, on: boolean) => void;
}) {
  const { colors } = useTheme();
  return (
    <View role="group" aria-label={label} style={styles.iconTiles}>
      {options.map((o) => {
        const on = picked.includes(o.value);
        return (
          <SolidChoice
            key={o.value}
            role="checkbox"
            on={on}
            onPress={() => onToggle(o.value, !on)}
            accessibilityLabel={`${o.label}. ${o.note}`}
            style={styles.iconTile}
          >
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: on ? colors.accent : withAlpha(colors.accent, 0.1) },
              ]}
            >
              <Icon name={o.icon} size="md" color={on ? colors.onAccent : colors.tint} />
            </View>
            <View style={styles.iconWords}>
              <Text variant="headline">{o.label}</Text>
              <Text variant="footnote" color="textSecondary">
                {o.note}
              </Text>
            </View>
          </SolidChoice>
        );
      })}
    </View>
  );
}

// To improve, and goals: notes on a board. A picked note straightens up and gets a pin.
export function PinBoard({
  label,
  options,
  picked,
  onToggle,
  art,
  max = Infinity,
}: MultiProps & { art: Record<string, Art> }) {
  const { colors } = useTheme();
  const compact = options.length > 4; // so a long board still fits one phone screen
  return (
    <View
      role="group"
      aria-label={label}
      style={[
        styles.board,
        compact && styles.boardCompact,
        { backgroundColor: colors.surfaceAlt, borderColor: colors.controlEdge },
      ]}
    >
      {options.map((o, i) => {
        const on = picked.includes(o);
        return (
          <Note
            key={o}
            label={o}
            art={art[o]}
            compact={compact}
            on={on}
            disabled={!on && picked.length >= max}
            tilt={TILTS[i % TILTS.length]}
            onPress={() => onToggle(o, !on)}
          />
        );
      })}
    </View>
  );
}

function Note({
  label,
  art,
  compact,
  on,
  disabled,
  tilt,
  onPress,
}: {
  label: string;
  art: Art;
  compact: boolean;
  on: boolean;
  disabled: boolean;
  tilt: number;
  onPress: () => void;
}) {
  const { colors, scheme } = useTheme();
  const reduced = useReducedMotion();
  // The tilt is on a wrapper, because the note's own transform is its press feedback.
  const angle = useDerivedValue(() => {
    const to = on ? 0 : tilt;
    return reduced ? to : withSpring(to, spring.settle);
  });
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.get()}deg` }] }));
  return (
    <Animated.View style={[styles.noteSlot, style]}>
      <Choice
        role="checkbox"
        on={on}
        disabled={disabled}
        onPress={onPress}
        accessibilityLabel={label}
        style={[
          styles.note,
          compact && styles.noteCompact,
          {
            backgroundColor: colors.surface,
            borderColor: on ? colors.tint : colors.controlEdge,
            boxShadow: shadow.card[scheme],
          },
        ]}
      >
        <Drawing art={art} width={compact ? NOTE_ART.compact : NOTE_ART.full} />
        <Text variant="headline" style={styles.tileLabel}>
          {label}
        </Text>
        {on ? (
          <Animated.View
            entering={markIn}
            style={[styles.pin, { backgroundColor: colors.tint, borderColor: colors.textPrimary }]}
          />
        ) : null}
      </Choice>
    </Animated.View>
  );
}

// Stronger hand: two chalky hands. The one you pick leaves a print behind.
export function ChalkHands({
  value,
  onPick,
}: {
  value: 'left' | 'right' | 'unsure' | null;
  onPick: (v: 'left' | 'right' | 'unsure') => void;
}) {
  return (
    <View role="radiogroup" aria-label="Stronger hand" style={styles.hands}>
      <View style={styles.handRow}>
        {(['left', 'right'] as const).map((side) => {
          const on = value === side;
          const name = side === 'left' ? 'Left' : 'Right';
          return (
            <Choice
              key={side}
              role="radio"
              on={on}
              onPress={() => onPick(side)}
              accessibilityLabel={name}
              style={styles.hand}
            >
              <View style={styles.handArt}>
                {on ? (
                  <Animated.View
                    entering={markIn}
                    style={[styles.print, side === 'left' ? styles.printLeft : styles.printRight]}
                  >
                    <HandDrawing side={side} width={HAND_W} print />
                  </Animated.View>
                ) : null}
                <HandDrawing side={side} width={HAND_W} />
              </View>
              <View style={styles.handName}>
                <Text variant="title2">{name}</Text>
                {on ? <Icon name="checkmark-circle" size="md" tint /> : null}
              </View>
            </Choice>
          );
        })}
      </View>
      <Chip
        label="Not sure"
        single
        selected={value === 'unsure'}
        onToggle={() => onPick('unsure')}
        style={styles.unsure}
      />
    </View>
  );
}

// Illustration sizes (px), like the ones in pose.ts.
const SHOE_W = 136;
const ROW_MAX = 200; // tallest an answer grows on a big screen
const GYMS_SHOWN = 4;
const LOGO = 60;
const TILE_ART = 88;
const NOTE_ART = { compact: 64, full: 120 };
const TILTS = [-3, 2.5, 2, -2.5]; // degrees
const PIN = 18;
const HAND_W = 132;
const PRINT_SHIFT = 10;
const ICON_TILE_MIN = 132; // icon answers stay square-ish on narrow phones
const ICON_BADGE = 44; // the circle behind an answer icon

const styles = StyleSheet.create({
  solid: { borderRadius: radii.card },
  // Over the box, so picking one never moves what's inside.
  picked: {
    ...StyleSheet.absoluteFill,
    borderWidth: borderWidth.thick,
    borderRadius: radii.card,
    borderCurve: 'continuous',
  },
  check: { position: 'absolute', top: spacing.xs, right: spacing.xs },
  bold: { fontWeight: type.headline.fontWeight },
  stack: { gap: spacing.sm },
  words: { flex: 1, gap: spacing.xxs },
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
  row: {
    flexGrow: 1,
    maxHeight: ROW_MAX,
    minHeight: touch.min + spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xxxl, // room for the check
    paddingVertical: spacing.sm,
  },
  rowText: { flex: 1 },

  shoe: {
    flexGrow: 1,
    maxHeight: ROW_MAX,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  shoeFlip: { flexDirection: 'row-reverse' },

  gymList: { flex: 1, marginHorizontal: -spacing.screen },
  gyms: { gap: spacing.sm, paddingHorizontal: spacing.screen, paddingTop: spacing.xxs },
  pass: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xxxl, // room for the check
    paddingVertical: spacing.md,
  },

  tiles: {
    flexGrow: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'stretch',
    gap: spacing.xs,
  },
  tile: {
    flexGrow: 1,
    maxHeight: ROW_MAX,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xxs,
    paddingVertical: spacing.sm,
  },
  tileThird: { flexBasis: '30%' },
  tileHalf: { flexBasis: '45%' },
  iconTiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  iconTile: {
    flexBasis: '45%',
    flexGrow: 1,
    minHeight: ICON_TILE_MIN,
    padding: spacing.md,
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  iconBadge: {
    width: ICON_BADGE,
    height: ICON_BADGE,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWords: { gap: spacing.hair },
  scenario: {
    minHeight: touch.min + spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xxl, // room for the check
  },
  scenarioText: { flex: 1 },
  tileLabel: { textAlign: 'center' },

  board: {
    flexGrow: 1,
    alignContent: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center', // an odd last note sits in the middle
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: borderWidth.thick,
    borderRadius: radii.card,
  },
  boardCompact: { rowGap: spacing.sm, paddingVertical: spacing.md },
  noteSlot: { width: '46%', maxHeight: ROW_MAX * 1.3 },
  note: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    borderWidth: borderWidth.thick,
    borderRadius: radii.tag,
  },
  noteCompact: { gap: spacing.xxs, paddingTop: spacing.md, paddingBottom: spacing.xs },
  pin: {
    position: 'absolute',
    top: -PIN / 3,
    alignSelf: 'center',
    width: PIN,
    height: PIN,
    borderWidth: borderWidth.thick,
    borderRadius: radii.full,
  },

  hands: { flexGrow: 1, justifyContent: 'center', gap: spacing.lg },
  handRow: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md },
  hand: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radii.card,
  },
  handArt: { width: HAND_W, height: (HAND_W * HAND.h) / HAND.w },
  print: { position: 'absolute', top: PRINT_SHIFT },
  printLeft: { left: -PRINT_SHIFT },
  printRight: { left: PRINT_SHIFT },
  handName: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  unsure: { alignSelf: 'center' },
});
