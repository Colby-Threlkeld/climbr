# Cruxshot hub

One place for everything about the app: every demo screen, the animations, the build plan, every decision and every doc.

## Open it

- **On this computer:** double-click `index.html` (it opens in your browser). The docs section needs an internet connection the first time, to load the Markdown renderer. Without it you still see the raw text.
- **Online:** the same page is published as a private claude.ai artifact. The link is in the chat where it was made, and you can share it from there.

## What's in this folder

| Folder / file | What it is |
|---|---|
| `index.html` | The dashboard: screens, animations, build plan, decisions, docs, commands, open items |
| `screens/` | 41 screenshots of the dev demo (`/_dev/demo`), phone size (375 × 812), light mode plus 3 in dark mode |
| `animations/` | 5 GIFs made from key frames of the running demo: welcome climb, one move per answer, top-out and report, rank card swipe, liquid glass lens |
| `data/docs.js` | A copy of the repo's docs, bundled for the page |
| `data/plan.js` | The build plan and decisions, read from `docs/plan/BUILD_PLAN.md` and `docs/product/decisions.md` |

## Keep it current

The repo is the source of truth. This folder is a snapshot from **Dec 2, 2026** (branch `feat/apple-look`). The screenshots and doc copies don't update by themselves, so ask Claude to refresh the hub after big changes.

The screens show **sample data** only (Home's streak and percentiles are pending decision H1).

## Git

This folder lives inside the repo (`C:\dev\cruxshot\hub`) because Claude could only write inside the repo. If you don't want it committed, add `hub/` to `.gitignore`, or move the folder anywhere you like: the page only uses files inside this folder.
