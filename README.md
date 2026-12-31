<div align="center">
  <img src="assets/myotrack-wordmark.svg" alt="MyoTrack — Muscle, Cardio, Macros, Groups" width="460" />

  <p><strong>Sleek, dark-mode personal fitness &amp; gym tracker built in a precision 430×932 mobile viewport with full client-side persistence.</strong></p>

  <p>
    <img alt="Version" src="https://img.shields.io/badge/version-1.0.0-C6FF00?style=flat-square&labelColor=0B0D10" />
    <img alt="Dependencies" src="https://img.shields.io/badge/dependencies-zero-38BDF8?style=flat-square&labelColor=0B0D10" />
    <img alt="Storage" src="https://img.shields.io/badge/persistence-localStorage-F59E0B?style=flat-square&labelColor=0B0D10" />
    <img alt="License" src="https://img.shields.io/badge/license-MIT-94A3B8?style=flat-square&labelColor=0B0D10" />
  </p>
</div>

---

## Overview

**MyoTrack** brings daily activity telemetry, weekly workout planning, interactive muscle anatomy, raw/cooked food macro calculation, private body progress tracking, and friend challenge rooms together in one cohesive dark-mode interface (`#0B0D10` obsidian canvas, `#14181F` cards, `#C6FF00` electric lime accents).

It ships with **zero build steps and zero external runtime dependencies** — open `index.html` directly in any browser or run `npm start` for a clean local server.

---

## Brand & Logo

<p align="center">
  <img src="assets/myotrack-logo.svg" alt="MyoTrack Icon Mark" width="96" />
</p>

- **Concept:** Geometric **M** (from Greek *myo-*, muscle) sliced by a live biometric telemetry pulse wave and crowned with an energy node.
- **Palette:** Electric Lime (`#C6FF00`) → Soft Cyan (`#38BDF8`) gradient over Obsidian (`#0B0D10`) with a subtle tracking arc.
- **Assets:**
  - [`assets/myotrack-logo.svg`](assets/myotrack-logo.svg) — App icon & PWA maskable icon
  - [`assets/myotrack-wordmark.svg`](assets/myotrack-wordmark.svg) — Full horizontal banner wordmark
  - [`assets/favicon.svg`](assets/favicon.svg) — Crisp browser favicon

---

## Features (All 5 Tabs — End-to-End)

| Tab | Capabilities |
| --- | --- |
| **Home** | MyoTrack brand header, greeting & date, streak badge (`12-day streak`), interactive `Sync Health` pill, customizable **Daily Goals** modal, 3 tap-to-increment circular KPI rings (`Walked`, `Ran`, `Burned`), interactive Mon–Sun bar chart (`Distance` / `Calories`) synced live with today's activity, **Today's Workout** hero card with live session tracker + **rest countdown timer**, **Body Progress** sparkline shortcut, and **Recent Sessions** history log. |
| **Schedule** | `Manual` / `Auto Plan` segmented toggle. Manual 7-day strip (`Mon–Sun`) with `+ Add Exercise` searchable modal, reorder up/down, delete, **Edit Focus / Rest**, and **Set as Today's Workout**. Auto Plan with 4 splits (`Beginner Full Body`, `Push-Pull-Legs`, `Upper/Lower`, `Advanced Split`) that auto-populate the entire week with looping motion-preview thumbnails. |
| **Learn** | Horizontal chips for all 7 body parts (`Chest`, `Back`, `Biceps`, `Triceps`, `Shoulders`, `Legs`, `Core`). Interactive **Front / Back SVG muscle diagram** (clickable muscle regions + sub-muscle highlights). Tapping an exercise opens a rich detail sheet with **MP4 / Animation looping preview** (Play/Pause + **0.5× Slow / 1× Speed** toggle), primary/secondary muscles, **"How the muscle fibers work"** card, step-by-step form cues, and **`+ Add to Schedule`**. |
| **Diet** | `Nutrition` / `Progress` toggle. **Nutrition:** `1,640 / 2,200 kcal` default log + Protein/Carbs/Fat progress bars, **Edit Targets**, searchable 20-food database (`Rice`, `Paneer`, `Chicken Breast`, `Eggs`, etc.) with **Raw / Cooked** toggle, gram slider, quick pills (`50g`, `100g`, `150g`, `200g`), live kcal/P/C/F/Fiber, meal slot logging, **`+ Create Custom Food`**, and dynamic **Daily Plan Suggestion** (`Cut` / `Maintain` / `Bulk`). **Progress:** `kg / lb` weight check-in, **Daily vs. 7-Day Rolling Average** dual-series SVG chart, `Last Week vs. This Week` delta badge, **Encrypted & Private** photo timeline, **draggable Week 1 vs. Week 4 split slider**, and `+ Add Check-In Photo` with pose tags, lighting reminders, and optional local image upload. |
| **Groups** | `Challenge Rooms` with **`+ Create Room`** (auto-generated invite code + refresh/copy + starter challenge picker) and **`Join via Code`** (try `IRON-402`). Active room cards (`Bangalore Gym Freaks` `#2 of 8`) open 3 sub-tabs: **Challenges** (`Push-ups`, `Pull-ups`, `Squats`, `Plank` with rep counter / **live Plank stopwatch**, proof attachment toggle, instant leaderboard recalculation), **Leaderboard** (`#1 Gold`, `#2 Silver`, `#3 Bronze`, `This Week` / `All Time`), and **Activity Feed** (toggleable reaction emojis + **post update composer**). |

### Desktop Presentation Controls
- **Quick Jump Rail:** Switch directly between all 5 tabs on wide screens.
- **Viewport Frame Toggle:** Switch between the iPhone-style **Device Shell** and bare **430×932** frame.
- **Export JSON & Reset Data:** Download a full backup of your locally persisted state or restore defaults instantly.
- **Keyboard Support:** Press `Escape` to close any open modal or bottom sheet.

---

## Quick Start

### Option 1: Open Directly (No Server Needed)
Double-click [`index.html`](index.html) or open it in any modern browser. All assets and scripts use classic relative paths so `file://` works out of the box.

### Option 2: Run with Local Node.js Server (Recommended)
```bash
git clone https://github.com/tejamanchem/MyoTrack-FITNESS_TRACKER.git
cd MyoTrack-FITNESS_TRACKER
npm start
```
Then open **[http://127.0.0.1:4173](http://127.0.0.1:4173)**. Override port with `PORT=8080 npm start`.

### Run Automated Verification
```bash
npm test
```
Runs [`tests/verify.js`](tests/verify.js) to verify all files, HTML asset references, data invariants (`1,640 kcal` default log, 7 muscle groups, 4 auto plans, 20+ foods), SVG renderers, `manifest.json`, and JS syntax.

---

## Design System Snapshot

| Token | Hex | Usage |
| --- | --- | --- |
| Background | `#0B0D10` | App viewport & obsidian canvas |
| Surface Card | `#14181F` | Primary cards & panels (`16px` radius) |
| Border | `#222933` | Subtle dividers & hairlines |
| Electric Lime | `#C6FF00` | Primary CTAs, active tabs, progress rings, muscle highlight |
| Soft Cyan | `#38BDF8` | Cardio distance, secondary telemetry, rolling baseline |
| Amber | `#F59E0B` | Calories, nutrition highlights, leader metrics |
| Muted Slate | `#94A3B8` | Secondary labels & metadata |

Full token spec & logo guidelines live in [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md).

---

## Project Structure

```text
MyoTrack-FITNESS_TRACKER/
├── index.html                   # 430x932 mobile shell + desktop showcase rail
├── styles.css                   # Full dark-mode design system & animations
├── manifest.json                # PWA manifest for installable mobile experience
├── server.js                    # Zero-dependency Node.js static file server
├── package.json                 # npm start / npm test scripts
├── assets/
│   ├── myotrack-logo.svg        # Primary square app icon mark
│   ├── myotrack-wordmark.svg    # Full horizontal banner wordmark
│   └── favicon.svg              # Browser favicon
├── js/
│   ├── icons.js                 # Crisp inline stroke SVG icon library
│   ├── data.js                  # Initial sample dataset, 4 auto plans, 7 muscles, 20 foods
│   ├── charts.js                # SVG rings, interactive bar chart, sparkline, weight chart
│   ├── muscle-diagram.js        # Interactive front/back anatomy & silhouette SVGs
│   ├── exercise-anim.js         # Looping vector motion-preview engine (1x & 0.5x slow)
│   └── app.js                   # State store, localStorage persistence, views, modals
├── docs/
│   ├── DESIGN_SYSTEM.md         # Colors, typography, radii, logo guidelines
│   ├── ARCHITECTURE.md          # Module breakdown, data schema, backend roadmap
│   └── USER_GUIDE.md            # Complete walkthrough of every user flow
├── tests/
│   └── verify.js                # Automated syntax, asset, and data invariant smoke test
├── LICENSE                      # MIT License
└── .gitignore
```

---

## Documentation

- [Design System & Logo Guidelines](docs/DESIGN_SYSTEM.md)
- [Architecture & State Schema](docs/ARCHITECTURE.md)
- [User Guide & End-to-End Flows](docs/USER_GUIDE.md)
- [Full-Stack API & Kafka Event Contract](docs/FULLSTACK_CONTRACT.md)

## Full-Stack Production Monorepo

Alongside the zero-dependency interactive prototype at the root (`index.html`), this repository now includes the complete full-stack implementation:
- **`web/`** — Responsive desktop/tablet/mobile **React 18 + Vite + TypeScript + Tailwind CSS + TanStack Query + Zustand** web application with persistent sidebar, mobile bottom nav, Demo Mode fallback, live `/api/v1` auth, and full interactivity across all 5 modules.
- **`backend/`** — Node.js + TypeScript + Express + PostgreSQL/Prisma + Redis (caching & Sorted Set leaderboards) + Kafka/Redpanda (`workout.completed`, `checkin.logged`, `challenge.rep_submitted`) + MinIO/S3 pre-signed private photo pipeline + `docker-compose.yml` + OpenAPI (`/api/docs`) + Postman collection.
- **`mobile/`** — React Native (Expo + TypeScript) + TanStack Query + Zustand + React Navigation (5 tabs) + MMKV offline mutation queue + Health Connect/HealthKit adapter + `expo-video` looping demos + direct S3 PUT photo uploads.

---

## Roadmap (Production Backend)
- Optional cloud sync (Postgres / REST or GraphQL API) with end-to-end encrypted object storage for progress photos
- Apple Health / Health Connect / Google Fit live step & calorie sync
- Real-time WebSocket updates for friend challenge rooms & leaderboards
- Push notifications for rest timers, streak reminders, and room PR alerts
- Barcode scanning & regional Indian/global macro database expansion

---

## License

MIT © 2026 [Teja Sai Manikanta Manchem](https://github.com/tejamanchem)
