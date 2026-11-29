import { Platform, type TextStyle } from 'react-native';

// Single source of every visual value in the app. Mirrors docs/design/design-system.md 1:1;
// if the two ever differ, the doc wins. No hex codes or magic sizes anywhere else in src/ or app/.

// --- Brand: three colors (cream, ink, tape orange). White is only for cards on cream. ---
export const brand = {
  cream: '#F4EFE6',
  ink: '#141414',
  orange: '#FF5A1F',
  white: '#FFFFFF',
} as const;

// --- Semantic colors. Screens use these names, never brand.* directly, so dark mode just works. ---
// Dark mode flips cream and ink; accent/onAccent are identical in both modes.
export const colors = {
  light: {
    bg: brand.cream,
    surface: brand.white,
    surfaceAlt: '#EAE3D6',
    textPrimary: brand.ink,
    textSecondary: '#5C574F',
    accent: brand.orange,
    onAccent: brand.ink, // ink on orange ≈ 6:1 contrast; white would fail AA
    success: '#1F9D55',
    warning: '#C98A00',
    danger: '#D92D20',
    scrim: 'rgba(20, 20, 20, 0.4)', // ink at 40%: dims the screen behind sheets
    // Chalk & Glass: soft edges instead of hard borders. Ink at 8% outlines cards and fields;
    // the same tint is the hover wash on web. Decorative only, so it needs no contrast ratio.
    hairline: 'rgba(20, 20, 20, 0.08)',
    // Edge for things you type into or that carry a value (text fields, grade tags, outlined
    // secondary buttons). Stronger than the hairline so a field never reads as a button fill.
    controlEdge: 'rgba(20, 20, 20, 0.24)',
    // Keyboard focus ring. Ink, not orange: orange on cream is ~2.8:1 and a focus ring
    // must reach 3:1 (WCAG 1.4.11). Ink on cream is ~16:1.
    focusRing: brand.ink,
  },
  dark: {
    bg: brand.ink,
    surface: '#1F1E1C',
    surfaceAlt: '#2A2926',
    textPrimary: brand.cream,
    textSecondary: '#B5AEA2',
    accent: brand.orange,
    onAccent: brand.ink,
    success: '#34C26F',
    warning: '#F2B233',
    danger: '#F2574B',
    scrim: 'rgba(0, 0, 0, 0.6)', // darker in dark mode so the sheet edge still reads
    hairline: 'rgba(244, 239, 230, 0.1)', // cream at 10%
    controlEdge: 'rgba(244, 239, 230, 0.28)',
    focusRing: brand.cream,
  },
} as const;

// Soft elevation for floating surfaces (toast, slider thumb). `boxShadow` works on web and native.
export const shadow = {
  raised: '0px 4px 12px rgba(20, 20, 20, 0.18)',
  // Cards in light mode: a tight contact shadow plus a wide, faint one, so a card looks like
  // it rests on the page rather than hovering. Dark mode uses the hairline only (shadows
  // vanish on ink).
  card: '0px 1px 2px rgba(20, 20, 20, 0.04), 0px 12px 32px rgba(20, 20, 20, 0.07)',
} as const;

export type ColorScheme = keyof typeof colors;
export type ColorToken = keyof typeof colors.light;
export type ThemeColors = { [K in ColorToken]: string };

// --- Materials (decision D1): frosted / Liquid Glass for chrome that floats over media. ---
// Tint is cream (light) or ink (dark) so the brand stays three colors. `alpha` has a floor:
// main text must pass WCAG AA (4.5:1) even if the blur did nothing and the photo behind is
// pure black (light mode) or pure white (dark mode). __tests__/material-test.ts enforces this, because
// iPhone Safari can't tell us when Reduce Transparency is on.
// `blur` is expo-blur intensity (1–100). On iOS 26+ Apple's Liquid Glass does its own blur.
export type GlassVariant = 'regular' | 'thin';
type Glass = { tint: string; alpha: number; blur: number };
export const material: Record<ColorScheme, Record<GlassVariant, Glass>> = {
  light: {
    regular: { tint: brand.cream, alpha: 0.72, blur: 60 },
    thin: { tint: brand.cream, alpha: 0.65, blur: 40 },
  },
  dark: {
    regular: { tint: brand.ink, alpha: 0.76, blur: 60 },
    thin: { tint: brand.ink, alpha: 0.7, blur: 40 },
  },
};
export const MIN_GLASS_ALPHA = { light: 0.65, dark: 0.7 } as const;

// A 1-pt light catching the top edge: the "glass" cue on solid and translucent surfaces alike.
// Used on glass surfaces and as the only glass treatment allowed on the orange primary button.
export const sheen = {
  light: 'inset 0px 1px 0px rgba(255, 255, 255, 0.6)',
  dark: 'inset 0px 1px 0px rgba(255, 255, 255, 0.14)',
} as const;

// `#RRGGBB` + alpha → `rgba(...)`. Lives here so other files never handle raw color values.
export function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// --- Prominent button (the one orange action per screen). Decision D1, amended Nov 29 2026. ---
// Modeled on Apple's large prominent buttons: the fill is lit from above (white fading to
// nothing at the bottom) so it reads as a physical object, and it rests on a soft orange
// shadow. Still solid and opaque (never blur or translucency), so ink text keeps ≥ 6:1.
// Replaces the old 1-pt inset sheen, which rendered as a pale crescent on a full pill.
export const prominent = {
  height: 56, // full-width capsule at 48 read as a thin bar; 56 matches large iOS/fitness CTAs
  minWidth: 220, // when not stretched (desktop), so it never shrinks to a stubby pill
  // Falls off over the FULL height: stopping early left a visible "horizon" mid-button.
  light: `linear-gradient(180deg, ${withAlpha(brand.white, 0.2)} 0%, ${withAlpha(brand.white, 0)} 100%)`,
  shadow: {
    light: `0px 1px 2px ${withAlpha(brand.ink, 0.1)}, 0px 8px 20px ${withAlpha(brand.orange, 0.3)}`,
    dark: `0px 8px 24px ${withAlpha(brand.orange, 0.22)}`,
  },
} as const;

// --- Overlay palette: drawn on top of photos/video, same in both modes. ---
// Hands vs feet differ by shape (circle vs rounded square), left vs right by color.
const cyan = '#00C2FF';
const magenta = '#FF3DA5';
export const overlay = {
  limb: { LH: cyan, RH: magenta, LF: cyan, RF: magenta },
  // The doc says "dark outline + soft shadow" without a hex; ink keeps the brand at three colors.
  outline: brand.ink,
  sequenceLine: { color: brand.white, width: 3 }, // dashed for feet, solid for hands
  // A thin ink halo around each sequence line so white reads on a white wall too.
  lineHalo: `0px 0px 0px 1.5px ${brand.ink}`,
  // Numbers inside limb markers: ink on cyan/magenta (both > 6:1), same in both modes.
  label: brand.ink,
  // Cool (faintly blue) white for decorative, single-color markers, e.g. the Welcome hero.
  // Ink numbers on it are ~17:1. Not for real beta: there, color is what tells left from right.
  monoDot: '#EEF4FA',
  holdOutline: {
    color: brand.white,
    width: 2,
    // A hold on the chosen route: thicker edge and a white wash, while the rest step back.
    selectedWidth: 3,
    selectedFill: withAlpha(brand.white, 0.28),
    // Holds not on the route step back via a fainter outline (not opacity, which the
    // fade-in entrance animates).
    unselectedColor: withAlpha(brand.white, 0.45),
  },
  skeleton: { color: brand.white, opacity: 0.7 },
  ghost: { color: brand.orange, opacity: 0.55 },
} as const;

// --- Spacing: 8-pt grid. ---
export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  screen: 16, // default horizontal screen padding
} as const;

// Chalk & Glass: soft, generous corners. Buttons, chips and segments are pills (full).
export const radii = {
  control: 14, // inputs
  card: 20,
  sheet: 28,
  hero: 28, // media hero on Home (the wall photo)
  tag: 8, // grade tags: squared like a setter's hang-tag, so they never read as tappable pills
  full: 9999, // buttons, chips, segments, capture button
} as const;

export const borderWidth = {
  hairline: 1,
  thick: 2, // focus / error rings
} as const;

// Press feedback for every control: a spring-driven shrink, applied on touch-down. Scale, not
// opacity, because glass can't be dimmed (decision D1) and one rule for all controls reads as
// one physical material.
export const press = {
  scale: 0.97,
} as const;

export const opacity = {
  pressed: 0.7,
  disabled: 0.4,
} as const;

// Decision C5: nothing tappable smaller than 48 pt (chalky fingers, one hand busy).
export const touch = {
  min: 48,
  capture: 76,
} as const;

// Fixed component dimensions that aren't on the spacing grid.
export const size = {
  sheetHandle: { width: 36, height: 5 },
  sliderTrack: 4,
  sliderThumb: 28, // visual size; the touch area is still touch.min
  progressBar: 4,
  stageDot: 24,
  betaDot: 28, // numbered hand/foot marker on a wall photo (overlay)
  jointDot: 10, // skeleton / ghost joints on a video frame (overlay)
  thumbnail: 64, // history list thumbnails
  pillarBar: 8, // technique pillar score bars
  reachFigure: 176, // height of the onboarding reach preview
  tabBar: 64, // bottom tab bar height (above the safe area)
  sequenceLine: 3,
  gradeBadge: { md: 32, lg: 44 }, // min height of the V-grade badge
  focusRingOffset: 2, // gap between a control and its focus ring
} as const;

// Widest a readable column gets on tablet/desktop web (keeps lines ~45-75 characters).
export const layout = {
  maxContent: 640,
  // Desktop/tablet-landscape: hero and copy side by side instead of one stretched phone column.
  maxWide: 1120,
  wideBreakpoint: 1024,
} as const;

// --- Typography ---
// Decision G11: the CSS stack only works on web. On native, leaving fontFamily unset
// gives the platform system font (SF Pro on iOS, Roboto on Android).
export const webFontStack =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
export const fontFamily: string | undefined = Platform.OS === 'web' ? webFontStack : undefined;

// Mirrors iOS text styles (size/line height). Tracking (letterSpacing, pt) is size-specific,
// like Apple's own tables: big text is pulled tighter, small text is opened up slightly.
// On native iOS SF Pro already tracks itself, but the web stack doesn't, and these values are
// small enough to be harmless on top.
export const type = {
  // Home hero only. Heavier than largeTitle so one line carries the screen.
  display: { fontSize: 40, lineHeight: 44, fontWeight: '800', letterSpacing: -0.8 },
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: -0.6 },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.3 },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.2 },
  body: { fontSize: 17, lineHeight: 22, fontWeight: '400', letterSpacing: -0.2 },
  subhead: { fontSize: 15, lineHeight: 20, fontWeight: '400', letterSpacing: -0.1 },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400', letterSpacing: 0 },
  // Tabular figures so grades, timestamps, and scores don't jitter as digits change.
  numeric: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: 0,
    fontVariant: ['tabular-nums'],
  },
} as const satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;

// Accessibility text size is respected everywhere; dense overlays cap it so labels don't collide.
export const textScale = {
  denseMax: 1.4,
} as const;

// --- Motion (ms) ---
export const motion = {
  screen: 250,
  sheet: 300, // spring, ~300 ms
  avatarMove: 800, // default per-move speed, user-adjustable later
  toast: 4000, // how long a toast stays on screen
  // Beta markers appear one by one in sequence order ("results appear piece by piece"), so
  // the order reads before the numbers do. Short: the whole set lands in well under 0.5 s.
  betaDotIn: 160,
  betaStagger: 50,
} as const;

// Springs (Reanimated `withSpring` configs). Apple's model: damping ratio 1 = no overshoot;
// < 1 only when the user's own gesture carried momentum (a flick), never on a plain tap.
// `duration` is Reanimated's perceptual duration, roughly Apple's "response".
export const spring = {
  press: { duration: 180, dampingRatio: 1 }, // touch-down shrink and release
  settle: { duration: motion.sheet, dampingRatio: 1 }, // sheets opening, thumbs sliding
  momentum: { duration: motion.sheet, dampingRatio: 0.8 }, // after a flick/drag release
} as const;
