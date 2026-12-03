# UI revamp (side track, branch `feat/ui-revamp`)

> Not a numbered BUILD_PLAN step. Branched from `feat/glass-materials` (05 + 05b), so it builds on every primitive that exists today. Merge order: 05 → 05b → this.

## Prompt (what was asked)

> Revamp the Cruxshot UI with `/ui-workflow fluid`. Keep every rule in `CLAUDE.md` and every decision in `docs/product/decisions.md` (brand colors, system font G11, glass D1, 48 pt targets C5). Give the app a distinct identity drawn from indoor bouldering itself, not a generic cream-and-accent kit. Make it feel physical: springs, interruptible gestures, press feedback. Prove it with screenshots at 375 / 768 / 1440 px, in light and dark mode.

## What "the UI" is today

No product screens exist yet (tab shell is step 06). The UI is:
- `src/theme/tokens.ts`: colors, materials, spacing, radii, type, motion.
- 12 primitives in `src/components/ui/`: Button, Card, Chip, SegmentedControl, TextField, Text, Sheet, Toast, Slider, ProgressSteps, Material/MaterialSurface, GlassBackdrop.
- `app/index.tsx` (placeholder home) and `app/_dev/gallery.tsx` (component gallery).

So the revamp changes the **design language** (tokens + primitives) and the two screens that exist. Real screens inherit it later.

## Scope

In: token additions (shape, elevation, motion springs, type treatments), restyled primitives with every state, a new `GradeBadge` primitive (the name design-system.md uses; it wins over this plan), a revamped home placeholder and gallery, motion pass.
Out: new routes, tab shell (step 06), auth, data. No new brand colors. No custom font unless approved as a decision.

## Phases (from /ui-workflow)

| # | Phase | Output |
|---|---|---|
| 0 | Preflight | Playwright ✅, impeccable ✅, frontend-design ✅, apple-design ✅, emil-design-eng ✅, break-ui ✅, web-design-guidelines ✅. Missing: /remix, taste-skill, review-animations (covered by emil-design-eng). |
| 1 | Context | CLAUDE.md, decisions.md, design-system.md, screens.md, tokens, primitives. Before-screenshots taken. |
| 2 | Brief | Inferred from docs (below). |
| 3–4 | Inspiration + direction | Two directions, one recommended. **Pause for approval.** |
| 5 | Build | Tokens first, then primitives, then home + gallery. Tests updated. |
| 6 | Motion | Spring press, sheet momentum, chip/segment transitions, reduced-motion. |
| 7 | Verify | Screenshots 375/768/1440, light + dark, states, keyboard, console. |
| 8–9 | Critique + fix | impeccable audit + web-design-guidelines, up to 3 loops. |
| 10 | Report | Screenshots, changes, open issues. Docs updated (design-system.md, decision if any). |

## Brief (inferred)

- **Who / job:** indoor boulderers mid-session, chalky hands, phone in one hand. Job: get from "stuck on this problem" to "here's a suggested beta" fast.
- **Feeling:** grippy, confident, coached.
- **References:** the gym itself: route tape, T-nut bolt grid, setter's grade tags, chalk.
- **Constraints:** brand 3 colors, system font, tokens only, WCAG AA, 48 pt targets, glass only over media.
- **Platform:** mobile web PWA first (iPhone Safari, Android Chrome), Expo Go, desktop web as secondary.

## Done when

The quality checklist in the ui-workflow skill passes, lint + typecheck + tests pass, and screenshots at all three widths in both modes have been reviewed.

## Progress (2026-11-28)

**Direction approved: Chalk & Glass** (over "Setter's Tape"). Soft and airy: pills for every control, 20-pt cards with a hairline edge and resting shadow, the wall photo as the Home hero with glass chrome only over it (D1). Engine: Impeccable + apple-design (frontend-design not installed).

Deviation from the option as pitched: the gym-wall photo is dev-only (CC BY-SA, `assets/dev/ATTRIBUTION.md`), so **production Home shows a designed empty hero** and dev shows the photo labelled "Sample wall" with credit.

| Phase | Status |
|---|---|
| 0–4 | ✅ Preflight, context, brief, direction approved |
| 5 Build | ✅ Tokens (`hairline`, `focusRing`, `shadow.card`, radii 14/20/28/hero 28, `type.display` + size-specific tracking, `spring`, `layout.maxContent`, `size.gradeBadge`). New `PressableScale` (spring press on touch-down, hover wash, keyboard-only focus ring via `src/lib/focusVisible`, disabled dim) under Button, Chip, SegmentedControl. New `GradeBadge`. Card/TextField restyled. Home + gallery rebuilt. design-system.md updated. |
| 6 Motion | ✅ Spring press, sliding segmented thumb, sheet velocity handoff + rubber-band + momentum return. ⬜ `/review-animations` not yet run (skill not loaded in that session). |
| 7 Verify | ⬜ **Blocked on Playwright MCP** (`claude mcp add playwright npx @playwright/mcp@latest`, then restart). Screenshot `/` and `/_dev/gallery` at 375/768/1440, light + dark, plus prod-mode empty hero, `/break-ui`, Tab order, console. |
| 8–9 Critique + fix | ⬜ `/impeccable audit` + web-design-guidelines, independent reviewer subagent, up to 3 loops |
| 10 Report | ⬜ |

lint ✅ (1 pre-existing warning) · typecheck ✅ · tests ✅ 69/69.

**Check first in Verify:** segmented thumb alignment (border offset maths), focus ring not clipped by `overflow: hidden` on glass buttons, hero aspect at 1440, toast radius 20 with multi-line text, dark-mode card edges.

## Progress (2026-11-29): overhaul pass, "Sharpen Chalk & Glass" (approved)

Ran `/ui-workflow` again. Verification used `playwright-core` driving local Edge from the session scratchpad, because the Playwright MCP still isn't installed. Before screenshots showed the revamp worked but was generic: every control was the same beige pill, the hero never showed the product, phones had a dead gap, and 1440 was a stretched phone column.

- **Bug fixed:** on web the hero/demo photo rendered at its natural 1280×720 and was clipped (`absoluteFill` doesn't size an RN-web `Image`). Now `width/height: 100%`, so "cover" really covers.
- **Distinct control families:** outlined secondary, white fields with `controlEdge`, squared grade tags, designed disabled state (button + slider), one-line segments.
- **Home:** example `BetaDots` over the wall, a Photo → Holds → Beta strip, two columns from 1024 px. Hero is one `role="img"` with a full description and no tab stop.
- **Motion:** staggered fade-in of beta markers, Reduce Motion respected.
- **Verify:** 375/768/1440 × light/dark, Tab order (Read a route → Component gallery), focus ring visible, no horizontal overflow, console clean except Reanimated's dev-only reduced-motion warning.
- **Critique:** web-interface guidelines found nothing above low. Impeccable audit 17/20 (Good); P2 slider-disabled fixed.

lint ✅ (1 pre-existing warning) · typecheck ✅ · tests ✅ 74/74.

**Still open:** disabled **glass** Button still dims via opacity (D1 says glass can't be dimmed; pre-existing). Production empty hero is only unit-tested, not screenshotted. Real-device checks (iPhone Safari, Android Chrome, Expo Go), and touch gestures (sheet, slider) were not exercised, only emulated viewports.

## Product demo (2026-11-29, dev-only)

**Approved exception to "don't pull work forward":** a clickable demo of every Phase 1 screen with mock data, so the product can be seen end to end before steps 06–38 build it for real. Scope chosen: full app including onboarding; lives in the app; audience = the developer (honest about mock data).

- **Where:** routes in `app/_dev/demo/` (redirect home in production, like the gallery); demo-only code in `src/dev/demo/` (mock data, `DemoScreen`, AI-state panels, `HoldOutlines`, `Skeleton`, `ReachFigure`, `DemoTabBar`). Entry: Home → "Product demo" in dev, or `/_dev/demo`.
- **Screens (19 routes):** hub · welcome · sign-in (email → code) · birth-date → under-13 block / guardian (13–17) / terms · onboarding ①–④ · tabs Home, Capture, Profile · route/holds · route/beta · review/trim · review/processing · review/results.
- **Rules shown working:** "suggested" wording; at least 1 positive and at most 3 improvements; pillar bars, not one grade; Reduce Motion turns auto-play into step-through; minors don't see the training opt-in and can't capture before consent; units with ape-index labels (C12); glass only over media; every AI screen has a **Preview state** switch (Ready / Loading with live stages / Low confidence / Error / Empty).
- **Verified:** screenshots of all routes at 375 light + dark and 1440; full click-through (sign-up → onboarding → capture → holds → beta → trim → processing → results → Show me) with no console errors; keyboard order on forms and the beta player.
- **Not real yet (by design):** camera, uploads, AI, accounts, persistence (state is in memory and resets on reload). The avatar is a stand-in (`ReachFigure`, `Skeleton`); the real ones are steps 10–11 and 31/36. Hold boxes stand in for polygons. Tapping individual holds isn't wired.
- **When real steps land:** reuse the layouts, but promote pieces properly (e.g. `PillarBar`, `MomentCard`, `MoveCard` into `src/components/ui/`, overlays into `src/components/overlay/`) with tests. Don't import from `src/dev/` in product code.

## Setter's Sketchbook (2026-11-29, decision D5)

`/ui-workflow` again. The developer chose: the sketch look everywhere, handwritten titles, and keeping the B3 mountains.

- **Climber:** new art with joined shoulders, neck and hips, draped shorts, matching elbow and knee widths, and new hands, shoes and curls. Spring-driven motion (see design-system.md). Topping out now shows both hands on the finish jug with the feet on their holds; before, the head hid the jug and the feet lifted off.
- **Bugs found while checking:** (1) on web, the new paper layer hid everything typed into text fields (fixed, tested). (2) Going back from the top made the pose jump (older bug; it now lets go first). (3) At 320 px, stats were cut to "17…", a long gym name pushed its row label out, and a long glass label spilled off the photo. (4) Endless breathing broke WCAG 2.2.2, so it's now one breath per move.
- **How it was checked:** `playwright-core` with local Edge, because the Playwright MCP isn't installed. Home, onboarding, review results and Welcome at 375, 768 and 1440 px in light and dark; most other demo screens at 375 px light only; some AI states, Tab order for the first five stops on Home, and long text at 320 px (swapped into the mock data as the page loaded; no toggle added). `review-animations` can only be started by the user, so its written standards were applied by hand. The Impeccable detector found nothing in the source. The scored `/impeccable audit` report and a file-by-file web-guidelines review were **not** done.
- **Motion on the web dev server:** about 60 fps. Each tap can still pause for one short stretch (53–62 ms at worst in three runs, down from 73–77 ms) while React shows the next question, because web runs both on one thread. Not measured on a production build or a phone.
- **Still open:** real-device checks, 200% text size, the full scored audits, very long gym names (still cut short in the Profile row and on Capture at 320 px), a new contrast check for text directly on the mountains, curl-style loading and empty states (not built), and the missing B3 log entry. Nothing in `src` or `app` uses `@expo/vector-icons` any more, so it can probably be removed.

## Back to glass, pen as an accent (2026-11-29, decision D6)

The developer liked the art, but found the sketch look everywhere "doing too much". Controls went back to their glass versions (keeping the long-label and typing fixes), main panels became frosted `panel` glass, and uneven outlines now appear only on the onboarding wall. The climber, titles, underlines, icons and score scribbles stayed. The hatching and pen-drawn separators were deleted. The sections above describe the earlier look.

**Still needs a real device:** scrolling with several glass panels on screen (iOS 26, older iPhones, iPhone Safari). Android app builds show the panel tint without blur, because pages aren't inside a `GlassBackdrop`; contrast is tested without blur.

## Onboarding finale: the fall into Home (2026-11-30)

"Start climbing" now dissolves the wall, the climber slips and falls, and the camera pans down into Home until they drop off the bottom of the screen. Code: `src/dev/demo/climb/Finale.tsx` (stages and overlay) and `fall.ts` (math, tested).

- **No flash:** a copy of the mountains fades in over onboarding, so no glass is ever faded. Home loads behind it, already one screen down. The fall starts when Home has rendered (or after 1.5 s at most).
- **One clock** drives the fall and the camera, so they can't drift apart. Gravity is constant, and tests check that the climber never drifts up the screen.
- **The mountains sink as you climb** (up to 75% of their height, onboarding only) so there is something to pan down to. The artwork is unchanged, and they finish in their normal place on Home.
- **Times:** `motion.finaleFade`, `finaleSlip` and `finaleFall` in `tokens.ts`. The camera time (1.2 s), gravity and tumble are in `fall.ts`.
- **Reduce Motion:** a cross-fade only. **Double taps** are ignored, **Back** during the fade cancels it, and **Home can be tapped** while the climber is still falling.

**Still needs a real device:** smoothness in a release build (iPhone Safari, an older Android, iOS 26 glass while it moves), the climber lining up exactly when the wall fades (Android especially), no screen slide underneath, and the haptic as the hands let go.

## Solid content boxes (2026-11-30, decision D7)

Cards, lists and Home tiles are solid again on every page, so the mountains don't show through them. Controls, the tab bar and sheets stay glass. The "Back to glass" section above describes the earlier frosted panels. With fewer blurred layers, scrolling and the finale have less to draw, but both still need checking on a real device.

## Home highlights (2026-11-30, decision D8)

**D21 replaced these cards:** the week card is now a ridge (`WeekRidge.tsx`), and `WeekSummary.tsx` is gone. The tiles are in `StatTile.tsx`.

Home now opens with a greeting, a week card and two stat tiles, based on the developer's reference. Week math and text are in `src/dev/demo/week.ts` (tested, including clock changes), and the cards are in `WeekSummary.tsx`. The empty state keeps the week card but hides the stats, so new climbers don't see a row of zeros.

- **Sample dates:** the demo's "today" is the latest Friday (`sampleToday`), so the week card and history always agree. The real Home must use the real date.
- **Open:** where the real numbers and the name come from (pending decision H1).
- **Still needs a real device:** the fall into the new Home. On the dev server, without recording, 1 run in 5 had an 83 ms pause near the end (0 in 5 without the new cards). Also check large text sizes and the today ring (`outline` styles) on iPhone and Android.

**Update (2026-11-30, D9):** the highlights now use the same solid cards as every other box, with blue numbers, and say "climbs" instead of "sends". The ink cards and the blue tile are gone.

## Softer mountains (2026-11-30, decision D10)

The mountains are closer to the sky color, their shadow lines are fainter, and dark mode's bright edges are dimmer. Only the `scenery` colors and shadow opacity in `tokens.ts` changed. To tune them, change the faces for overall strength and `scenery.shadow.opacity` for the lines. Keep the colors solid. Check outdoors or in bright gym light on a phone: the back ridge is faint in light mode.

**Update (2026-11-30, D11):** the mountains now look like they're behind fogged glass. The edge lines and shadows are gone, and each ridge fades out softly. To tune them, use `scenery.layers` (strength; update `tokens-test.ts` too) and `scenery.fog.radius` (softness) in `tokens.ts`. `scenery.shadow`, `edge` and `edgeWidth` no longer exist. Don't build the fade from faint layers of the ridge's own color: rounding tints it purple and green, so use the mask. Still to check on real phones: how the masks look in Expo Go and iPhone Safari, and how smooth the fall is on a slower Android.

**Update (2026-11-30, D12):** the fogged mountains were too faint, so the color steps between them are bigger and the fade is 20 px. If they need tuning again, change the steps between colors first, then `fog.radius`.

**Update (2026-11-30, D13):** the mountains are a bit more defined. The fade is 12 px, and the back ridge stands out more from the sky. Around 8 px, the edges stop looking fogged. Still to check on a phone, in both modes.

**Update (2026-11-30, D14):** each ridge has a fine line along its crest, and the fog is unchanged. To tune the lines, change `scenery.crest` (strength; update `tokens-test.ts` too) or `scenery.crestWidth`. Check the lines on a phone, including during the onboarding fall.

**Update (2026-11-30, D15):** D14's lines were too defined, so their colors are now halfway to the ridge colors. The width is still 1.5 px, and the fog is unchanged. D13 (no lines) was too soft and D14 too strong, so tune between them.

**Update (2026-11-30, D16):** the original cut-paper mountains are back for now, so the tuning notes for D10–D15 above no longer apply. `scenery.layers` (`face` and `edge`), `edgeWidth` and `shadow` are back in `tokens.ts`, and `fog` and `crest` are gone. To bring back D15's fog, run `git apply --ignore-whitespace docs/archive/fogged-mountains-d15.patch` from the repo root (add `--check` first to test it), then log the change as a new decision.

**Update (2026-11-30, D17):** the mountains are now as light as the clouds in the developer's reference: clean edges, with each ridge fading down into the sky. To tune them, change `scenery.layers` (strength at the crest) or `scenery.fade` (how far down the fade goes) in `tokens.ts`. To go back to D16, run `git apply --ignore-whitespace docs/archive/cut-paper-mountains-d16.patch` from the repo root (add `--check` first to test it), then log the change as a new decision. D15's fog patch was made against D16's code, so go back to D16 before using it. Checked in Edge at 390 px (Welcome, onboarding, Home) and 1440 px (Welcome), light and dark. Still to check: real phones (gradients in Expo Go and iPhone Safari, and the light back ridge in bright gym light) and the onboarding fall.

## Onboarding answers (2026-11-30, decision D18)

> **Mostly replaced by D20 (below).** The guide, its bubble, `GradeTags`, `open` and the moves between questions no longer exist.

Each question now has its own kind of answer, and on phones the climber is a guide between moves.

- **Code:** `climb/answers/` has the answers (`Body`, `GradeTags`, `Choices`), dragging (`DragValue`, with its math in `drag.ts`) and the drawings (`art.ts`, `Drawing`). `stand.ts` has the standing poses, which use the same puppet (`ClimberArt`). `GuideWall` and `GuideBubble` are the guide. The wall's timing is in `onboarding/index.tsx`.
- **One climber:** `ClimbWall` draws the climber outside the wall's fading layer and moves them between the guide and the wall (`open`). `GuideWall` must stay in the wall layer's top-left corner. At `open = 1`, the climber's position must match `Finale.tsx`.
- **`step` and `shown`:** `step` is where the climber is heading, and `shown` is the question on screen. They differ only during a move. If a move never lands, the question appears after 2.5 s anyway.
- **Bugs found while checking:** glass blurred the drawings on web, a spread in the gesture options broke the build (typecheck and lint missed it), and the big number was cut off at 320 px.
- **How it was checked:** `playwright-core` with Edge (the Playwright MCP isn't installed). All 12 screens at 390 px light, most at 390 px dark, 320 and 375 × 667, and a few at 768 and 1440 px. A full run from height to Home with mouse drags, plus Tab order on height, Reduce Motion, editing, double taps, skipping, and going back mid-move.
- **Differs from the spec:** `docs/features/onboarding-profile.md` still says at most 4 screens. The demo already had 11 questions. Settle this before building the real onboarding.
- **Not done:** `review-animations`, the scored Impeccable audit, the web-guidelines review, `break-ui`, and large text.
- **Still needs real phones:** dragging the height tape inside the scrolling page (iOS and Android), the flick on the grade tags, haptics, the stretched arms at extreme wingspans, VoiceOver and TalkBack, large text, and how smooth the wall is in a release build on a slower Android.

## Feedback round (2026-11-30, decision D19)

This replaces parts of the section above: the wingspan grips, setter's map, glass choices and injuries question are gone, and there are 10 moves.

- **Climber:** redrawn with `build.py` and `render.js`. `HIP_W` (5.5) in `pose.ts` and `stand.ts` must match the seat in `build.py`. The climbing stance is now `HIP_BELOW` 77, `LEG` 51 and `FOOT_X` 26. Any taller stance we tried (hips 1 to 3 px higher) overstretched a limb, which `pose-test.ts` catches.
- **Wingspan:** the tape is first in the card, because at 375 × 667 it was below the fold.
- **Gym search:** `findGyms` and `firstGyms` in `Choices.tsx`, with made-up gyms in `gymDirectory`. Crew's gym chips still use the short `gyms` list.
- **Welcome:** `ClimbHero.tsx` reuses the wall pieces from `ClimbWall.tsx`. To replay, the climber lets go of the top before climbing down, because the pose only works that way round.
- **Sign in:** `SignInButtons.tsx` is UI only. Before connecting it, check each company's button rules. Google's docs disagree on whether custom web buttons are allowed (its newer guide says no). App Store rules may also require an option like Sign in with Apple alongside the others.
- **How it was checked:** `playwright-core` with Edge. Screenshots at 320 × 568, 375 × 667, 390, 768 and 1440 px in light mode, and 390 px in dark mode (not every screen at every size). Also mouse drags, arrow keys, ft/in, gym search, pins, all four sign-in options, gym question to Home, replaying Welcome mid-climb, and Welcome with Reduce Motion.
- **Not done:** real phones, screen readers, large text, `review-animations`, `break-ui`, the scored Impeccable audit and the web-guidelines review.

## Onboarding report (2026-11-30, decision D20)

**D21 replaced** the research page's layout, the still wingspan picture, the day dots, the grades' colors, contours and foil, and the gym passes.

17 screens: 13 questions, a research page, the safety page, one climb, then the report.

- **Code:** `climb/questions.tsx` has the questions in order. `onboarding/index.tsx` runs the slides, climb and report. `analysis.ts` has the report's rules (pure and tested), shown by `Report.tsx` and `StyleMap.tsx`. `Insight.tsx` is the research page. `answers/GradeCards.tsx` replaces `GradeTags`.
- **Close-ups:** `closeup.js` makes `closeup-stand.png` (and since D21, the `span-*.png` layers instead of `closeup-span.png`) from the climber's own parts. Run it again after changing the climber. If you change the crop, check that the line still touches the top of the head.
- **Sliding:** `{step, panes}` is one state, and `go(from, to)` ignores a second tap. `footerSpace` is fixed, so nothing jumps when a button appears. Glass slides but never fades.
- **Letting go of a drag:** the gesture reports the last speed it saw, even if the finger then stopped. `releaseSpeed` ignores it after 80 ms without movement, or the ruler overshoots. A quick flick still carries on.
- **Wall tags stay on one line.** They sit in a zero-width layer, so two-line text shrinks to its narrowest. Keep tags short ("3 a week").
- **Also fixed:** in dark mode, the browser's own dark outline hid `TextField`'s focus ring. This affected every `TextField` on web, not just the demo's.
- **How it was checked:** `playwright-core` with Edge. Height to Home at 320 × 568 (light), 375 × 667 (light), 390 (both modes), 768 and 1440 px (both modes), plus 390 px with Reduce Motion. Sign-up screens at 375, 390, 768 and 1440 px in both modes (looked at: 390 in both, 375 and 1440 light, 768 dark). Also quick and paused drags, double taps, Back mid-slide and during a pick, "not sure" answers, V11+, extreme heights and wingspans, ft/in, gym search and scrolling, the under-18 path, editing from Profile, and Tab order on four onboarding screens. Web and iOS production bundles build.
- **Research:** only the study's abstract was read. We didn't see Qoves's onboarding first-hand, only reviews of the app. The other app write-ups come from third parties, and none measured conversion.
- **Still needs real phones:** Liquid Glass on iOS 26, haptics, frame rate, Expo Go, VoiceOver and TalkBack, and large text. Glass doesn't react to touch (`isInteractive`) yet: `GlassLayer` turns off touches, so it would need changes to the shared controls.
- **Not done:** `review-animations`, `break-ui`, the scored Impeccable audit and the web-guidelines review.

## A livelier app (2026-11-30, decision D21)

Simpler onboarding pages, and the rest of the demo made as hands-on as the onboarding.

- **Wingspan:** `closeup.js` makes the figure's layers, and `SpanFigure.tsx` puts them together. `spanScale` stretches the arms, and `spanZoom` zooms out when they don't fit. `FINGERTIP` in `stand.ts` is where the hand drawing ends, **measured from the picture (8.7)**. It used to be 11, so the arms were drawn too short. If you redraw the hand, measure it again: the test checks the math, not the picture.
- **Ridges:** `Ridge.tsx` is shared by `WeekRidge` (Home) and `PillarRidge` (Profile).
- **Camera:** `camera.ts` and `trim.ts` have the rules (pure and tested). The tab bar hides while the camera is busy.
- **Holds:** `nearestHold.ts` picks the hold, and `HoldPicker.tsx` goes **over** `WallPhoto`, not inside it: screen readers treat the photo as one image. **Conflict:** C5 and the design system say each hold gets its own touch area of at least 48 pt. The holds are too close together for that, so one layer picks the nearest hold within 24 pt. Settle this before step 28.
- **Review:** `Skeleton` can start from another pose (`from`) and moves with transforms only. `MomentTimeline.tsx` is used while processing and in results.
- **Crew:** a post still holds only its approved fields (a test checks). Photo crops for the demo are kept outside posts, in `sampleCrops`.
- **Space key:** react-native-web only lets Space press buttons. `src/lib/spaceToPress.ts` adds checkboxes, radios, switches and tabs. The native version does nothing, because the system should handle it (not checked on a device).
- **Open:** a logo field for gyms, and permission to use real logos. The 10 logos are original drawings for made-up gyms.
- **Short screens:** Trim's preview is 36% of the screen's height, so the filmstrip stays in view. When it was a full square, the filmstrip sat under **Analyze climb** at 320 × 568 and 1440 × 900. While analyzing, the stages come before the picture. Capture's frame ends above the controls. The research chart is drawn on its own layer (`drawing` in `Insight.tsx`), so it can't hold the chart open at an old height.
- **Focus rings:** list rows used to clip theirs, and in light mode the ring almost disappeared over the camera's dark roof. Both are fixed in `PressableScale`. The ridges, rulers, trim handles and hold picker draw their own rings, without the band.
- **How it was checked:** `playwright-core` with Edge, phones emulated.
  - **Onboarding,** height to Home: 320 × 568, 768 (light); 375 × 667, 1440 (dark); 390 (both); 375 × 812 with Reduce Motion. At 390 in light mode, the outer fingertips match the ends of the line within half a pixel at 120 and 230 cm.
  - **Holds, Trim, Analyzing, results, Crew and Profile:** the same six sizes and modes, plus 375 × 812 with Reduce Motion. Home and Capture: the same six sizes and modes, without the Reduce Motion run. Not every screenshot was looked at.
  - **After those runs:** holds to results was run again at all six sizes after the layout fixes, and Home and Capture at 320, 375 and 390 (both modes). After the research page fix, the wingspan, research, days and gym pages were checked at all six sizes, and all of the onboarding again at 390 (both modes) and with Reduce Motion. The focus rings were then checked on seven controls at 390 in both modes.
  - **Also:** recording limits, leaving while recording, trim limits, the under-18 locks, Space and Enter, up to 14 Tab presses on eight screens, the AI states on holds and results (and the error while analyzing; only looked at in light mode), and Profile in ft and in. Simulated pinch zoomed, but never far enough to change the selected zoom button.
- **Not explained:** once, the test browser closed right after tapping Home's **Review a climb**. It didn't happen in later runs, and the cause wasn't found.
- **Still needs real phones:** a real pinch, haptics, frame rate, Liquid Glass on iOS 26, Expo Go, the Space key on native, VoiceOver and TalkBack (especially the hold checkboxes, which touches pass through), and large text.
- **Not done:** `review-animations`, `break-ui`, the scored Impeccable audit, the web-guidelines review, a full contrast check, Profile with edited or skipped body measurements, and component tests for the new interactive pieces.

## Crew tab (2026-11-30, decision S1)

**D21 changed how Crew looks,** not its rules.

A dev-only concept for a social tab: a feed, posts with comments, finding and approving climbers, climber profiles and a New post form. Technique Review results also have **Share this climb**, which fills in only the clip, title, gym and grade.

- **Code:** rules and sample data are in `src/dev/demo/crew/`. Routes are `(tabs)/crew.tsx` and `crew/` in `app/_dev/demo/`. Don't add `crew/index.tsx`: it would have the same URL as the tab.
- **Rules:** the feed, profiles and direct links all use `canViewPost` in `state.ts` (tested). `CrewGate` wraps all five screens and hides them from under-18s (tested). Missing, private and blocked posts show the same "Not available" page, and so do missing and blocked climbers. A climber you don't follow shows only their name and a follow button.
- **Simulated:** people, posts, approvals, reports and video (a still of the sample wall). Nobody ever approves your requests. Everything is in memory, so reloading resets it, and so does "Start from Welcome".
- **Not built:** loading state, unblocking, notifications, and anything on a server. Real posting also needs moderation, a decision on how long shared videos are kept (raw videos are deleted after 30 days), and deletion that covers posts and comments.
- **Still needs checking:** screenshots and a click-through at 320–1440 px in light and dark mode, large text, keyboard and screen readers. On real phones: four tabs at 320 px, the keyboard over the caption and comment boxes, scrolling with several posts, and the onboarding finale with the fourth tab.

## Strava-style Crew, one liquid lens, archetypes (2026-12-02, decisions D23–D27)

- **Liquid lens (D23):** `src/components/ui/useLiquidLens.ts` drives the tab bar and `SegmentedControl`. Tune the drip with `liquid.drip` in `tokens.ts` (`lead`/`trail` for taps, `dragLead`/`dragTrail` while dragging, `squash`). Measured in Edge at 390 px: a segment stretches to about 1.2× its width, a tab to about 1.7×, then settles with a small wobble.
- **Capture (D24):** follows the mode. **Days (D24):** `DaysTile` in `HomeTiles.tsx` is a ring drawn with SVG arcs; the letters are app text, because SVG text falls back to a serif font on the web.
- **Crew (D25):** `crew/types.ts` (sessions), `state.ts` (`sessionStats`, `pyramid`, draft helpers), `GradeStrip.tsx` (strip + stat row), `CrewButton.tsx` (people button with the request count). `ClimbBanner.tsx` became `GradeStrip.tsx`, and `CrewStrip.tsx` became `CrewButton.tsx`.
- **Archetype (D26):** `climb/archetype.ts` (questions, help text, scoring, drills; tested in `archetype-test.ts`). The "?" lives in onboarding's `TitleBlock`. The report's trait bars are in `Report.tsx`.
- **Climb (D27):** the full-screen pop is in `onboarding/index.tsx` (`POP`, `POP_FROM`). Pose changes are in `pose.ts` (two-stage high step, `within`, `POLE`). The pose and fall rules were checked by re-running the same checks as `pose-test.ts` and `fall-test.ts` over the new code, and by drawing the frames.
- **How it was checked:** typecheck and Prettier pass. **Jest and ESLint were not run:** both need the Windows `node_modules` (a native resolver), so run `npm run lint && npm test` on the dev machine. Screens were checked in Edge at 390 px in light and dark mode: Crew feed, Log a session (adding climbs), Capture, Profile (days ring, archetype), a scenario question with its help open, and the full-screen climb.
- **Not done:** real phones, screen readers, large text, 320 and 1440 px, `review-animations`, `break-ui`, and the Impeccable audit. The post and climber pages reuse the new card but weren't looked at.

**Update (2026-12-02, D28):** the onboarding finale (the fall into Home) is wired back to "Start climbing" in `onboarding/index.tsx` (`finish`). Checked in Edge at 390 px light: report → wall → slip and fall → Home.

## Holo cards, a sleeker figure, the pitch page, colorful onboarding (2026-12-02, D29–D32)

- **Holo (D29):** `climb/HoloFoil.tsx`, tuned with `gradeCard.foil` in `tokens.ts` (`rainbowOpacity`, `sparkleOpacity`). `mixBlendMode` needs RN's new architecture on native; check it in Expo Go. Climber pages use `HardestTile`.
- **Figure (D30):** `src/dev/demo/bodyShape.ts` (shape, `SHAPE` proportions) and `Skeleton` in `Overlays.tsx`. Previewed offline with the real sample pose, then checked in Edge on results and a key moment's ghost. Gradient ids are unique per figure (`useId`), because SVG ids are page-wide on the web.
- **Research page (D31):** `climb/Insight.tsx`; numbers in `STUDY` (`analysis.ts`), tested.
- **Colors and days (D32):** `onboardingHues` / `hueFor` in `tokens.ts`; the glow is `auroraFor` in `onboarding/index.tsx`; days are `answers/WeekDays.tsx` (now a `fill` step).
- **Checked:** typecheck and Prettier; Edge at 390 px in light (all) and dark (days, research). **Not run here:** `npm run lint && npm test` (needs Windows). Not checked: real phones, 320 and 1440 px, large text, screen readers.

## Alpine sky and the four-color rule (2026-12-02, D33)

- **Sky and mountains:** `MountainBackdrop` draws the sky gradient; colors are `scenery.sky` / `scenery.layers` / `skyFade` in `tokens.ts`; the height is `sceneHeight` in `ridges.ts` (tests updated).
- **Palette:** `onboardingHues` / `hueFor` were removed. Onboarding uses `skyGlow(colors.accent)` and a solid `tint` progress bar; answer badges are blue. Crew avatars use `tint`.
- **Home:** `StreakCard` (restored Dec 3) and `RouteMap` from `src/dev/demo/HomeHero.tsx`. `HomeHero` is unused for now.
- **Profile:** the hero is in `profile.tsx`.
- **Font:** Fraunces SemiBold via `@expo-google-fonts/fraunces` (`TitleFont.tsx`, `titleFamily` in `tokens.ts`). `assets/fonts/BricolageGrotesque-*` is no longer used.
- **Hub:** screens recaptured on Dec 2 (light and dark). The GIFs still show the earlier animations, because the browser pane was hidden, which pauses animation.
