# MyoTrack Architecture & State Schema

## 1. Design Philosophy

MyoTrack is intentionally built as a **zero-dependency, offline-first modular web application** that runs identically over `file://` or `http://127.0.0.1:4173`. All modules register cleanly on the `window.MYOTRACK` namespace without requiring a bundler or ES-module CORS server.

```mermaid
flowchart LR
  UI["index.html (430x932 Shell + Nav)"] --> APP["js/app.js (State Store & Controllers)"]
  DATA["js/data.js (Seed Data & Libraries)"] --> APP
  ICONS["js/icons.js (Inline SVG Icons)"] --> APP
  CHARTS["js/charts.js (KPI Rings, Bars, Weight Line)"] --> APP
  MUSCLE["js/muscle-diagram.js (Front/Back Anatomy)"] --> APP
  ANIM["js/exercise-anim.js (Looping Motion Previews)"] --> APP
  APP <--> LS["localStorage (myotrack_state_v1)"]
  APP --> DOM["Screen Root & Bottom Sheet Host"]
```

---

## 2. Module Responsibilities

| File | Responsibility |
| --- | --- |
| `index.html` | Fixed `430×932` device viewport, desktop showcase controls, iOS status bar, persistent 5-tab nav, modal/toast portals. |
| `styles.css` | CSS custom properties, layout primitives, glassmorphism nav, range slider styling, keyframe motion engine, responsive media rules. |
| `js/icons.js` | Lightweight Lucide-style stroke SVG icons via `MYOTRACK.ic(name, size)`. |
| `js/data.js` | Seed state generator (`createInitialData()`), 4 `autoPlans`, 7-group `exerciseLibrary`, 20-item `foods` database (Raw + Cooked per 100g), and `exercisePool`. |
| `js/charts.js` | Pure SVG generators: circular progress rings, interactive Mon–Sun bar chart, mini sparkline, dual-series Daily Weight vs 7-Day Rolling Average chart. |
| `js/muscle-diagram.js` | Clickable Front & Back anatomical vector diagrams with sub-muscle highlight logic plus athletic silhouette frames for Progress comparison. |
| `js/exercise-anim.js` | Looping animated SVG motion previews (`press`, `pull`, `curl`, `squat`, `raise`, `core`) supporting `paused` and `slow` (0.5×) states. |
| `js/app.js` | Complete reactive controller: `loadPersistedData()`, `persist()`, tab router, 5 screen renderers, event bindings, draggable compare slider, rest/plank timers, 9 interactive bottom-sheet modals, and JSON backup export. |
| `server.js` | Minimal Node.js static file server (`PORT` & `HOST` configurable). |
| `tests/verify.js` | Automated VM smoke test checking required files, broken HTML refs, dataset invariants, default `1,640 kcal` sum, SVG rendering, and JS syntax. |

---

## 3. Persisted State Schema (`myotrack_state_v1`)

All mutations automatically persist to `localStorage`:

```json
{
  "user": { "name": "Teja", "streakDays": 12, "weightKg": 74.2, "goal": "Cut", "heightCm": 176, "lastSynced": "2m ago" },
  "workoutHistory": [ { "id": "...", "date": "30 Dec", "title": "...", "sets": 14, "kcal": 390, "duration": "54 min" } ],
  "customFoods": [ { "id": "cf-...", "name": "...", "cat": "Custom", "raw": {}, "cooked": {} } ],
  "home": {
    "walked": { "value": 5.2, "goal": 8.0, "unit": "km" },
    "ran": { "value": 3.1, "goal": 5.0, "unit": "km" },
    "calories": { "value": 640, "goal": 850, "unit": "kcal" },
    "weekly": [ { "day": "Mon", "distance": 6.4, "calories": 580, "workout": "Push Day" } ],
    "selectedBarIdx": 3,
    "chartMode": "distance",
    "todayWorkout": { "title": "...", "subtitle": "...", "muscles": [], "exercises": [] }
  },
  "schedule": {
    "mode": "manual",
    "selectedDay": "Mon",
    "activePlanId": null,
    "days": [ { "id": "Mon", "num": "28", "focus": "Chest & Triceps", "isRest": false, "exercises": [] } ]
  },
  "diet": {
    "subTab": "nutrition",
    "calorieTarget": 2200,
    "proteinTarget": 165,
    "carbsTarget": 230,
    "fatTarget": 68,
    "searchQuery": "",
    "mealLogs": { "Breakfast": [], "Lunch": [], "Dinner": [], "Snacks": [] }
  },
  "progress": {
    "unit": "kg",
    "weights": [ { "date": "18 Dec", "kg": 75.1 } ],
    "comparePos": 50,
    "photos": [ { "id": "p1", "label": "Week 1", "date": "03 Dec", "pose": "Front", "weight": "75.8 kg", "note": "...", "dataUrl": null } ]
  },
  "learn": { "selectedMuscle": "Chest", "selectedSubMuscle": null, "viewSide": "front" },
  "groups": {
    "activeRoomId": null,
    "roomSubTab": "challenges",
    "lbFilter": "week",
    "rooms": [ { "id": "r1", "name": "Bangalore Gym Freaks", "code": "BLR-921", "daysLeft": 11, "members": [], "challenges": [], "feed": [] } ]
  }
}
```

---

## 4. Production Backend Migration Path

When scaling MyoTrack from local-first to cloud-synced:
1. **Auth & Identity:** Replace `state.data.user` with authenticated JWT/session accounts.
2. **Database:** Map top-level keys to Postgres tables (`users`, `activity_daily`, `workout_plans`, `workout_sessions`, `foods`, `meal_logs`, `weight_logs`, `progress_photos`, `rooms`, `room_members`, `challenges`, `challenge_attempts`, `feed_events`).
3. **Private Photo Storage:** Upload client-encrypted images to S3-compatible object storage using short-lived presigned URLs.
4. **Realtime Rooms:** Stream `challenge_attempts` and `feed_events` via WebSockets / Server-Sent Events to update leaderboards live.
5. **Health Integrations:** Wire `Sync Health` to Apple HealthKit / Android Health Connect bridges.
