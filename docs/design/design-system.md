# Design system

> Read this for any UI step. Tokens here are mirrored 1:1 in `src/theme/tokens.ts`; if they ever differ, this file wins.

## Principles
1. **Built for the wall, not the desk.** Chalky fingers, one hand busy, glaring sun or dim gym, mid-session. Big targets, bottom-anchored actions.
2. **Show, don't tell.** Every insight comes with a visual: dots, avatar, ghost, timestamp.
3. **Coach, don't judge.** Positive first, max 3 improvements, never a single "you are bad" score.
4. **Fast feels smart.** Clear progress states. Results appear piece by piece (holds → dots → avatar) instead of one long wait.
5. **Native manners, our own hand.** iOS spacing and motion conventions and the system font for reading, built with *our* components, plus a few pen accents (D6).
6. **The climber's image is the canvas.** UI stays quiet: neutral surfaces, one accent, overlays that pop.

## Visual language: glass app, pen accents (decisions D6 and D7, Nov 2026)
Apple-style glass with clean edges, and a few touches of the climber's pen. **Where the Chalk & Glass notes disagree with this section, this section wins.**

| Piece | Look |
|---|---|
| Tab bar, buttons, chips, answers, segments, slider thumb, sheets, toasts | Glass, as in the Materials section below. The primary button is flat solid `accent` |
| Main panels: `Card`, `ListSection`, Home tiles | **Solid** `surface` (`PanelLayer`, first child), never see-through, clean 26 pt corners, `shadow.card`. A long list value wraps in up to 40% of the row |
| Text fields, progress rails | Solid, clean edges; fields get a 2 pt ring for focus and errors |
| Grades (D21) | Solid, in the grade's own color (`gradeCard`): badges, onboarding cards, the hardest climb tile, and Crew banners for climbs with no video. Anything bigger than a badge also has the grade's hold (`HoldDrawing`). Text is ink, or white from V9 up. **These are our colors, not a gym's** |
| Gym logos (D21) | `GymLogo`: a rounded tile in a `gymBrand` color, always beside the gym's name. No logo: its first letter. Only made-up gyms for now |
| Onboarding | The **only** place with uneven ink outlines: the wall, answer tags (`SketchLayer`), wall holds (`SketchBlob`), and the answers' drawings (D18, D20, `src/dev/demo/climb/answers/`). Welcome's climb scene uses the same wall (D19, `ClimbHero`) |
| Onboarding choices (shoes, gyms, strength tiles) | **Solid** (`PanelLayer`), not glass (D19). Picked: a blue edge and a check |
| Search (`SearchField`) | A solid capsule with a magnifying glass and a clear button. The whole bar shows the focus ring |
| Score and progress bars | Solid `tint` with round ends, on a `surfaceAlt` track or in columns (D19). Earlier scores use `controlEdge` |
| Sign-in buttons | Each company's own colors and logo (`signIn` tokens), all the same size. Check each company's button rules before launch |
| Other pen accents | Large titles in Shantell Sans with a blue `SketchUnderline` (Home's greeting keeps the system font: `<Text system>`, D19), our own icons (`glyphs.ts`) |

- **The climber and hold drawings** have clean edges, and can be used on Home, Crew and Profile too (D21).
- **Profile:** in the page's content, only the technique chips and the Units and Keep videos controls are see-through.
- **Don't fade glass.** Fade something over it instead (see `Finale.tsx`).
- **Home (D9, D21):** `WeekRidge` and `StatTile` are solid `Card`s. A tile with a grade takes its color. The two shortcuts are solid `tileColors` (indigo and teal). Never blue: solid blue is for the main action.
- **Ridges (D21):** `Ridge` shows numbers as a mountain with the climber on it. It's one slider for drags, taps, arrow keys and screen readers. Write the selected number out in text too. Profile's ridge starts at 40, not 0, so it also shows every score.
- **Don't add uneven outlines anywhere else.** Pen lines never wobble after they're drawn.
- **Web stacking:** React Native Web leaves `TextInput` unpositioned, so a glass or sketch layer behind one hides the typed text. Set `position: 'relative'` on the input (`TextField` does). An `<Svg>` is unpositioned too, so glass behind it blurs it: wrap it in a `View` (`Drawing` and `Icon` do).
- **The climber** is a cut-out puppet. Each group draws all its ink, then all its fills, so there are no seams at the joints. To redraw it, run `build.py`, then `render.js`, in `assets/dev/climber/src/`.

## Earlier language: Chalk & Glass (replaced by D6 where they differ)
Soft and airy, built around the wall photo. Generous corners (pills for every control), hairline edges instead of hard borders, resting shadows on light-mode cards, and glass chrome **only** over the photo (D1). Home leads with the wall as a hero; with no scan yet it shows a designed empty state (a capture ring, "Your first wall goes here"). Text stays left-aligned in one readable column (`layout.maxContent` 640) on phones and portrait tablets; from `layout.wideBreakpoint` (1024) Home puts the hero beside the copy inside `layout.maxWide` (1120).

**Sharpened (Nov 29, 2026 overhaul):** each control family has its own look, so nothing reads as "another beige pill":
- **Primary button (D4):** solid, flat `accent`, the same blue as the icons: no glass, rim, gradient or glow. 56 pt tall (`compact` = 48 pt; min width 220 when not stretched), white **20 pt bold** label at every size. Darkens on hover and press. One per screen. **Secondary:** clear glass. **Ghost:** text only, regular weight.
- **Disabled** is a designed state, not a fade: clear glass with a `textSecondary` label; the slider fill turns `controlEdge`. Glass is never faded with opacity (D1).
- **Text fields:** white `surface` well, 1 pt `controlEdge` at rest, 2 pt ring on focus/error (padding absorbs the change).
- **Chips / segments:** chalk `surfaceAlt` fill, ink when selected (selected segment label goes semibold).
- **GradeBadge:** squared hang-tag (`radii.tag` 8) in its grade's color (D21) with a `controlEdge` edge; "V?" is a dashed outline. It's a display element, so it never shares the pill shape of controls.
- **Home hero** shows the product: example numbered beta (`BetaDots`) on the sample wall, then a Photo → Holds → Beta strip above the primary action.

## Custom components only
Platform widgets (system alerts, `Switch`, native pickers) look different on web than on iPhone. Build our own in `src/components/ui/`: **Button, Sheet, Toast, Chip, SegmentedControl, TextField, Card, Slider, ProgressSteps, GradeBadge, PillarBar, MomentCard, MoveCard**. Never use `Alert.alert` in UI code.

Every control is built on **`PressableScale`**, which owns the shared states: spring shrink on touch-down, hairline hover wash (web), keyboard focus ring, and disabled dim. Build new controls on it rather than on `Pressable`. On the web it also makes Space press checkboxes, radios, switches and tabs (`spaceToPress`), because react-native-web only does that for buttons. Its focus ring has a band in the page color on both sides, so it shows up on photos (while focused, the band replaces the control's shadow). If the parent clips its children, as lists do, use `ringInside`.

**GradeBadge** shows a V-grade (V0–V10, V11+, decision G10b) as a pill with tabular figures; `null` shows "V?" ("Grade not set"). Solid by default; `material="glass"` only over a photo. It's a display element, not a control.

Overlay components live in `src/components/overlay/`: **HoldOutline, BetaDots, SequenceLines, Skeleton, Avatar, Ghost**. `BetaDots` exists (Nov 2026): numbered limb markers (28 pt, ink outline) plus hand-path lines (3 pt white, ink halo), placed from photo-normalized coordinates through the same "cover" crop as the photo. Foot-path dashed lines are not drawn yet.

## Typography
- **Web:** system font stack, which renders Apple's **SF Pro** on iPhone Safari:
  `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
- **Native:** leave `fontFamily` unset so the platform system font is used (SF Pro on iOS, Roboto on Android). The stack string doesn't work on native (decision G11).
- **Titles (D5):** `display`, `largeTitle` and `title1` use Shantell Sans Bold, loaded by `TitleFontProvider`. Until it loads, or if it can't, they use the system font.
- Scale (mirrors iOS text styles): `display 40/44 heavy (800)` (Home hero only) · `largeTitle 34/41 bold` · `title2 22/28 bold` · `headline 17/22 semibold` · `body 17/22` · `subhead 15/20` · `footnote 13/18` · `numeric 17/22 semibold` = tabular figures for grades, timestamps, scores.
- `hero 64/72 bold` (−2 tracking, system font): the one big onboarding answer. Below 375 pt wide, use `bigNumber`, because `adjustsFontSizeToFit` does nothing on web.
- **Tracking is size-specific** (Apple's approach; the web stack doesn't do it for us): display −0.8, largeTitle −0.6, title2 −0.3, headline/body −0.2, subhead −0.1, footnote and numeric 0.
- Respect accessibility text size (cap ~1.4× in dense overlays).

## Color

**Brand (decisions B1, B2): Apple's grouped look, ink text, one blue.** A light gray page with white rounded cards and inset grouped lists, like Settings, Health and Fitness; black page with dark-gray cards in dark mode. Overlays need **maximum visibility on busy, colorful gym walls**.

| Brand color | Hex | Role |
|---|---|---|
| **White** | `#FFFFFF` | Light-mode background and cards · text on blue |
| **Ink** | `#141414` | Light-mode text · dark-mode background |
| **Blue** | `#0A5CD8` light · `#4C8DF6` dark | The single accent: primary buttons, icons, capture button, the climber. The ghost overlay is always the same blue gradient, in both modes (D30) |
| **Mist** | `#F5F5F7` | Dark mode's "white": text and the light glass tints |

**Color rules:**
- Text on blue is **always white and 20 pt bold or larger** (D4): about 6:1 in light mode, about 3.3:1 in dark mode, which passes AA for large text only (tested).
- **Never blue body text.** Blue is for fills and shapes, not reading.
- Cards are white on the gray page: no border or shadow needed, as in iOS. 26-pt continuous corners. Fills use `surfaceAlt`.
- **Lists:** `ListSection` + `ListRow` (inset grouped): optional bold `headline` header and footer note, a colored icon tile (`tileColors`, white glyph ≥ 3:1), label, trailing value, chevron when tappable, inset separators, destructive rows in red with no chevron. Labels wrap to two lines. `choice` makes a pick-one (checkmark) or on/off (circle) row; `link="external"` shows an "opens elsewhere" icon.
- **Icons:** `Icon` (our own pen drawings, D5; a blue wash when active). No emoji or text glyphs as icons.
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
| User skeleton | White to `#D9DFEA` gradient, 78% opacity (D30) | |
| Ghost avatar | `#4C8DF6` to `#0A5CD8` gradient, 62% opacity, both modes (D30) | Glow |

Hands vs feet are distinguished by **shape** (colorblind-safe). Every numbered marker is one cool white on every screen (decision D3); left vs right is given in text (move cards, screen-reader labels), not color.

- **Contrast:** WCAG AA minimum for all text. Dark mode from day one.

## Grade and gym colors (decision D21)

Each grade has a soft gradient from top to bottom, the same in both modes. Text is ink up to V8 and white from V9 (`gradeCard.darkFrom`). Every color stop passes 4.5:1 with its text (tested).

| Grade | Top → bottom |
|---|---|
| V0 | `#F8F5EC` → `#DDD8C8` |
| V1 | `#FFF6C9` → `#FFDB63` |
| V2 | `#E0F7CF` → `#8FD97A` |
| V3 | `#CBF5EA` → `#58CDB8` |
| V4 | `#CDEBFF` → `#62B8F5` |
| V5 | `#D6DEFF` → `#8CA2FB` |
| V6 | `#EAD8FF` → `#B58CF4` |
| V7 | `#FFD6EA` → `#F584BC` |
| V8 | `#FFCDB0` → `#F5764F` |
| V9 | `#6E1233` → `#B8244A` |
| V10 | `#24125E` → `#6438C9` |
| V11+ | `#080B1F` → `#0E5A78` → `#7A2FA8` |

`gymBrand`, for the made-up gyms' logo tiles and Crew initials (white on each passes 4.5:1, tested): blue `#1857C4`, slate `#4A5568`, green `#1F7A3F`, orange `#B8480B`, pink `#B82468`, red `#B3261E`, teal `#0B7078`, black `#2A2A2E`, indigo `#4B47C9`, purple `#7B3FB5`.

## Materials (Liquid Glass), decisions D1, D4, D6 and D7

Modeled on iOS 26. **Controls are glass; content boxes are solid (D7).**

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
- **Don't use glass for:** cards, lists, Home tiles, text fields, grade tags, or text with no panel.
- **Only `textPrimary` on glass**, except sheets (`glass.sheet`, tested with `textSecondary`) and disabled labels (WCAG exempts inactive controls).
- **Every alpha is a contrast floor** proven in `src/theme/__tests__/material-test.ts` against worst-case backdrops with no blur.
- **Glass can't be faded.** Apple's glass disappears at opacity < 1. Only the solid fill on the slider thumb fades, never the glass under it.
- **Platforms:** Apple's Liquid Glass on iOS 26+ (clear style, with our tint as `tintColor`), frosted blur on older iOS, web, and Android 12+, tint only on Android < 12, solid with Reduce Transparency.
- **Android:** wrap media behind glass in `<GlassBackdrop>` or it won't blur. Glass sheets show the tint only on Android, because a Modal is a separate window.

## Spacing, shape, touch
- 8-pt grid (4, 8, 12, 16, 20, 24, 32, 40). Screen padding 16. Plus `spacing.hair` (2) for the tight gap between a title and the line under it.
- Radii: 4 (16 pt foot swatches in legends, `radii.swatch`), 8 (grade tags, foot markers), 14 (inputs), 20 (cards, toasts), 28 (sheets, Home hero), full (buttons, chips, segments, capture button).
- Borders: 1 (hairline), 1.5 (`medium`: planned but not done, like a planned day), 2 (focus/error ring). Opacity: 0.4 disabled, 0.5 `faint` for decoration that isn't here yet (future days; never on glass or text). **Pressed is a 0.97 scale on every control** (not a dim), so solid and glass controls press the same way.
- Selected chips and answers get a light blue wash and a blue edge (label stays ink); the segmented control's selection is one see-through shade that slides between segments. Blue stays reserved for primary actions.
- Card shadow (light mode only): `0 1px 2px` ink at 4% + `0 12px 32px` ink at 7%. Dark mode uses the hairline alone.
- Scrim behind sheets: ink at 40% (light) / black at 60% (dark). Raised shadow for toasts and slider thumb: `0 4px 12px` ink at 18%.
- Fixed sizes: sheet handle 36×5, slider track 4, slider thumb 28 (touch area still 48), progress bar 4, stage dot 24, count badge 22 (18 small, 6 side padding).
- Toasts appear at the **top** (below the notch) so they never cover bottom actions, and stay 4 s. Status color goes on the dot, never the text.
- **Minimum touch target 48 pt** everywhere (decision C5). Capture button 76 pt. Tappable holds are expanded to at least 48 pt hit areas even when the hold is small.
- Primary actions at the **bottom**. Respect safe areas (notch/home indicator) on web too.

## Motion
- **Onboarding climb (D20):** one climb at the end, at 440 ms a move (`motion.wallMove`) and up to 9 moves. After the top-out it waits 700 ms (`motion.wallHold`), then the report rises. Limbs follow a minimum-jerk curve and land by 95% of a move (`LANDED`). "Show my report" skips it. Reduce Motion: no climbing.
- **Outside onboarding (D21):** Home, Crew and Profile never move by themselves. Chalk puff: 450 ms (`motion.pickBeat`), only when giving chalk. Results: the ghost fades in, then moves into place over 800 ms (`motion.avatarMove`). Ape index: the arms go to the climber's height (250 ms), then out or in to their wingspan (800 ms). Camera: a soft white blink (opacity only), and the frame closes in to 96%. The recording ring is linear, because it shows time passing, so it stays with Reduce Motion.
- **Days a week (D21):** the climber hops in 300 ms (`motion.sheet`), and lands straight away with Reduce Motion.
- **Onboarding screens (D20):** they slide on one `spring.settle`, and the main button fades in. A tapped single-choice answer shows for 450 ms (`motion.pickBeat`) first. In the report, only the style map and the title's underline draw in (the map takes 900 ms, `motion.reportDraw`). The height close-up never moves, and in the wingspan one only the arms do (D21), unless it has to zoom out to fit them. Dragged values follow the finger, and only a quick release carries on.
- **Welcome scene (D19):** plays once and ends at 4.65 s (`CUE` in `ClimbHero.tsx`). Keep it under 5 s, or it needs a pause button. Only transforms and opacity move. Reduce Motion shows the last frame.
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
- **Capture:** opens a choice with a **Route photo** / **Video** segmented control, Route photo by default. The demo's full-screen camera (D21) labels them **Photo** / **Video**.
- **Profile:** body profile, progress charts (pillar scores over time), settings, feedback, privacy.
