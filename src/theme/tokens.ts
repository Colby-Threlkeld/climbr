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
// Apple-style rounded cards (B2) over the mountain backdrop (B3). `bg` is the backdrop's sky:
// white in light mode, ink in dark mode. Cards get a fine edge because they can match the sky. `accent` (fills) always equals `tint` (icons, links), so the main
// button is exactly the icon blue in each mode.
export const colors = {
  light: {
    bg: brand.white, // the sky behind the mountains
    surface: brand.white, // solid panels and fields; shadow.card separates panels from the sky
    surfaceAlt: '#E9E9EE', // fills: tracks, wells, the slider rail, disabled fills
    textPrimary: brand.ink,
    textSecondary: '#4E4E53', // ≥ 4.5:1 on cards, fills and every mountain layer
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
    bg: brand.ink, // the night sky behind the mountains
    surface: '#1C1C1E',
    surfaceAlt: '#2C2C2E',
    textPrimary: brand.mist,
    textSecondary: '#C8C8D0', // ≥ 4.5:1 on every mountain layer too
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
  // Cards: a fine edge drawn as a shadow (so it never changes layout). Light mode adds a tight
  // contact shadow plus a wide, faint one; dark mode needs only the edge (shadows vanish on ink).
  card: {
    light:
      '0px 0px 0px 1px rgba(20, 20, 20, 0.06), 0px 1px 2px rgba(20, 20, 20, 0.04), 0px 12px 32px rgba(20, 20, 20, 0.07)',
    dark: '0px 0px 0px 1px rgba(245, 245, 247, 0.12)',
  },
} as const;

export type ColorScheme = keyof typeof colors;

// --- Mountain backdrop (decisions B3, D17): ridges as light as distant clouds, back to front. ---
// Each color is a ridge's crest. Below the crest the ridge fades into the sky (`colors.bg`), so
// the ridges never build up into a dark block. They look see-through but are painted solid, so
// a nearer ridge still hides the ones behind it.
export const scenery = {
  // Alpine sky (D33): deeper, bluer ridges than D17's cloud-pale ones, still behind ink text at
  // AA (tokens-test), over a sky that is blue at the top and fades to the page color.
  layers: {
    light: ['#E3ECFC', '#D2E1FA', '#C2D5F7'],
    dark: ['#1A2236', '#1F2A44', '#253455'],
  },
  sky: { light: '#CFE2FF', dark: '#14213D' },
  skyFade: 0.62, // where the sky has faded into the page color, as a share of the page
  // How long each ridge takes to fade out, as a share of the scene's height. Shorter looks
  // mistier, but hides the valleys. See ridgeFade for where it starts.
  fade: 0.38,
} as const;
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

// --- Liquid Glass controls (decisions D1 and D6). ---
// Controls are clear glass: buttons, segmented controls, slider thumbs, chips, answer rows, nav
// buttons, the tab bar, sheets, toasts. Content boxes (cards, lists, Home tiles) are solid (D7),
// and so are the primary button, text fields and grade tags.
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
  // iOS 26 segmented control and tab bar, while held: the flat selection turns into a raised,
  // clear lens that stands proud of the track, magnifies what's under it, and stretches with
  // the finger's speed. Letting go drops it back in with a bounce.
  held: {
    scaleX: 1.14,
    scaleY: 1.42,
    magnify: 1.22,
    stretch: 0.16, // most extra width at full drag speed (and as much less height, halved)
    speedForFullStretch: 1600, // px/s
    release: { duration: 520, dampingRatio: 0.52 },
    press: { duration: 220, dampingRatio: 0.8 },
    shadow: {
      light: `0px 6px 18px ${withAlpha(brand.ink, 0.18)}, 0px 1px 3px ${withAlpha(brand.ink, 0.12)}`,
      dark: `0px 6px 18px ${withAlpha(shadowBlack, 0.5)}`,
    },
    // A clear lens is mostly edge: a bright rim and a faint inner sheen, almost no fill.
    fill: { light: withAlpha(brand.white, 0.28), dark: withAlpha(brand.white, 0.08) },
  },
  segmentStretch: 1.07, // the segment thumb stretches toward where it's going, then settles
  // The drip (iOS 26, decision D23): when the selection moves, its leading edge races ahead and
  // its trailing edge follows on a looser spring, so the lens stretches like a drop of water,
  // then the tail snaps in with a small wobble. The same two springs run the tab bar and every
  // segmented control, for taps and drags alike.
  drip: {
    lead: { duration: 260, dampingRatio: 0.8 },
    trail: { duration: 640, dampingRatio: 0.62 },
    // While dragging, the edges chase the finger on quicker springs, so it still tracks 1:1-ish.
    dragLead: { duration: 90, dampingRatio: 1 },
    dragTrail: { duration: 240, dampingRatio: 0.7 },
    squash: 0.5, // how much height it loses per unit of extra width (volume is kept, roughly)
    minScaleY: 0.72,
  },
  sheetRadius: 36,
} as const;

// --- The climber's pen (decisions D5 and D6): an accent, not the interface. ---
// Uneven outlines belong to onboarding only: its wall, and the answers' drawings (D18).
// Elsewhere the pen draws title underlines, icons, and the clean-edged climber and holds (D21). Geometry that uses these lives in src/components/sketch/.
export const sketch = {
  // `next` marks the hold to reach for next on the onboarding wall.
  line: { card: 1.5, next: 3, drawing: 2 }, // `drawing`: the onboarding answers' pictures
  chalkWash: 0.6, // how much chalk covers a hold you've used
  wobble: 0.9, // how far a line may wander from true, in px
  icon: { grid: 24, line: 1.8, washOpacity: 0.22 },
  underline: { width: 96, height: 12, line: 2.5 },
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
  // The Review figure (D30): a soft top-to-bottom gradient, `color` to `shade`.
  skeleton: { color: brand.white, shade: '#D9DFEA', opacity: 0.78 },
  ghost: { color: '#4C8DF6', shade: brand.blue, opacity: 0.62 },
} as const;

// --- Spacing: 8-pt grid. ---
export const spacing = {
  hair: 2, // between a title and the line under it, and other hairline-tight gaps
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
  medium: 1.5, // an outlined day or chip that's planned but not done yet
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
  faint: 0.5, // decoration that isn't here yet (future days); never on glass or text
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
  climbProgress: 8, // onboarding's one continuous bar
  stageDot: 24,
  betaDot: 28, // numbered hand/foot marker on a wall photo (overlay)
  jointDot: 10, // skeleton / ghost joints on a video frame (overlay)
  thumbnail: 64, // history list thumbnails
  rowIcon: 30, // the colored icon tile at the start of a list row
  glyph: { sm: 17, md: 22, lg: 26, xl: 52 }, // icon sizes: in-row, tab bar, large, empty state
  avatar: 64,
  weekDot: 34, // a day on Home's week card; all seven fit at 320 px
  pillarBar: 8, // technique pillar score bars
  reachFigure: 176, // height of the onboarding reach preview
  tabBar: 64, // bottom tab bar height (above the safe area)
  sequenceLine: 3,
  gradeBadge: { md: 32, lg: 44 }, // min height of the V-grade badge
  focusRingOffset: 2, // gap between a control and its focus ring
  countBadge: { sm: 18, md: 22, pad: 6 }, // the little count bubble on a button, row or tile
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

// The palette rule (D33): white, ink, brand blue and a sky tint carry every screen. Grade
// colors live only on grade cards and badges; red only on small alerts (recording, counts).

// Sign-in buttons: each company's own colors, not ours. Apple's flips with the mode; the others
// stay white in both, with Google's own edge and text colors.
export const signIn = {
  apple: {
    light: { fill: '#000000', text: '#FFFFFF', edge: '#000000' },
    dark: { fill: '#FFFFFF', text: '#000000', edge: '#FFFFFF' },
  },
  light: { fill: '#FFFFFF', text: '#1F1F1F', edge: '#747775' },
  google: ['#EA4335', '#4285F4', '#FBBC05', '#34A853'],
  facebook: '#1877F2',
} as const;

// Grade colors (decisions D21, D22), from V0 to V11+: rank cards, not chalk pastels. Deep,
// saturated colors that heat up as the grade rises (emerald → blue → violet → ember → crimson →
// black and gold), so a higher grade looks like a reward. [top, bottom] of a gradient, the same
// in both modes; every stop passes 4.5:1 with WHITE text (`darkFrom` is 0). Color is never the
// only clue: cards also show the tier name and rank pips.
export const gradeCard = {
  faces: [
    ['#1B6B4E', '#0E4632'], // V0
    ['#167A6A', '#0A4A42'], // V1
    ['#1D5FC9', '#0B3480'], // V2
    ['#2F4FD6', '#14247F'], // V3
    ['#5B3BD9', '#2A1580'], // V4
    ['#7E2FCF', '#3D0F7A'], // V5
    ['#B0287A', '#5E0C3E'], // V6
    ['#C0391B', '#6B1406'], // V7
    ['#A3172E', '#4E0715'], // V8
    ['#3A1F5C', '#120725'], // V9
    ['#1E1E2A', '#06060A'], // V10
    ['#0B0B12', '#1A1408', '#3A2A08'], // V11+: black into dark gold
  ],
  darkFrom: 0,
  // Tiers group the grades. `from` is the first grade index in the tier. `glow` is the tier's
  // accent: its name, rank pips and the picked card's edge (decorative, on the card's own color).
  tiers: [
    { name: 'Foundation', from: 0, glow: '#6BE6B0' },
    { name: 'Developing', from: 2, glow: '#9CC2FF' },
    { name: 'Strong', from: 4, glow: '#CDB2FF' },
    { name: 'Advanced', from: 6, glow: '#FFB08A' },
    { name: 'Expert', from: 8, glow: '#FF9AAE' },
    { name: 'Elite', from: 10, glow: '#F2C14E' },
  ],
  // A soft diagonal sheen across every card, like light on a printed card.
  sheen:
    'linear-gradient(120deg, rgba(255, 255, 255, 0) 30%, rgba(255, 255, 255, 0.14) 48%, rgba(255, 255, 255, 0) 62%)',
  // Holo foil (D29), after trading-card holos: a diagonal rainbow that blends over the card's
  // own color (color-dodge, so it only lightens: the white text keeps its contrast), plus a fine
  // sparkle. The rainbow band is three cards wide so it can slide as the card moves.
  foil: {
    rainbow:
      'linear-gradient(115deg, rgba(255, 0, 132, 0) 0%, rgba(255, 92, 168, 0.9) 14%, rgba(255, 214, 102, 0.9) 24%, rgba(120, 255, 186, 0.9) 34%, rgba(92, 196, 255, 0.9) 44%, rgba(176, 120, 255, 0.9) 54%, rgba(255, 92, 168, 0.9) 64%, rgba(255, 214, 102, 0.9) 74%, rgba(120, 255, 186, 0.9) 84%, rgba(92, 196, 255, 0) 100%)',
    rainbowOpacity: 0.34,
    sparkle:
      'radial-gradient(circle at 30% 40%, rgba(255, 255, 255, 0.9) 0px, rgba(255, 255, 255, 0) 1.2px), radial-gradient(circle at 75% 70%, rgba(255, 255, 255, 0.7) 0px, rgba(255, 255, 255, 0) 1px)',
    sparkleSize: '14px 14px, 22px 22px',
    sparkleOpacity: 0.35,
  },
  onCard: '#FFFFFF',
  onCardMuted: 'rgba(255, 255, 255, 0.74)',
  pipOff: 'rgba(255, 255, 255, 0.22)',
  rule: 'rgba(255, 255, 255, 0.2)',
} as const;

// Logo tiles for the demo's made-up gyms, and climbers' initials in Crew (decision D21). Each passes 4.5:1 with white.
export const gymBrand = {
  blue: '#1857C4',
  slate: '#4A5568',
  green: '#1F7A3F',
  orange: '#B8480B',
  pink: '#B82468',
  red: '#B3261E',
  teal: '#0B7078',
  black: '#2A2A2E',
  indigo: '#4B47C9',
  purple: '#7B3FB5',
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
// Display face for big titles and hero numbers only (D33): Fraunces SemiBold, a soft, warm
// serif, so titles feel friendly and a little storybook next to the system body text. The
// family IS the weight, so these styles set fontWeight 'normal': asking Android for bold on
// top drops the custom font. Slightly tight, as display serifs like.
export const titleFamily = 'Fraunces-SemiBold';
export const titleStyle: TextStyle = {
  fontFamily: titleFamily,
  fontWeight: 'normal',
  letterSpacing: -0.4,
};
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
  // The big live number above a slider. Same size as display, but always the system font:
  // numbers are never handwritten (D5).
  bigNumber: {
    fontSize: 40,
    lineHeight: 46,
    fontWeight: '700',
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  },
  // One answer filling the screen (onboarding height, wingspan, grade). System font, like
  // bigNumber.
  hero: {
    fontSize: 64,
    lineHeight: 72,
    fontWeight: '700',
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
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

// Small all-caps labels (grade tiers) are opened up so the capitals don't crowd.
export const tracking = { caps: 1 } as const;

export const handwritten: readonly TypeVariant[] = ['display', 'largeTitle', 'title1'];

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
  sketchDraw: 420, // a title underline drawing itself, once (rare screens only)
  // Onboarding finale (once per climber): wall dissolves, grip slips, climber and camera fall.
  finaleFade: 450,
  finaleSlip: 380,
  finaleFall: 1250,
  wallMove: 440, // one move of the climb that builds the onboarding report
  wallHold: 700, // a beat at the top before the report appears
  reportDraw: 900, // the report's style map growing into shape, once
  pickBeat: 450, // a picked answer shows its reaction for this long before the move starts
} as const;

// Springs (Reanimated `withSpring` configs). Apple's model: damping ratio 1 = no overshoot;
// < 1 only when the user's own gesture carried momentum (a flick), never on a plain tap.
// `duration` is Reanimated's perceptual duration, roughly Apple's "response".
export const spring = {
  press: { duration: 180, dampingRatio: 1 }, // touch-down shrink and release
  settle: { duration: motion.sheet, dampingRatio: 1 }, // sheets opening, thumbs sliding
  momentum: { duration: motion.sheet, dampingRatio: 0.8 }, // after a flick/drag release
} as const;
