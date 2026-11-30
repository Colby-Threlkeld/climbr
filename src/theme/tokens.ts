import { Platform, type TextStyle } from 'react-native';

// Single source of every visual value in the app. Mirrors docs/design/design-system.md 1:1;
// if the two ever differ, the doc wins. No hex codes or magic sizes anywhere else in src/ or app/.

// --- Brand (decision B1, Nov 29 2026): white, ink, and one blue. Mist is dark mode's "white". ---
// The blue is deep enough to carry WHITE labels at ≥ 4.5:1, even as tinted glass (Apple's
// brighter #007AFF fails that). Ink on this blue would fail (~3:1), so labels on blue are white.
export const brand = {
  white: '#FFFFFF',
  ink: '#141414',
  blue: '#0A5CD8',
  blueDark: '#4C8DF6', // the same blue for dark mode, bright enough for icons on black
  mist: '#F5F5F7', // dark mode's text and the light end of everything in dark mode
} as const;

// --- Semantic colors. Screens use these names, never brand.* directly, so dark mode just works. ---
// Apple's grouped layout (decision B1, amended Nov 29 2026): a light gray page with white
// rounded cards on it, like Settings, Health and Fitness. Dark mode: true black page with
// raised dark-gray cards. `accent` (fills) always equals `tint` (icons, links), so the main
// button is exactly the icon blue in each mode.
export const colors = {
  light: {
    bg: '#F2F2F7', // iOS systemGroupedBackground
    surface: brand.white, // cards and grouped lists sit on the gray page, no border needed
    surfaceAlt: '#E9E9EE', // fills: tracks, wells, the slider rail, disabled fills
    textPrimary: brand.ink,
    textSecondary: '#636366', // ≥ 4.5:1 on the page, cards and fills
    // Blue for glyphs and links (tab icons, row icons, "Edit"). Same as accent in light mode.
    tint: brand.blue,
    accent: brand.blue,
    onAccent: brand.white, // white on blue ≈ 6:1; ink on this blue would fail AA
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
    // Keyboard focus ring. Ink (~18:1 on white), so it reads on every surface, blue included.
    focusRing: brand.ink,
  },
  dark: {
    bg: '#000000', // iOS dark grouped background
    surface: '#1C1C1E',
    surfaceAlt: '#2C2C2E',
    textPrimary: brand.mist,
    textSecondary: '#98989F',
    // The brand blue is only ~2.9:1 on a dark card, so glyphs and links use a lighter blue
    // (≥ 4.5:1 on cards), like iOS's own dark-mode systemBlue.
    tint: brand.blueDark,
    accent: brand.blueDark,
    // ~3.3:1: passes AA for LARGE text and icons only, so button labels are 20 pt bold.
    onAccent: brand.white,
    success: '#34C26F',
    warning: '#F2B233',
    danger: '#F2574B',
    scrim: 'rgba(0, 0, 0, 0.6)', // darker in dark mode so the sheet edge still reads
    hairline: 'rgba(245, 245, 247, 0.1)', // mist at 10%
    controlEdge: 'rgba(245, 245, 247, 0.28)',
    focusRing: brand.mist,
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
// Glass follows the mode: clear and light in light mode, smoked and dark in dark mode. `alpha` has a floor:
// main text must pass WCAG AA (4.5:1) even if the blur did nothing and the photo behind is
// pure black (light mode) or pure white (dark mode). __tests__/material-test.ts enforces this, because
// iPhone Safari can't tell us when Reduce Transparency is on.
// `blur` is expo-blur intensity (1–100). On iOS 26+ Apple's Liquid Glass does its own blur.
// `sheet` is denser so a sheet can hold secondary text too (it always sits over the scrim).
export type GlassVariant = 'regular' | 'thin' | 'sheet';
type Glass = { tint: string; alpha: number; blur: number };
const clearGray = '#ECECF1'; // light glass: a breath of gray, so it shows on white cards too
const smoke = '#1C1C1E'; // dark glass: smoked, never white
export const material: Record<ColorScheme, Record<GlassVariant, Glass>> = {
  // Low `blur` matters as much as low alpha: expo-blur's web version adds its own milky fill
  // in proportion to intensity (up to 78%), which hid whatever was behind the glass.
  light: {
    regular: { tint: clearGray, alpha: 0.6, blur: 20 },
    thin: { tint: clearGray, alpha: 0.6, blur: 14 },
    sheet: { tint: brand.white, alpha: 0.9, blur: 80 },
  },
  dark: {
    regular: { tint: smoke, alpha: 0.7, blur: 20 },
    thin: { tint: smoke, alpha: 0.7, blur: 14 },
    sheet: { tint: brand.ink, alpha: 0.94, blur: 80 },
  },
};
export const MIN_GLASS_ALPHA = { light: 0.6, dark: 0.7 } as const;

// `#RRGGBB` + alpha → `rgba(...)`. Lives here so other files never handle raw color values.
export function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// --- Prominent button (the one blue action per screen). Decision D1, amended Nov 29 2026. ---
// Solid, flat `colors.accent`: no glass, rim, gradient or glow. Same blue as the app's icons.
export const prominent = {
  height: 56, // full-width capsule at 48 read as a thin bar; 56 matches large iOS/fitness CTAs
  minWidth: 220, // when not stretched (desktop), so it never shrinks to a stubby pill
} as const;

// --- Liquid Glass controls (decision D1, amended Nov 29 2026: Apple-faithful scope). ---
// Every CONTROL is glass: buttons, segmented controls, slider thumbs, chips, answer rows, nav
// buttons, the tab bar, sheets, toasts. CONTENT stays solid: cards, text, fields, lists. That's
// Apple's own rule (glass is the layer you act with, floating over the layer you read).
// On iOS 26 Apple's material does the optics. Everywhere else the look is built from layers:
// tint (with a contrast floor) → backdrop blur → specular rim → top highlight → lift shadow.
const glassTint = (color: string, alpha: number) => ({ color, alpha });
const shadowBlack = '#000000'; // dark-mode shadows: ink is the background, so shadows go deeper
export const liquid = {
  // The edge does the work (as in the iOS 26 Music bar): a bright line all round, stronger at
  // the top-left and bottom-right, and a soft inner shade that makes it look curved. Inset, so
  // it never changes layout.
  rim: {
    light: [
      `inset 0px 0px 0px 1px ${withAlpha(brand.white, 0.8)}`,
      `inset 1.5px 1.5px 1px ${withAlpha(brand.white, 0.9)}`,
      `inset -1.5px -1.5px 1px ${withAlpha(brand.white, 0.75)}`,
      `inset 0px 0px 8px ${withAlpha(brand.ink, 0.1)}`,
    ].join(', '),
    dark: [
      `inset 0px 0px 0px 1px ${withAlpha(brand.white, 0.12)}`,
      `inset 1px 1px 1px ${withAlpha(brand.white, 0.28)}`,
      `inset -1px -1px 1px ${withAlpha(brand.white, 0.16)}`,
      `inset 0px 0px 8px ${withAlpha(brand.white, 0.06)}`,
    ].join(', '),
  },
  // Glass floats on a small, tight shadow. A wide one muddied neighbors in stacked rows.
  lift: {
    light: `0px 0px 0px 0.5px ${withAlpha(brand.ink, 0.08)}, 0px 2px 8px ${withAlpha(brand.ink, 0.1)}`,
    dark: `0px 2px 8px ${withAlpha(shadowBlack, 0.4)}`,
  },
  // The oval that marks a choice (segments, active tab): a see-through shade, not a white pill.
  lens: { light: glassTint(brand.ink, 0.1), dark: glassTint(brand.white, 0.1) },
  // Slider thumb at rest. Turns into clear glass while held. Gray, not white, in dark mode.
  thumb: { light: brand.white, dark: '#8E8E93' },
  // Touching glass makes it swell and brighten (iOS 26), instead of shrinking like a button.
  press: { scale: 1.04 },
  // Selected chips and answers (iOS 26 "tinted"): clear glass washed with a little blue and
  // a blue edge, label stays ink/mist. Not a dark filled pill: that read as an old iPhone button.
  selected: {
    wash: { light: glassTint(brand.blue, 0.12), dark: glassTint(brand.blueDark, 0.22) },
    ring: {
      light: `inset 0px 0px 0px 1.5px ${brand.blue}`,
      dark: `inset 0px 0px 0px 1.5px ${brand.blueDark}`,
    },
  },
  // Clear glass brightens under the finger; the solid blue button darkens instead, because
  // brightening it would lower the contrast of its white label.
  wash: {
    hover: { light: withAlpha(brand.white, 0.18), dark: withAlpha(brand.white, 0.06) },
    press: { light: withAlpha(brand.white, 0.32), dark: withAlpha(brand.white, 0.12) },
  },
  darken: {
    hover: { light: withAlpha(brand.ink, 0.06), dark: withAlpha(brand.ink, 0.1) },
    press: { light: withAlpha(brand.ink, 0.14), dark: withAlpha(brand.ink, 0.2) },
  },
  // Release wobble: a touch of overshoot is what makes it feel liquid rather than rigid.
  spring: { duration: 380, dampingRatio: 0.68 },
  slider: { thumbWidth: 38, thumbHeight: 24, track: 6, dragScale: 1.35 },
  segmentStretch: 1.07, // the segment thumb stretches toward where it's going, then settles
  sheetRadius: 36,
} as const;

// --- Overlay palette: drawn on top of photos/video, same in both modes. ---
// Decision D3: every numbered marker is one cool (faintly blue) white. Hands vs feet differ by
// shape (circle vs rounded square); left vs right is in the move text, not the color. Kept as
// a per-limb map so a future decision can bring per-side colors back in one place.
const markerWhite = '#EEF4FA';
export const overlay = {
  limb: { LH: markerWhite, RH: markerWhite, LF: markerWhite, RF: markerWhite },
  // The doc says "dark outline + soft shadow" without a hex; ink keeps the brand at three colors.
  outline: brand.ink,
  sequenceLine: { color: brand.white, width: 3 }, // dashed for feet, solid for hands
  // A thin ink halo around each sequence line so white reads on a white wall too.
  lineHalo: `0px 0px 0px 1.5px ${brand.ink}`,
  // Numbers inside limb markers: ink on cool white (~17:1), same in both modes.
  label: brand.ink,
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
  ghost: { color: brand.blue, opacity: 0.55 },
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
  card: 26, // iOS 26 inset grouped cards (drawn with continuous corners)
  tile: 8, // the colored icon squares in list rows (Settings style)
  sheet: 28,
  hero: 28, // media hero on Home (the wall photo)
  tag: 8, // grade tags: squared like a setter's hang-tag, so they never read as tappable pills
  swatch: 4, // 16 pt foot markers in legends: `tag` (8) would round them into circles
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
  rowIcon: 30, // the colored icon tile at the start of a list row
  glyph: { sm: 17, md: 22, lg: 26, xl: 52 }, // icon sizes: in-row, tab bar, large, empty state
  avatar: 64,
  pillarBar: 8, // technique pillar score bars
  reachFigure: 176, // height of the onboarding reach preview
  tabBar: 64, // bottom tab bar height (above the safe area)
  sequenceLine: 3,
  gradeBadge: { md: 32, lg: 44 }, // min height of the V-grade badge
  focusRingOffset: 2, // gap between a control and its focus ring
} as const;

// Icon tiles in list rows, as in iOS Settings: a white glyph on a colored square. Each passes
// 3:1 with white (WCAG non-text contrast).
export const tileColors = {
  blue: brand.blue,
  green: '#248A3D',
  red: '#D92D20',
  indigo: '#5856D6',
  teal: '#0E7C86',
  gray: '#7C7C80',
} as const;
export type TileColor = keyof typeof tileColors;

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
// SF Pro Rounded for numbers (as in Fitness and Health). `ui-rounded` reaches it in Safari;
// other browsers fall back to the normal stack. Native keeps the system font for now.
export const roundedFamily: string | undefined =
  Platform.OS === 'web' ? `ui-rounded, "SF Pro Rounded", ${webFontStack}` : undefined;

// Mirrors iOS text styles (size/line height). Tracking (letterSpacing, pt) is size-specific,
// like Apple's own tables: big text is pulled tighter, small text is opened up slightly.
// On native iOS SF Pro already tracks itself, but the web stack doesn't, and these values are
// small enough to be harmless on top.
export const type = {
  // Home hero only. Heavier than largeTitle so one line carries the screen.
  // Bold, not heavy: Apple's own big titles stop at bold (800 read as a poster, not an app).
  display: { fontSize: 40, lineHeight: 46, fontWeight: '700', letterSpacing: -0.8 },
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: -0.6 },
  // Apple's full Dynamic Type scale (default sizes), so screens can match first-party apps.
  title1: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.4 },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.3 },
  title3: { fontSize: 20, lineHeight: 25, fontWeight: '600', letterSpacing: -0.3 },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.2 },
  body: { fontSize: 17, lineHeight: 22, fontWeight: '400', letterSpacing: -0.2 },
  subhead: { fontSize: 15, lineHeight: 20, fontWeight: '400', letterSpacing: -0.1 },
  callout: { fontSize: 16, lineHeight: 21, fontWeight: '400', letterSpacing: -0.2 },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400', letterSpacing: 0 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0 },
  // Fitness-style big stat (height, wingspan, scores): rounded where the platform has it.
  stat: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.4,
    fontVariant: ['tabular-nums'],
  },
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
