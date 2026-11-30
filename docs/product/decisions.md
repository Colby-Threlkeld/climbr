# Decisions log

> The record of every product and engineering decision. If code or another doc disagrees with this file, this file wins. Flag the conflict, don't silently pick. New proposals are added under **Pending** marked 🔶 DECISION until the founder confirms them.

## Product decisions (finalized November 2026, spec v3)

| Decision | Final call |
|---|---|
| Scope | **Indoor bouldering gyms only.** No outdoor, no ropes |
| Partner gym | Secured, plus a strong climber/setter |
| Project intent | **Startup** |
| Weight | **Not collected** |
| Route selection | Assisted (tap a hold color, adjust, mark start/top) |
| Max video length | 60 seconds (analyzed/trimmed range) |
| Avatar | 2D ships in Phase 1. 3D R&D runs in parallel (`docs/ai/avatar.md`) |
| Hero feature | Decide after testing: build and test both, polish the winner |
| Differentiators | Keep all three (`overview.md`) |
| Raw video retention | 30 days, then auto-delete |
| Minimum age | 13+. Ages 13–17 need parental consent (`docs/policies/privacy-safety.md`) |
| Training data | Opt-in, off by default, adults only |
| Wingspan display | Approximate (≈) with an adjust slider |
| AI hosting | Modal |
| Brand colors | White `#FFFFFF` · Ink `#141414` · Blue `#0A5CD8` (mist `#F5F5F7` in dark mode). Changed Nov 29, 2026, see **B1** (`docs/design/design-system.md`) |
| Business model | None yet, free through Phase 2 (`roadmap.md`) |
| Engineering defaults | Accepted as written in `docs/architecture/conventions.md` |

## Audit decisions (confirmed November 2026, docs restructure)

These resolve contradictions and gaps found when the spec was split. IDs (C = contradiction, G = gap, O = outdated) are referenced from other docs.

### Tools and setup
| ID | Decision |
|---|---|
| C1 | Python packages are managed with **uv** (not pip + venv). |
| C2 | Python lint **and** format with **Ruff only** (no Black). |
| C3 | The Expo app is scaffolded **at the repo root**. There is no `cruxshot/` subfolder. |
| C10 | Web hosting is **Vercel**. |
| O3 | ~~The repo stays in OneDrive.~~ **Superseded Nov 2026 (step 02):** the repo lives **outside OneDrive** at `C:\dev\cruxshot`; GitHub is the backup. Reason: npm deletes a `node_modules` junction on every install ("Removing non-directory"), so there was no reliable way to keep `node_modules` out of OneDrive sync. |

### Data and contracts
| ID | Decision |
|---|---|
| C4 | `shared/schemas/` (JSON Schema) is the **only** contract. The worker uses **generated** Pydantic types; no hand-written shared schemas in `worker/coach/`. |
| C6 | Route ratings are stored **only in `feedback_ratings`**. `route_scans` has no rating columns. |
| C9 | A move is `{limb, from_hold, to_hold, pose, tip}`. A hold is `{id, polygon, center, bbox, color, type_guess, confidence}`. |
| G1a | `jobs` has `gpu_seconds numeric` and `llm_tokens int` from day one. |
| G1b | A `wingspan_estimate` job's `target_id` is the user's `body_profiles.user_id`. |
| G3a | `profiles` gets `disclaimer_accepted_at` and `terms_accepted_at`. |
| G3b | `profiles` gets `video_retention` (`'30d' \| 'keep' \| 'delete_now'`, default `'30d'`; minors forced `'30d'` or `'delete_now'`). `technique_reviews` gets `video_deleted_at`. |
| G4 | Timed cleanup uses **pg_cron** scheduled jobs: `wingspan-tmp` older than 1 hour, raw videos older than 30 days (respecting `video_retention`). |
| G5 | New storage bucket **`feedback-screenshots`** for `app_feedback.screenshot_path`. |
| G6 | Phase 1 has a **simple gym picker** (list from `locations`, partner gym seeded). The choice is saved as `profiles.home_location_id` and preselected on each scan. |
| G13 | Job trigger: **database webhook → Edge Function → worker**, signed with HMAC (`WORKER_WEBHOOK_SECRET`). |

### Product and UX
| ID | Decision |
|---|---|
| C5 | Minimum touch target is **48 pt everywhere**, including expanded hold hit areas. |
| C7 | Units are **detected from locale** on the client at onboarding. `'imperial'` is only the fallback. |
| C8 | Phase 1 has **in-app notifications only** ("Your review is ready"). Push notifications are Phase 2. |
| C11 | The **wingspan photo estimate lives in Profile only**, not in onboarding. Onboarding step ① offers **Type it in** or **Skip**. Onboarding stays at 4 screens. |
| C12 | Ape index is always shown **in the user's units with the unit label** (e.g. "+2 cm" or "+0.8 in"). |
| G7 | Raw video uploads are capped at **120 seconds**. The trimmed (analyzed) range is capped at 60 s. |
| G9 | Style is **two chip groups**: "I'm good at" and "I want to improve" (same options). Stored as `styles = {strengths: [], weaknesses: []}`. |
| G10a | Experience options: **"Under 1 year" (`new`) · "1–3 years" (`1-3y`) · "3+ years" (`3y+`)**. Chosen set was "<1y / 1–2y / 3y+"; the middle label is widened to 1–3 years so there's no 2–3 year gap. |
| G10b | Grade picker: **V0–V10 plus "V11+"** (Font optional). |
| G11 | Font stack string is used **on web only**. Native uses the platform default system font (SF Pro on iOS). |
| D1 | **Glass materials (Nov 2026, step 05b).** Chrome that floats over media uses a token-driven glass material: tab bar, toasts, floating controls (`Button variant="glass"`), and short sheets over media (`Sheet material="glass"`). Content stays solid: cards, forms, chips, progress lists, body text, and default sheets. Rendering differs per platform: **Liquid Glass** (`expo-glass-effect`) on iOS 26+, **frosted blur** (`expo-blur` / CSS `backdrop-filter`) elsewhere, and **solid** with Reduce Transparency. The tokens, layout, and contrast floor are the same everywhere. This refines principle 5 ("web and native match"): they match in **structure and readability**, not pixel-for-pixel. Tint is cream/ink only, with an alpha floor (light ≥ 0.65, dark ≥ 0.70) that keeps `textPrimary` at AA over any backdrop. `textSecondary` is not allowed on glass. The orange primary button stays solid and opaque. **Amended Nov 29, 2026 (approved):** instead of the top-edge sheen it is a "lit capsule": 56 pt tall, a white-to-nothing light falloff over its full height (white ≤ 20%), and a soft orange resting shadow. Never blur or translucency, so ink text stays ≥ 6:1. **Amended again Nov 29, 2026 (approved, "Apple-faithful" scope):** glass now covers the whole **control layer**, as in iOS 26: every button, segmented control (glass track + sliding lens), slider thumb (white capsule that turns into a clear lens while dragged), chip, onboarding answer row, nav/back button, the floating tab bar, sheets (floating, inset, glass by default), and toasts. **Content stays solid** (cards, text, fields, lists, grade tags), which is Apple's own rule. The orange primary is now **tinted prominent glass** (`liquid.tint.accent`, alpha ≥ 0.92 so its label stays ≥ 4.5:1 over any backdrop; the accent is blue with white labels since B1). Selected chips/answers are clear glass with a blue wash and a blue edge, label still `textPrimary` (revised Nov 29, 2026: dark ink glass with a white gloss read as an iOS 6 button). Sheets use a denser `sheet` glass that keeps `textSecondary` at AA over the scrim. Disabled glass controls may use a `textSecondary` label (WCAG exempts inactive controls); glass is still never faded with opacity. Plain screens get a faint brand-colored `AmbientBackdrop` so glass has something to refract. All floors are tested in `material-test.ts`. |
| D3 | **Uniform beta markers (Nov 29, 2026, developer's call).** Every numbered hold marker is one cool white `#EEF4FA` with an ink number and ink outline, on every screen. This replaces cyan = left / magenta = right. Hands vs feet stay distinguished by shape (circle vs rounded square); left vs right is given in text (move cards, screen-reader labels) and the legend shows only the two shapes. Single source: `overlay.limb` in `tokens.ts`. Trade-off accepted: left/right can't be read from the wall overlay alone. |
| B1 | **White + blue brand (Nov 29, 2026, developer's call).** Replaces cream `#F4EFE6` and tape orange `#FF5A1F` everywhere, for a cleaner, Apple-like look. Light mode: white page, white cards (hairline + resting shadow), cool gray `#F0F1F4` fills. Dark mode: ink page, mist `#F5F5F7` text. The single accent is blue `#0A5CD8`, chosen deep enough to carry **white** labels at ≈ 6:1 solid and ≥ 4.5:1 as tinted glass over any backdrop (tested). Apple's brighter `#007AFF` was rejected: white text on it fails AA. Ink on this blue also fails, so text on blue is always white (the old "ink on orange" rule is retired). Blue is never body text. Earlier decisions that say "orange" (D1's prominent button, the ghost avatar) now mean the blue accent. Step docs written before this still say orange; this decision wins. |
| B2 | **Apple first-party look (Nov 29, 2026, developer's call: "look like a brand-new Apple-made app").** Amends B1's "white page": the page is iOS's grouped gray `#F2F2F7` (black in dark mode) with white (`#1C1C1E`) cards and **inset grouped lists** (`ListSection`/`ListRow`: colored icon tiles, inset separators, chevrons, red destructive rows), as in Settings, Health and Fitness. Cards lose their border and shadow; corners are 26 pt continuous. Real icons everywhere (`Icon`, Ionicons via `@expo/vector-icons`, which needs `expo-font` + `expo-asset`; SF Symbols on iOS can replace it later). Tab bar = icon over label, active tab blue. Apple's full type scale (title1/title3/callout/caption) plus rounded `stat` numbers. A `tint` color for blue glyphs and links: brand blue in light mode, `#4C8DF6` in dark (brand blue is only ~2.9:1 on dark cards). The ambient backdrop is gone: Apple's grouped pages are flat. Contrast of `textSecondary` and `tint` on page/card/fill is tested. |
| D4 | **Clear glass + solid blue button (Nov 29, 2026, developer's request; reference: Apple Music's iOS 26 tab bar).** Supersedes D1's glass recipe, its tinted-glass primary, and B1/B2's single accent value. **(1) Glass follows the mode:** clear and light in light mode (`#ECECF1` at 60%), smoked in dark mode (`#1C1C1E` at 70%), never white in dark mode. Low blur, because expo-blur's web version adds its own milky fill as blur rises. A bright curved rim and a small shadow, no top gloss. **(2) Selection on glass** (segments, active tab) is a see-through shade (`liquid.lens`), not a white pill; chosen chips and answers keep the blue wash and edge. The active tab's icon is blue and its label is bold `textPrimary`. **(3) The primary button and shutter core are solid, flat `accent`:** no glass, rim, gradient or glow. **(4) `accent` = `tint` in each mode:** `#0A5CD8` light, `#4C8DF6` dark, so buttons and icons always match. **Trade-off:** white on `#4C8DF6` is about 3.3:1, which passes AA only for large text (3:1), so primary labels are 20 pt bold at every size. Never put smaller white text on `accent`. `textPrimary` stays ≥ 4.5:1 on glass, lens and selected glass over any backdrop with no blur (`material-test.ts`). |

### Age and consent
| ID | Decision |
|---|---|
| G2a | Sign-up asks **birth month + birth year**. Age is computed from the 1st of the month (conservative). Under 13 → blocked. Stored as `birth_year` + `birth_month`, never displayed. |
| G2b | Sign-up flow adds a **birth date screen** and, for 13–17, a **guardian email screen**. |
| G2c | **Limited account** (13–17 before guardian consent): can finish onboarding and browse, **cannot upload** photos or videos (enforced by RLS on storage + `jobs` insert, not just UI). |

### Open technical choices and plan
| ID | Decision |
|---|---|
| G12a | Skia vs SVG is decided by a **spike step** (plan step 10) on a real phone. Result recorded here. |
| G12b | Pose model is decided by a **spike step** (plan step 24) on real climbing video. Result recorded here. |
| O1 | The old one-shot kickoff prompt is **replaced by `docs/plan/BUILD_PLAN.md`**. |
| O4 | Wingspan estimation is built in Phase 0, **before** the Phase 0.5 AI-prototype gate, on purpose: it is small and proves the whole upload → job → worker → result pipeline. |

### Spike results
| ID | Result |
|---|---|
| G12a Skia vs SVG | _pending (step 10)_ |
| G12b Pose model | _pending (step 24)_ |

## Still open

1. **Real app name.** "Cruxshot" is a working name. Check App Store, domain, and trademark.
2. **Wingspan photo needs a full-body shot** (head to toe in frame), because the math depends on knowing the user's height in the photo. Flag it if that's a problem.

## Pending 🔶 DECISIONS

_None right now._ Add new proposals here with an ID, the options, and a recommendation.
