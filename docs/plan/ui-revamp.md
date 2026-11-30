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
