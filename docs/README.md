<div align="center">

<img src="docs/assets/readme/logo.png" width="104" alt="Rok app icon: a smiling mountain goat with curled horns on a blue sky" />

# Rok

**Your AI bouldering coach. See the beta. Fix your technique.**

Point your phone at a wall and get a suggested sequence sized to your body.<br/>
Film a climb and get three timestamped moments to work on, with a ghost showing the better position.

[![CI](https://github.com/climbing-project-colby/rok/actions/workflows/ci.yml/badge.svg)](https://github.com/climbing-project-colby/rok/actions/workflows/ci.yml)
![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native 0.88](https://img.shields.io/badge/React%20Native-0.88-0A5CD8?logo=react&logoColor=white)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Platforms](https://img.shields.io/badge/platforms-web%20%C2%B7%20iOS%20%C2%B7%20Android-141414)
![Status](https://img.shields.io/badge/status-pre--alpha-CFE2FF)

[Features](#features) · [Status](#status) · [Getting started](#getting-started) · [Architecture](#architecture) · [Design](#design-language) · [Docs](#documentation)

<br/>

<img src="docs/assets/readme/hero.jpg" width="100%" alt="Five Rok screens: picking a problem in Route Reader, a technique review with a body skeleton over the video, Home with a 5-week streak, the Crew feed, and an onboarding report naming the climber type The Crimper" />

</div>

<br/>

## Why Rok

Most climbing apps log what you did. Rok helps with what to do next, on the wall in front of you.

- **Built around your body.** Height, wingspan and level shape every suggestion. A 160 cm climber and a 190 cm climber don't get the same beta.
- **Indoor bouldering only.** One discipline, done well. No outdoor crags and no ropes.
- **It shows you.** Each piece of advice comes with something to look at: numbered dots on the holds, a figure that climbs your photo, a ghost over your video.
- **The tone of a good coach.** Beta is always *suggested*, never "optimal". Feedback starts with what went well and gives no more than three things to try. It never comments on weight or body shape.

## Features

<table>
<tr>
<td width="33%" valign="top">

### 🧗 Route Reader
Photograph a boulder problem. Rok finds the holds, you tap your colour, and it draws a **suggested sequence** sized to your reach. Then a figure climbs it on your photo.

</td>
<td width="33%" valign="top">

### 🎥 Technique Review
Film yourself on a problem. Rok tracks your body and picks out **three key moments**, at least one of them something you did well. A **ghost** shows the better position at that exact frame.

</td>
<td width="33%" valign="top">

### 👤 Climber Profile
A short, playful onboarding records height, wingspan (ape index), grade and style, then names your **climber type**. Every suggestion uses it.

</td>
</tr>
<tr>
<td align="center"><img src="hub/screens/51-route-beta.jpg" width="230" alt="Route Reader: a wall photo with the yellow holds picked out" /></td>
<td align="center"><img src="hub/screens/62-review-results.jpg" width="230" alt="Technique Review: a skeleton traced over the climber in the video, with what went well and three things to try" /></td>
<td align="center"><img src="hub/screens/23-onb-report.jpg" width="230" alt="Onboarding report: The Crimper, with bars for power, balance, grip, reading and head" /></td>
</tr>
</table>

Around the three core features:

- **Home** shows a weekly climbing streak, your hardest send as a grade card, and climbs this week.
- **Crew** (a demo concept) has session posts in the style of Strava, with a grade tally, Chalk up and comments. It also has follow requests, private accounts and climber profiles.
- **Capture** is one camera for both features: a route photo or a climbing video, with trim.

### Motion and feel

<table>
<tr>
<td align="center" width="25%"><img src="hub/animations/welcome-climb.gif" width="180" alt="The welcome climber topping out" /><br/><sub><b>Welcome</b><br/>The climber tops out and the phone buzzes</sub></td>
<td align="center" width="25%"><img src="hub/animations/answer-climb.gif" width="180" alt="The climber makes one move after an onboarding answer" /><br/><sub><b>Onboarding</b><br/>Each answer is one move up the wall</sub></td>
<td align="center" width="25%"><img src="hub/animations/top-out-report.gif" width="180" alt="Top-out and the report rising" /><br/><sub><b>Top-out</b><br/>Your report rises after the top-out</sub></td>
<td align="center" width="25%"><img src="hub/animations/liquid-lens.gif" width="200" alt="The tab bar's glass lens stretching between tabs" /><br/><sub><b>Liquid glass</b><br/>The tab bar and segmented controls stretch as you drag</sub></td>
</tr>
</table>

Haptics are kept rare so they feel like a reward: the top-out, a hold being caught, and an answer locking in (decision D35). Everything respects **Reduce Motion** and **Reduce Transparency**.

## Status

> [!NOTE]
> Rok is **pre-alpha**. The whole Phase 1 experience is built as a front end and runs on **sample data** in a dev-only demo. The backend and the AI worker come next. The plan is in [`docs/plan/BUILD_PLAN.md`](docs/plan/BUILD_PLAN.md).

| Area | State |
|---|---|
| Theme, tokens and typography | ✅ Done |
| UI kit: glass materials, sheets, toasts, sliders, segmented controls, lists | 🟨 In review (steps 04–05b) |
| Every Phase 1 screen as an interactive demo, at `/_dev/demo` | 🟨 Built on sample data |
| Supabase: auth, profiles, row-level security | ⬜ Next (steps 07–09) |
| AI worker: hold detection, beta solver, pose, LLM coaching | ⬜ Planned (steps 16–27) |
| Phase 1 test: mobile web app with 15–30 climbers at a partner gym | ⬜ Planned |
| Phase 2: native iOS and Android beta | ⬜ Later |

## Getting started

**You need:** Node 22 (the version CI uses), Git, and a phone with Expo Go to try it natively. Development happens on Windows. The full setup is in [`docs/dev/setup-windows.md`](docs/dev/setup-windows.md).

```powershell
git clone https://github.com/climbing-project-colby/rok.git
cd rok
npm install
npx expo start          # press w for the web
```

Then open **`/_dev/demo`** for the product demo. It has every screen, a theme switch and a jump list for the onboarding questions.

> [!TIP]
> To test the camera on a real phone, run `npx expo start --tunnel`. Phone browsers only allow the camera over HTTPS.

| Command | What it does |
|---|---|
| `npm run web` | Starts the dev server and opens the web build |
| `npm run lint` | ESLint (Expo config plus the token rule) and a Prettier check |
| `npm run typecheck` | `tsc --noEmit`, in strict mode |
| `npm test` | Jest with jest-expo and React Native Testing Library |
| `npm run format` | Fixes Prettier and line-ending issues |

CI runs lint, typecheck and tests on every pull request ([`ci.yml`](.github/workflows/ci.yml)).

## Architecture

```mermaid
flowchart LR
    subgraph App["📱 App · Expo / React Native"]
        A1[Capture and trim]
        A2[Draw dots, skeleton,<br/>avatar and ghost]
    end
    subgraph SB["🗄️ Supabase"]
        S1[(Postgres + RLS)]
        S2[Storage]
        S3[Realtime job status]
        S4[Edge Function]
    end
    subgraph W["🧠 AI worker · Python on Modal"]
        W1[Hold detection · YOLO]
        W2[Beta solver]
        W3[Pose and metrics]
        W4[Coaching · Claude]
    end
    A1 -- upload --> S2
    A1 -- job row --> S1
    S1 -- webhook --> S4
    S4 -- HMAC-signed call --> W
    W -- results and progress --> S1
    S3 -- live progress --> A2
```

**The worker returns data, and the app draws it.** Hold coordinates, move sequences, pose keypoints and feedback come back as JSON. The worker never renders an image or video. That makes results cheaper, faster and interactive: you can tap a hold or scrub the video. It also looks the same on the web and on native.

<details>
<summary><b>Tech stack</b></summary>

<br/>

| Layer | Choice |
|---|---|
| App | TypeScript (strict), React 19, React Native 0.88, Expo SDK 58, Expo Router |
| Motion | Reanimated 4, Gesture Handler 3, react-native-svg |
| Glass | `expo-glass-effect` (Liquid Glass on iOS 26 and later) and `expo-blur` (frosted glass elsewhere, `backdrop-filter` on the web) |
| Backend *(next)* | Supabase: Auth, Postgres with row-level security, Storage, Realtime, Edge Functions, pg_cron |
| AI worker *(planned)* | Python, FastAPI and uv on Modal (serverless GPU); Ultralytics YOLO, OpenCV, a pose model, and Claude for coaching text |
| Contract *(planned)* | JSON Schema in `shared/schemas/`, generating TypeScript types and Pydantic models |
| Quality | Jest, React Native Testing Library, pytest, pgTAP, and an eval harness for every model or prompt change |
| Hosting | Vercel for the Phase 1 web app; EAS Build for the native apps in Phase 2 |

Every library has to work on the web, iOS and Android, or be kept in a `*.web.ts` / `*.native.ts` file. The reasons for each choice are in [`docs/architecture/tech-stack.md`](docs/architecture/tech-stack.md).

</details>

<details>
<summary><b>Project structure</b></summary>

<br/>

```text
app/                    Expo Router screens
  _dev/demo/            dev-only demo of every Phase 1 screen (sample data)
src/
  components/ui/        our UI kit: Button, Sheet, Toast, Slider, SegmentedControl, List, Material…
  components/overlay/   drawing over photos and video: beta dots, sequence lines
  components/scenery/   the mountain backdrop
  theme/                tokens.ts (every color and size), contrast checks, theme hook
  lib/                  haptics, focus, reduced-transparency (web and native versions)
  dev/demo/             demo-only screens, sample data and the climber animation
assets/                 icons, fonts, the climber's cut-out parts
docs/                   product, design, architecture, AI and policy docs, plus the build plan
hub/                    a local dashboard of screens, animations, the plan and decisions
```

Product code never imports from `src/dev/`.

</details>

## Design language

Rok aims to feel like an Apple app on a sunny day at the gym.

- **Four colours.** White, ink `#141414`, Rok blue `#0A5CD8` and a sky tint. Grade colours only appear on grade cards and badges.
- **Glass for controls, solid for content.** Buttons, the tab bar and sheets are glass. Cards, lists and tiles are solid, so text always reads clearly. The contrast floor is unit-tested.
- **Drawn accents, used sparingly.** A hand-drawn climber and its wall, a Fraunces title with an underline, and our own icon set. No emoji in the interface.
- **Tokens only.** Every colour and size comes from [`src/theme/tokens.ts`](src/theme/tokens.ts). A lint rule rejects hard-coded values.
- **Accessible by default.** Touch targets are at least 48 pt, white text on blue is at least 20 pt bold, and there are focus rings for keyboards. Reduce Motion and Reduce Transparency are supported.

The full system is in [`docs/design/design-system.md`](docs/design/design-system.md).

## Principles

These are non-negotiable, and they're enforced in code, tests and review:

| | |
|---|---|
| 🔒 **Body data stays private** | Height, wingspan and birth date are never logged or sent to analytics. Wingspan photos are deleted right after measuring. Weight is never collected. |
| 🛡️ **Minors are protected** | Under-13s can't sign up. Climbers aged 13–17 can't upload until a guardian consents, and that is enforced on the server. |
| 🔐 **Row-level security everywhere** | Every table has policies, plus a pgTAP test proving another user can't read it. |
| 💬 **Honest coaching** | Beta is "suggested", never "best". Feedback includes at least one positive and at most three improvements. |
| 📱 **One codebase, three platforms** | Every feature works in iPhone Safari, Android Chrome and Expo Go. |
| 🤖 **Every AI screen has every state** | Real progress while loading, low confidence, failure with retry, and empty. |

## Documentation

| Topic | Where |
|---|---|
| What to build next | [`docs/plan/BUILD_PLAN.md`](docs/plan/BUILD_PLAN.md) |
| Product decisions (these win any conflict) | [`docs/product/decisions.md`](docs/product/decisions.md) |
| Product overview and roadmap | [`overview.md`](docs/product/overview.md) · [`roadmap.md`](docs/product/roadmap.md) |
| Features | [Route Reader](docs/features/route-reader.md) · [Technique Review](docs/features/technique-review.md) · [Onboarding and Profile](docs/features/onboarding-profile.md) |
| Architecture | [Overview](docs/architecture/overview.md) · [Data model](docs/architecture/data-model.md) · [Conventions](docs/architecture/conventions.md) |
| AI | [Hold detection](docs/ai/hold-detection.md) · [Beta solver](docs/ai/beta-solver.md) · [Pose](docs/ai/pose-and-technique.md) · [Coaching](docs/ai/llm-coaching.md) · [Evaluation](docs/ai/evaluation.md) |
| Privacy and safety | [`docs/policies/privacy-safety.md`](docs/policies/privacy-safety.md) |
| Setup, testing and contributing | [Setup](docs/dev/setup-windows.md) · [Testing](docs/dev/testing.md) · [Contributing](docs/dev/contributing.md) |

The full index is in [`docs/README.md`](docs/README.md).

## Contributing

1. Pick the next ⬜ step in the [build plan](docs/plan/BUILD_PLAN.md) whose dependencies are done, and read only the docs that step lists.
2. Branch from `main` and build only that step's scope.
3. Before opening a pull request, run `npm run lint`, `npm run typecheck` and `npm test`, and write the manual phone checklist.
4. A model or prompt change needs before-and-after eval numbers in the pull request.

AI coding assistants also follow [`CLAUDE.md`](CLAUDE.md).

## License

Proprietary. © 2026 the Rok team. All rights reserved. This repository is private, and no licence is granted to use, copy or distribute it.

<div align="center">
<br/>
<sub>Built for the gym. Climb on. 🧗</sub>
</div>
