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
- **Primary button:** the "lit capsule" (D1, amended): orange pill, 56 pt tall (`compact` = 48 pt when it shares a row with smaller controls) (min width 220 when not stretched), bold ink label, fill lit from above (`prominent.light`, white 20% → 0 over the full height), and a soft orange resting shadow (`prominent.shadow`). Modeled on Apple's large prominent buttons. One per screen. **Secondary:** *outlined* pill (`controlEdge`, no fill). **Ghost:** text only, regular weight, so it never competes with the primary.
- **Disabled** (buttons, slider) is a designed state, not a fade: `surfaceAlt` fill + `textSecondary`, slider fill in `controlEdge`. Faded orange read as salmon. Glass buttons are the exception (still pending, see D1).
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

**Three-color brand: cream, ink, tape orange.** Overlays need **maximum visibility on busy, colorful gym walls**.

| Brand color | Hex | Role |
|---|---|---|
| **Cream** | `#F4EFE6` | Light-mode background · dark-mode text |
| **Ink** | `#141414` | Light-mode text · dark-mode background · text on orange |
| **Tape orange** | `#FF5A1F` | The single accent: primary buttons, capture button, ghost avatar. Same in both modes |

**Color rules:**
- Text on orange is **always ink**, never white (ink on orange ≈ 6:1 contrast, white ≈ 3:1 fails).
- **Never orange body text.** Orange is for fills and shapes, not reading.
- White `#FFFFFF` is used **only for cards on top of the cream background**, never as a page background.
- Dark mode flips cream and ink. Orange stays the same.

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#F4EFE6` cream | `#141414` ink | App background |
| `surface` | `#FFFFFF` | `#1F1E1C` | Cards, sheets |
| `surfaceAlt` | `#EAE3D6` | `#2A2926` | Inputs, chips |
| `textPrimary` | `#141414` ink | `#F4EFE6` cream | Text |
| `textSecondary` | `#5C574F` | `#B5AEA2` | Metadata |
| `accent` | `#FF5A1F` | `#FF5A1F` | Primary actions, capture button, ghost avatar |
| `onAccent` | `#141414` | `#141414` | Text/icons on orange |
| `success` / `warning` / `danger` | `#1F9D55` / `#C98A00` / `#D92D20` | `#34C26F` / `#F2B233` / `#F2574B` | Status only (icons, badges), not brand |
| `hairline` | ink at 8% | cream at 10% | Card/field/chip edges, web hover wash. Decorative |
| `controlEdge` | ink at 24% | cream at 28% | Edges of fields, grade tags, outlined secondary buttons, disabled slider fill |
| `focusRing` | `#141414` ink | `#F4EFE6` cream | Keyboard focus ring (2 pt, 2 pt offset). Not orange: orange on cream is ~2.8:1, under the 3:1 a focus ring needs |

The derived tokens (`surface` in dark mode, `surfaceAlt`, `textSecondary`) are tints of cream and ink, so the brand stays three colors.

### Overlay palette
Used on top of photos/video, always with a **dark outline + soft shadow** so they read on any wall color. The outline and shadow color is **ink `#141414`**, which keeps the brand at three colors.

| Element | Color | Shape |
|---|---|---|
| Left hand | `#00C2FF` cyan | Filled circle with number |
| Right hand | `#FF3DA5` magenta | Filled circle with number |
| Left foot | `#00C2FF` cyan | **Rounded square** with number |
| Right foot | `#FF3DA5` magenta | **Rounded square** with number |
| Sequence lines | White, 3 pt, dark outline | Dashed for feet, solid for hands |
| Detected holds | White outline, 2 pt | Selected route holds: 3 pt outline + white wash at 28%; the rest step back to a 45% white outline |
| User skeleton | White, 70% opacity | |
| Ghost avatar | `accent`, 55% opacity | Glow |

Hands vs feet are distinguished by **shape, not just color** (colorblind-safe), and left vs right by color plus an "L/R" label in the legend.

- **Contrast:** WCAG AA minimum for all text. Dark mode from day one.

## Materials (glass), decision D1

Glass is for **chrome that floats over a photo or video**, never for content.

| Material | Light | Dark | Use |
|---|---|---|---|
| `glass.regular` | cream at 72%, blur 60 | ink at 76%, blur 60 | Toasts, tab bar (step 06), short sheets over media |
| `glass.thin` | cream at 65%, blur 40 | ink at 70%, blur 40 | Small floating controls (`Button variant="glass"`) |
| `solid` | `surface` | `surface` | Fallback, Reduce Transparency, everything else |
| `sheen` | 1-pt white inset at 60% | at 14% | Top edge of glass surfaces. Not used on the orange primary any more (it rendered as a pale crescent on a pill; see `prominent`) |

**Rules:**
- **Use:** tab bar, toasts, back/close/legend/scrubber controls over media, short sheets over media.
- **Don't use:** cards, forms (text fields, chips, segmented controls), progress lists, body text, default sheets (they hold forms).
- **Only `textPrimary` text on glass.** `textSecondary` fails AA over worst-case backdrops (tested in `src/theme/__tests__/material-test.ts`).
- **Alpha floor:** light ≥ 0.65, dark ≥ 0.70. With that tint alone, main text passes AA even over pure black or white with no blur. The floor is needed because iPhone Safari can't report Reduce Transparency.
- **Glass can't be dimmed.** Apple's glass disappears at opacity < 1, so glass controls show a press with a 0.97 scale, not opacity.
- **Platforms:** Liquid Glass on iOS 26+, frosted blur on older iOS, web, and Android 12+, tint only on Android < 12, solid with Reduce Transparency (iOS setting, `prefers-reduced-transparency` on Chrome/Android).
- **Android:** wrap the media behind glass in `<GlassBackdrop>` or it won't blur. Glass sheets show the tint only on Android, because a Modal is a separate window.

## Spacing, shape, touch
- 8-pt grid (4, 8, 12, 16, 20, 24, 32, 40). Screen padding 16.
- Radii: 8 (grade tags, foot markers), 14 (inputs), 20 (cards, toasts), 28 (sheets, Home hero), full (buttons, chips, segments, capture button).
- Borders: 1 (hairline), 2 (focus/error ring). Opacity: 0.4 disabled. **Pressed is a 0.97 scale on every control** (not a dim), so solid and glass controls press the same way.
- Selected chips/segments invert (ink fill + cream text in light mode). The segmented control's fill is one thumb that springs between segments. Orange stays reserved for primary actions.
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
