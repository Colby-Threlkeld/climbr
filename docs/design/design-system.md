# Design system

> Read this for any UI step. Tokens here are mirrored 1:1 in `src/theme/tokens.ts`; if they ever differ, this file wins.

## Principles
1. **Built for the wall, not the desk.** Chalky fingers, one hand busy, glaring sun or dim gym, mid-session. Big targets, bottom-anchored actions.
2. **Show, don't tell.** Every insight comes with a visual: dots, avatar, ghost, timestamp.
3. **Coach, don't judge.** Positive first, max 3 improvements, never a single "you are bad" score.
4. **Fast feels smart.** Clear progress states. Results appear piece by piece (holds → dots → avatar) instead of one long wait.
5. **Feels Apple-native, owned by us.** Apple's system font and iOS spacing and motion conventions, built with *our* components so web and native match.
6. **The climber's image is the canvas.** UI stays quiet: neutral surfaces, one accent, overlays that pop.

## Visual language: Chalk & Glass (UI revamp, Nov 2026)
Soft and airy, built around the wall photo. Generous corners (pills for every control), hairline edges instead of hard borders, resting shadows on light-mode cards, and glass chrome **only** over the photo (D1). Home leads with the wall as a hero; with no scan yet it shows a designed empty state (a capture ring, "Your first wall goes here"). Text stays left-aligned in one readable column (`layout.maxContent` 640) on phones and portrait tablets; from `layout.wideBreakpoint` (1024) Home puts the hero beside the copy inside `layout.maxWide` (1120).

**Sharpened (Nov 29, 2026 overhaul):** each control family has its own look, so nothing reads as "another beige pill":
- **Primary button (D4):** solid, flat `accent`, the same blue as the icons: no glass, rim, gradient or glow. 56 pt tall (`compact` = 48 pt; min width 220 when not stretched), white **20 pt bold** label at every size. Darkens on hover and press. One per screen. **Secondary:** clear glass. **Ghost:** text only, regular weight.
- **Disabled** is a designed state, not a fade: clear glass with a `textSecondary` label; the slider fill turns `controlEdge`. Glass is never faded with opacity (D1).
- **Text fields:** white `surface` well, 1 pt `controlEdge` at rest, 2 pt ring on focus/error (padding absorbs the change).
- **Chips / segments:** chalk `surfaceAlt` fill, ink when selected (selected segment label goes semibold).
- **GradeBadge:** squared hang-tag (`radii.tag` 8) on `surface` with a `controlEdge` edge; "V?" is a dashed outline. It's a display element, so it never shares the pill shape of controls.
- **Home hero** shows the product: example numbered beta (`BetaDots`) on the sample wall, then a Photo → Holds → Beta strip above the primary action.

## Custom components only
Platform widgets (system alerts, `Switch`, native pickers) look different on web than on iPhone. Build our own in `src/components/ui/`: **Button, Sheet, Toast, Chip, SegmentedControl, TextField, Card, Slider, ProgressSteps, GradeBadge, PillarBar, MomentCard, MoveCard**. Never use `Alert.alert` in UI code.

Every control is built on **`PressableScale`**, which owns the shared states: spring shrink on touch-down, hairline hover wash (web), keyboard focus ring, and disabled dim. Build new controls on it rather than on `Pressable`.

**GradeBadge** shows a V-grade (V0–V10, V11+, decision G10b) as a pill with tabular figures; `null` shows "V?" ("Grade not set"). Solid by default; `material="glass"` only over a photo. It's a display element, not a control.

Overlay components live in `src/components/overlay/`: **HoldOutline, BetaDots, SequenceLines, Skeleton, Avatar, Ghost**. `BetaDots` exists (Nov 2026): numbered limb markers (28 pt, ink outline) plus hand-path lines (3 pt white, ink halo), placed from photo-normalized coordinates through the same "cover" crop as the photo. Foot-path dashed lines are not drawn yet.

## Typography
- **Web:** system font stack, which renders Apple's **SF Pro** on iPhone Safari:
  `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
- **Native:** leave `fontFamily` unset so the platform system font is used (SF Pro on iOS, Roboto on Android). The stack string doesn't work on native (decision G11).
- Scale (mirrors iOS text styles): `display 40/44 heavy (800)` (Home hero only) · `largeTitle 34/41 bold` · `title2 22/28 bold` · `headline 17/22 semibold` · `body 17/22` · `subhead 15/20` · `footnote 13/18` · `numeric 17/22 semibold` = tabular figures for grades, timestamps, scores.
- **Tracking is size-specific** (Apple's approach; the web stack doesn't do it for us): display −0.8, largeTitle −0.6, title2 −0.3, headline/body −0.2, subhead −0.1, footnote and numeric 0.
- Respect accessibility text size (cap ~1.4× in dense overlays).

## Color

**Brand (decisions B1, B2): Apple's grouped look, ink text, one blue.** A light gray page with white rounded cards and inset grouped lists, like Settings, Health and Fitness; black page with dark-gray cards in dark mode. Overlays need **maximum visibility on busy, colorful gym walls**.

| Brand color | Hex | Role |
|---|---|---|
| **White** | `#FFFFFF` | Light-mode background and cards · text on blue |
| **Ink** | `#141414` | Light-mode text · dark-mode background |
| **Blue** | `#0A5CD8` light · `#4C8DF6` dark | The single accent: primary buttons, icons, capture button, the climber. The ghost overlay is always `#0A5CD8` |
| **Mist** | `#F5F5F7` | Dark mode's "white": text and the light glass tints |

**Color rules:**
- Text on blue is **always white and 20 pt bold or larger** (D4): about 6:1 in light mode, about 3.3:1 in dark mode, which passes AA for large text only (tested).
- **Never blue body text.** Blue is for fills and shapes, not reading.
- Cards are white on the gray page: no border or shadow needed, as in iOS. 26-pt continuous corners. Fills use `surfaceAlt`.
- **Lists:** `ListSection` + `ListRow` (inset grouped): optional bold `headline` header and footer note, a colored icon tile (`tileColors`, white glyph ≥ 3:1), label, trailing value, chevron when tappable, inset separators, destructive rows in red with no chevron. Labels wrap to two lines. `choice` makes a pick-one (checkmark) or on/off (circle) row; `link="external"` shows an "opens elsewhere" icon.
- **Icons:** `Icon` (Ionicons, outline when idle, filled when active). No emoji or text glyphs as icons.
- Dark mode: black page, dark-gray cards, mist text, and the brighter blue for both fills and icons.

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#F2F2F7` grouped gray | `#000000` black | App background |
| `surface` | `#FFFFFF` | `#1C1C1E` | Cards, grouped lists, sheets (no border, no shadow) |
| `surfaceAlt` | `#E9E9EE` | `#2C2C2E` | Tracks, wells, disabled fills, avatar |
| `textPrimary` | `#141414` ink | `#F5F5F7` mist | Text |
| `textSecondary` | `#636366` | `#98989F` | Metadata (AA on page, card and fill, tested) |
| `tint` | `#0A5CD8` | `#4C8DF6` | Blue glyphs and short links: active tab, row chevrons' neighbors, "Edit". Never paragraphs |
| `accent` | `#0A5CD8` | `#4C8DF6` | Solid fills: primary button, capture button, slider. Always equals `tint` |
| `onAccent` | `#FFFFFF` | `#FFFFFF` | Icons and large bold text on blue |
| `success` / `warning` / `danger` | `#1F9D55` / `#C98A00` / `#D92D20` | `#34C26F` / `#F2B233` / `#F2574B` | Status only (icons, badges), not brand |
| `hairline` | ink at 8% | mist at 10% | Card/field edges, web hover wash. Decorative |
| `controlEdge` | ink at 24% | mist at 28% | Edges of fields, grade tags, disabled slider fill |
| `focusRing` | `#141414` ink | `#F5F5F7` mist | Keyboard focus ring (2 pt, 2 pt offset). One color that reads on every surface, blue included |

### Overlay palette
Used on top of photos/video, always with a **dark outline + soft shadow** so they read on any wall color. The outline and shadow color is **ink `#141414`**.

| Element | Color | Shape |
|---|---|---|
| Hand (left or right) | `#EEF4FA` cool white | Filled circle with ink number |
| Foot (left or right) | `#EEF4FA` cool white | **Rounded square** with ink number |
| Sequence lines | White, 3 pt, dark outline | Dashed for feet, solid for hands |
| Detected holds | White outline, 2 pt | Selected route holds: 3 pt outline + white wash at 28%; the rest step back to a 45% white outline |
| User skeleton | White, 70% opacity | |
| Ghost avatar | `#0A5CD8`, 55% opacity, both modes | Glow |

Hands vs feet are distinguished by **shape** (colorblind-safe). Every numbered marker is one cool white on every screen (decision D3); left vs right is given in text (move cards, screen-reader labels), not color.

- **Contrast:** WCAG AA minimum for all text. Dark mode from day one.

## Materials (Liquid Glass), decision D1 (amended Nov 29, 2026)

Modeled on iOS 26. **Controls are glass; content is solid.** Glass is the layer you act with, floating over the layer you read (Apple's own rule).

| Material | Light | Dark | Use |
|---|---|---|---|
| `glass.regular` | `#ECECF1` at 60%, blur 20 | `#1C1C1E` at 70%, blur 20 | Toasts, tab bar, labels over photos |
| `glass.thin` | `#ECECF1` at 60%, blur 14 | `#1C1C1E` at 70%, blur 14 | Every glass control (via `GlassLayer`), the segmented track |
| `glass.sheet` | white at 90%, blur 80 | ink at 94%, blur 80 | Sheets (dense enough for `textSecondary` over the scrim) |
| `liquid.selected` | thin glass + blue at 12% + blue edge | thin glass + dark-mode blue at 22% + blue edge | Selected chips and answers (`textPrimary` label) |
| `liquid.lens` | ink at 10% | white at 10% | Selected segment, active tab (a shade, not a second pane) |
| `liquid.thumb` | white | `#8E8E93` | Slider thumb at rest; clears to glass while held |
| `solid` | `surface` | `surface` | Fallback and Reduce Transparency |

**The optics** (`SheenOverlay`, on every glass surface): a bright line all round, stronger top-left and bottom-right, plus a soft inner shade so the edge looks curved. No top gloss. Keep blur low: on web, expo-blur adds a milky fill that grows with intensity and hides what's behind the glass. Glass floats on a small `liquid.lift` shadow.

**Building a control:** `<PressableScale glass>` with `<GlassLayer tone="clear | selected | lens" />` as its first child. Pressing glass makes it **swell (1.04) and brighten** (a white wash), then settle with a small wobble (`liquid.spring`), like iOS 26. It never shrinks or fades.

| Control | Look |
|---|---|
| Button | `primary` solid blue · `secondary` / `glass` clear glass · `ghost` text · `destructive` red 20 pt bold on `surfaceAlt` (confirmations only) · optional trailing `icon` or `iconOnly` · disabled = clear glass + quiet label |
| SegmentedControl | glass track, one see-through shade that slides and stretches toward the new choice (`liquid.segmentStretch`) |
| Slider | 6-pt track; a solid capsule thumb that swells and clears into glass while held, so the track shows through |
| Chip / answer rows | clear glass; selected = blue wash + blue edge, label stays ink |
| Tab bar | floating glass capsule; active tab on a shade with a filled blue icon and a bold label |
| Back button | round glass button with a chevron |
| Sheet | floating, inset 8 pt, 36-pt corners, `glass.sheet` by default (`material="solid"` for long forms) |
| Footer actions | float over content; content fades out under them (scroll-edge effect) |

**Rules:**
- **Don't use glass for:** cards, text fields, lists, progress lists, grade tags, body text.
- **Only `textPrimary` on glass**, except sheets (`glass.sheet`, tested with `textSecondary`) and disabled labels (WCAG exempts inactive controls).
- **Every alpha is a contrast floor** proven in `src/theme/__tests__/material-test.ts` against worst-case backdrops with no blur.
- **Glass can't be faded.** Apple's glass disappears at opacity < 1. Only the solid fill on the slider thumb fades, never the glass under it.
- **Platforms:** Apple's Liquid Glass on iOS 26+ (clear style, with our tint as `tintColor`), frosted blur on older iOS, web, and Android 12+, tint only on Android < 12, solid with Reduce Transparency.
- **Android:** wrap media behind glass in `<GlassBackdrop>` or it won't blur. Glass sheets show the tint only on Android, because a Modal is a separate window.

## Spacing, shape, touch
- 8-pt grid (4, 8, 12, 16, 20, 24, 32, 40). Screen padding 16.
- Radii: 4 (16 pt foot swatches in legends, `radii.swatch`), 8 (grade tags, foot markers), 14 (inputs), 20 (cards, toasts), 28 (sheets, Home hero), full (buttons, chips, segments, capture button).
- Borders: 1 (hairline), 2 (focus/error ring). Opacity: 0.4 disabled. **Pressed is a 0.97 scale on every control** (not a dim), so solid and glass controls press the same way.
- Selected chips and answers get a light blue wash and a blue edge (label stays ink); the segmented control's selection is one see-through shade that slides between segments. Blue stays reserved for primary actions.
- Card shadow (light mode only): `0 1px 2px` ink at 4% + `0 12px 32px` ink at 7%. Dark mode uses the hairline alone.
- Scrim behind sheets: ink at 40% (light) / black at 60% (dark). Raised shadow for toasts and slider thumb: `0 4px 12px` ink at 18%.
- Fixed sizes: sheet handle 36×5, slider track 4, slider thumb 28 (touch area still 48), progress bar 4, stage dot 24.
- Toasts appear at the **top** (below the notch) so they never cover bottom actions, and stay 4 s. Status color goes on the dot, never the text.
- **Minimum touch target 48 pt** everywhere (decision C5). Capture button 76 pt. Tappable holds are expanded to at least 48 pt hit areas even when the hold is small.
- Primary actions at the **bottom**. Respect safe areas (notch/home indicator) on web too.

## Motion
- Sheets: spring, ~300 ms. Screens: ~250 ms. Avatar default speed is ~0.8 s per move (adjustable).
- **Springs** (`spring` in tokens): `press` 180 ms, `settle` 300 ms, both damping ratio 1 (no overshoot). `momentum` 300 ms at 0.8 only after a gesture that carried momentum (a sheet dragged and released). Never bounce on a plain tap or open.
- Press feedback starts on touch-**down**, not release.
- Beta markers fade in one by one in sequence order (160 ms each, 50 ms stagger; `motion.betaDotIn` / `betaStagger`), opacity only, skipped with Reduce Motion. Lines appear with the move they lead to.
- Sheets: a flick down closes at the finger's own speed (velocity handoff), and dragging up rubber-bands up to 24 pt instead of hitting a hard stop.
- Haptics on native (capture, result ready), no-op on web.
- **Reduce Motion:** avatar auto-play off by default, step-through only.

## Navigation
Bottom tab bar, with capture in the center:

```
[ Home ]     [ ◉ Capture ]     [ Profile ]
```
- **Home:** recent scans and reviews, "Continue where you left off," tips.
- **Capture:** opens a choice with a **Route photo** / **Video** segmented control, Route photo by default.
- **Profile:** body profile, progress charts (pillar scores over time), settings, feedback, privacy.
