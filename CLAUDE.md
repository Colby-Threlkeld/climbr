# CLAUDE.md

Read this every session. Then read **only** the docs your current step lists. Index of all docs: `docs/README.md`.

## Project
**Cruxshot** (working name) is a startup building an AI climbing coach for **indoor bouldering gyms only** (no outdoor, no ropes).
- **Route Reader:** wall photo → hold detection → body-aware suggested beta (numbered dots + 2D avatar).
- **Technique Review:** video → pose tracking → 3 timestamped key moments + ghost-avatar correction.
- **Climber Profile:** height, wingspan, and level drive all personalization.

Built with Expo / React Native (TypeScript), shipped as a mobile **web PWA first** and native later. Python AI worker on Modal. Supabase for auth, db, storage, and realtime. The developer works on Windows.

## Current status
**Steps 03–04 code is on `main`. Step 05** is in PR #5 (Sheet, Toast, Slider, ProgressSteps; Reanimated 4 + Gesture Handler 3). **Step 05b in progress** on `feat/glass-materials`, branched from 05: glass materials per decision D1 (`Material`, `GlassBackdrop`, `useReduceTransparency`, toast on glass, `Button variant="glass"`, `Sheet material="glass"`). The contrast floor is unit-tested and measured ≥ 6:1 over the gym-wall photo in headless Edge. Still needed on real devices for 04–05b: Expo Go, haptics, home indicator, Liquid Glass on iOS 26, and FPS readings.
**Dec 3 (D34–D39), on `feat/apple-look`:** Your Route removed, Profile days heatmap + Technique list, Crew redesign (composer, comments, Instagram-style people and profiles), the woman climber and the "which climber is you" question, holds 64 apart so the climber looks human, intentional haptics (D35 lists every spot), and sign-in's top-out scene.
**The glass look with pen accents (D6)**, the onboarding redesign and livelier demo (D18–D21) and the new Welcome and sign-in screens are uncommitted on `feat/apple-look`; still need real-device checks (`docs/plan/ui-revamp.md`).
**Gotchas:**
- Use `aria-*` props, not `accessibilityState` (react-native-web ignores it).
- Use shared-value `.get()`/`.set()`, not `.value =` (React compiler lint).
- `useAnimatedStyle` only watches shared values it uses directly, not ones read inside a helper function. Use `useDerivedValue` instead.
- Jest needs Reanimated's resolver plus the `jest.setup.js` mocks.
- Never use opacity < 1 on glass; glass controls use `PressableScale glass` (swell + brighten).
- Glass follows the mode, never white in dark mode (D4); the primary button is solid `accent`, not glass.
- Don't start the dev server with `CI=1`: it turns off file watching and serves stale code.
- Glass controls, solid boxes, pen accents (D6, D7): controls use `<GlassLayer tone=…/>` first inside a `PressableScale glass`; cards, lists and Home tiles are **solid** (`PanelLayer`, D7), never see-through. Uneven ink outlines are **only** for onboarding (its wall and answers, D18) and Welcome's climb scene (D19). The clean-edged climber and hold drawings can also be used on Home, Crew and Profile (D21).
- On web, a `TextInput` over an absolute layer needs `position: 'relative'` or the layer hides its text. Wrap an `<Svg>` over glass in a `View`, or the glass blurs it.
- Build new controls on `PressableScale`: on the web, it also makes Space press checkboxes, radios, switches and tabs (D21). To hide a browser's own focus ring, set `outlineWidth: 0` **and** `outlineStyle: 'solid'`, and draw your own ring. TypeScript doesn't check unknown hyphenated props (`aria-…`), so make sure the component uses them.
- A gesture's release speed can be old: ignore it if the finger has stopped (`releaseSpeed`, D20).
- A `TextInput` that draws its own focus ring needs `outlineStyle: 'solid', outlineWidth: 0`, or the browser's outline hides it.
- Don't spread (`...`) into gesture hook options: the worklets compiler fails, and only a real build shows it.
- Lists and settings use `ListSection` + `ListRow` (B2); icons use `<Icon name=…/>` (Ionicons, plus our chalk bag in `glyphs.ts`), never emoji or text glyphs.
- Pass the corner radius to `Material` itself, not only its parent (web blur corners).
- The repo lives at `C:\dev\cruxshot`, outside OneDrive (decision O3, revised).

**Dev-only product demo** of every Phase 1 screen (mock data) lives at `/_dev/demo` (`app/_dev/demo/`, `src/dev/demo/`); see `docs/plan/ui-revamp.md`. It also has the **Crew** social tab, a demo-only concept (S1). Never import `src/dev/` from product code.
**Home highlights (D8, D9, D21)** use sample data only. Don't build them in the real app until pending decision H1 is settled.
**Dec 2026 UI pass:** new title font and clean icons, weekly streak + percentile tiles on Home (sample numbers in `src/dev/demo/percentile.ts`), rank cards (`climb/RankCard.tsx`) for grades on Home, Profile and Crew, History moved to Profile, framed Capture screen, no technique scores on the review, and drag-the-lens on `SegmentedControl` and the tab bar.
**Dec 2026 round 2:** one climbing move per onboarding answer (no fall at the end), multi-pick "what stops you", round-day picker, birth-date wheels (`WheelPicker`), feet/inches by default, sign-in with fanned rank cards, iOS 26-style lifting lens on `SegmentedControl` and the tab bar (`LiquidLens`, `liquid.held`), and a 2D person instead of a stick skeleton in reviews.
**Dec 2 round (D23–D27), uncommitted on `feat/apple-look`:** one dripping liquid lens for the tab bar and every segmented control (`useLiquidLens`), Capture follows the mode, a week ring for climbing days, Crew posts as Strava-style sessions, a five-trait climber archetype with "?" help in onboarding, and a full-screen climb pop with more natural climbing. Typecheck and Prettier pass; run `npm run lint && npm test` on Windows (not run).
- Use `useLiquidLens` for any new selection lens; don't hand-roll another.
- **Four colors (D33):** white, ink, blue, sky tint. Grade colors only on grade cards, badges and strips; red only on small alerts. No per-screen accent colors.
**Next: step 06** once 05 and 05b are ✅.
Update this line and the Commands section at the end of every step.

## How to work a step
1. Open `docs/plan/BUILD_PLAN.md`, find the next ⬜ step whose dependencies are ✅.
2. Read its file in `docs/plan/steps/` and the docs it lists. Nothing else unless you need it.
3. Build **only** that step's scope. If it's too big or blocked, stop and say so.
4. Finish with: lint, typecheck, tests, a manual phone checklist, and the definition of done.
5. Tick the step in `BUILD_PLAN.md` and update **Current status** here.

**Conflicts:** `docs/product/decisions.md` wins over every other doc. Flag conflicts, don't silently pick.

## Non-negotiable rules
1. **Cross-platform:** every feature works on iPhone Safari, Android Chrome, and Expo Go. Platform code goes in `*.web.ts(x)` / `*.native.ts(x)` with a fallback. Check a library's web support before adding it.
2. **Our UI only:** no `Alert.alert`, `Switch`, or native pickers in screens. Use `src/components/ui/`. No hard-coded colors or sizes; use `src/theme/tokens.ts`.
3. **Worker returns data, app renders.** Never generate overlay images or videos server-side.
4. **`shared/schemas/` is the only contract.** Change a schema → `npm run schemas` → update app + worker in the same commit.
5. **Secrets:** only `EXPO_PUBLIC_*` values in the app. Service-role, Anthropic, and Modal keys stay in worker/Supabase secrets. Never commit `.env`.
6. **RLS on every table.** Every new table ships with policies **and** a pgTAP test proving another user can't read it.
7. **Body data** (`body_profiles`, birth date, injuries, wingspan photos) is never logged and never sent to analytics or Sentry. Wingspan photos are deleted right after measuring. **Weight is not collected.**
8. **Copy:** beta is always "suggested," never "optimal / best / correct." Coaching never mentions weight or body shape, and has at least 1 positive and at most 3 improvements.
9. **Minors (13–17):** no training opt-in, no "keep video longer," no uploads until guardian consent. Under-13s are blocked. Enforce server-side.
10. **Brand (decisions B1, D6, D7, D21):** Apple-style glass controls and solid content boxes with clean edges over the mountain backdrop (B3, not logged yet). Pen accents only: the climber and its wall, the onboarding answers' drawings (D18), the climber and holds on Home, Crew and Profile (D21), Bricolage Grotesque large titles (`assets/fonts`, replaced Shantell Sans Dec 2026) with a short clean underline (Home's greeting uses the system font, D19), clean Ionicons icons. Score bars and onboarding choice tiles are solid (D19). Grades use their own solid colors, which aren't a gym's (`gradeCard`, D21). White, ink `#141414`, blue `#0A5CD8` (dark: smoked glass, mist text). White text on blue (never ink), 20 pt bold or larger (D4: dark mode's blue `#4C8DF6` is only ~3.3:1). Blue glyphs/links use `tint`, which always equals `accent`. Never blue body text.
11. **Every AI screen** handles loading (real progress), low confidence, failure + retry, and empty.
12. **Model or prompt changes** need before/after `worker/eval` numbers in the PR.
13. **`src/avatar/` stays renderer-agnostic:** joints, poses, and corrections only, no drawing code.
14. **Metric only** in DB, schemas, and worker. Image coordinates are normalized 0–1. Limbs are `LH | RH | LF | RF`.

## Commands *(app verified in step 02; Supabase/worker verify in steps 07, 16)*
```bash
npm install && npx expo start          # app (press w for web); --tunnel for phone camera (HTTPS)
npx expo install <pkg>                 # add packages (dev: npx expo install <pkg> "--" --save-dev)
npm run lint && npm run typecheck && npm test   # npm run format fixes Prettier/CRLF issues
npm run schemas                        # regenerate TS + Pydantic types
npx supabase start | db reset | test db   # needs Docker Desktop
cd worker && uv sync && uv run ruff check . && uv run pytest
uv run python -m eval.run              # before model/prompt changes
```
Full reference: `docs/dev/setup-windows.md`.

## Definition of done
Works on phone web and Expo Go. Lint, typecheck, and tests pass. RLS tests exist for new tables. AI states are handled. Schemas are in sync and `.env.example` is updated. No body data in logs and no secrets in the bundle. Manual checklist is written. Docs are updated. Full list: `docs/dev/testing.md`.

## Working with the developer
The developer is learning. Explain non-obvious choices briefly and comment the *why* in code. Give exact Windows (PowerShell) commands. Prefer the simplest thing that meets the spec, and justify every new dependency. The repo lives at `C:\dev\cruxshot`, outside OneDrive (decision O3). Never move it back (`docs/dev/setup-windows.md`). Disagree openly with a decision if needed, but don't override it unilaterally.
