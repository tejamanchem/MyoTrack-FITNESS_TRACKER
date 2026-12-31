# MyoTrack Design System & Logo Guidelines

## 1. Brand Identity

**MyoTrack** fuses *myo* (muscle) with *track* (biometric precision telemetry).

### Logo Files
| Asset | Purpose |
| --- | --- |
| `../assets/myotrack-logo.svg` | Primary square icon (`120×120` viewBox, squircle radius `30`). Used in PWA manifest, app header chip, and desktop rail. |
| `../assets/myotrack-wordmark.svg` | Horizontal banner (`460×120` viewBox). Used in READMEs, decks, and landing headers. |
| `../assets/favicon.svg` | Simplified high-contrast icon (`64×64` viewBox) optimized for tiny browser tabs. |

### Construction Notes
- **Primary Mark:** Heavy rounded **M** ribbon in `#C6FF00` → `#38BDF8` gradient.
- **Pulse Cut:** Crisp `#F8FAFC` ECG/telemetry pulse wave carving through the center peak with an `#0B0D10` halo cutout for crisp separation at all sizes.
- **Energy Node:** Floating `#C6FF00` dot centered above the pulse apex to signify progress peaks and live tracking.
- **Clear Space:** Maintain at least `25%` of the icon width around the logo on all sides.
- **Do Not:** Stretch disproportionately, place on bright neon backgrounds, or replace the lime/cyan accent duo with low-contrast colors.

---

## 2. Color Tokens

| Token | CSS Var | Hex | Primary Usage |
| --- | --- | --- | --- |
| Background | `--bg` | `#0B0D10` | Main viewport, chart backdrops, input wells |
| Surface | `--surface` | `#14181F` | Primary cards, bottom sheets, meal blocks |
| Surface 2 | `--surface-2` | `#191F28` | Subtle inner panels, secondary buttons |
| Surface 3 | `--surface-3` | `#1F2631` | Active muted controls & switch tracks |
| Border | `--border` | `#222933` | Subtle 1px card borders & dividers |
| Electric Lime | `--lime` | `#C6FF00` | Primary CTAs, active tabs, KPI focus, muscle highlights |
| Soft Cyan | `--cyan` | `#38BDF8` | Cardio distance, walk/run rings, rest timer, daily weight line |
| Amber | `--amber` | `#F59E0B` | Calories burned/consumed, nutrition summary, leader stats |
| Emerald | `--emerald` | `#34D399` | Positive deltas, encrypted photo badge, fiber metric |
| Coral | `--coral` | `#FB7185` | Dietary fat bar & destructive icon actions |
| Primary Text | `--text` | `#F8FAFC` | Headings, metric figures, active states |
| Muted Slate | `--muted` | `#94A3B8` | Subtitles, secondary labels, inactive nav |
| Dim | `--dim` | `#64748B` | Micro metadata & placeholders |

### Leaderboard Medal Highlights
- **#1 Gold:** `#FACC15` tint border & rank chip
- **#2 Silver:** `#CBD5E1` tint border & rank chip
- **#3 Bronze:** `#D97706` / `#F59E0B` tint border & rank chip

---

## 3. Typography

- **Font Stack:** `'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif`
- **Tabular Numerals:** `.tabular { font-variant-numeric: tabular-nums; }` applied to **all** reps, weights, timers, countdowns, KPI counters, calories, macros, and leaderboard points so digits never jitter while updating.

| Role | Size | Weight | Tracking |
| --- | --- | --- | --- |
| Screen Title | `24px` | `800` | `-0.03em` |
| Big Metric (Calories / Weight) | `28–32px` | `800` | `-0.03em` |
| Hero Workout Title | `20px` | `800` | `-0.025em` |
| Section Title | `14.5px` | `700` | `-0.01em` |
| Body / List Item | `13–13.5px` | `600–700` | `0` |
| Pill / Badge | `10.5–11.5px` | `600–700` | `0.01em` |

---

## 4. Layout & Geometry

- **Target Mobile Viewport:** `430 × 932 px`
- **Outer Horizontal Padding:** `18px`
- **Card Radius:** `16px` (`--radius-card`)
- **Inner Panel Radius:** `12px` (`--radius-sm`)
- **Pill Badges:** `999px` (`--radius-pill`)
- **Bottom Navigation Bar:** `72px` height, persistent 5-tab grid with frosted glass backdrop (`backdrop-filter: blur(22px)`).
- **Bottom Sheets / Modals:** `26px` top corners, drag handle bar, slide-up easing (`cubic-bezier(0.22, 1, 0.36, 1)`).

---

## 5. Motion Language

- **Screen Switch:** Subtle `screenFade` (`210ms ease-out`, `8px` Y-rise).
- **Exercise Motion Previews:** Pure CSS keyframe SVG animations (`m-press`, `m-pull`, `m-curl`, `m-squat`, `m-raise`, `m-core`) supporting:
  - Play / Pause toggle
  - `1×` Normal (`~2.0s` cycle) and `0.5×` Slow (`3.8s` cycle) for form study
- **Micro-Feedback:** Scale tap compression (`0.97`), glowing `#C6FF00` active tab bar indicator, spinning `Sync Health` refresh icon, toast slide-ins.
