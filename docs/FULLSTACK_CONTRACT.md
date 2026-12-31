# MyoTrack Full-Stack API & Event Contract

**Base URL:** `/api/v1`  
**OpenAPI / Swagger UI:** `GET /api/docs` (spec JSON at `GET /api/docs.json`)  
**Authentication:** `Authorization: Bearer <accessToken>` (15m JWT access + 30d rotating SHA-256 hashed refresh token)

---

## 1. Strict Endpoint Contract

| Domain | Method & Path | Purpose |
| --- | --- | --- |
| Health | `GET /health`, `GET /api/v1/health` | Liveness probes |
| Auth | `POST /api/v1/auth/register` | Create user & issue access/refresh JWT |
| Auth | `POST /api/v1/auth/login` | Authenticate email/password |
| Auth | `POST /api/v1/auth/refresh` | Rotate refresh token atomically |
| Auth | `POST /api/v1/auth/logout` | Revoke refresh token |
| Users | `GET /api/v1/users/me` | Fetch authenticated profile |
| Users | `PATCH /api/v1/users/me` | Update metrics, units, macro goals, or complete onboarding |
| Telemetry | `GET /api/v1/telemetry/summary?range=week` | Today's KPI rings + Mon–Sun weekly bar chart |
| Telemetry | `POST /api/v1/telemetry/sync` | Idempotent upsert per `userId + date + source` (`health_connect` \| `healthkit` \| `manual`) |
| Schedule | `GET /api/v1/schedule/week` | Active Mon–Sun workout plan + recent completed sessions |
| Schedule | `PUT /api/v1/schedule/day/:dayOfWeek` | Replace/reorder/add/delete exercises for day `0..6` |
| Schedule | `POST /api/v1/schedule/auto-plan` | Materialize `beginner_full_body` \| `ppl` \| `upper_lower` \| `advanced_split` |
| Schedule | `POST /api/v1/schedule/sessions` | Start live workout (idempotent `clientTxnId`) |
| Schedule | `POST /api/v1/schedule/sessions/:id/sets` | Log completed set/reps/weight |
| Schedule | `POST /api/v1/schedule/sessions/:id/complete` | Finish workout & publish `workout.completed` |
| Learn | `GET /api/v1/learn/muscles` | Muscle groups + sub-muscles (**Redis cached**) |
| Learn | `GET /api/v1/learn/exercises?muscleId=...&q=...` | Exercises with fiber explanations & cues (**Redis cached**) |
| Learn | `GET /api/v1/learn/exercises/:id` | Single exercise detail |
| Nutrition | `GET /api/v1/nutrition/foods?q=...&state=cooked&grams=150` | Fuzzy search + deterministic gram scaling |
| Nutrition | `POST /api/v1/nutrition/foods` | Add custom user food |
| Nutrition | `POST /api/v1/nutrition/logs` | Add meal log (`breakfast` \| `lunch` \| `dinner` \| `snack`) |
| Nutrition | `DELETE /api/v1/nutrition/logs/:id` | Delete logged meal item |
| Nutrition | `GET /api/v1/nutrition/summary?date=YYYY-MM-DD` | Totals, targets, meal groups, & non-medical wellness estimate |
| Progress | `POST /api/v1/progress/weight` | Upsert daily weight (normalized to kg) + emit `checkin.logged` |
| Progress | `GET /api/v1/progress/weight/trend` | Daily Weight vs 7-Day Rolling Average + week delta |
| Progress | `POST /api/v1/progress/photos/upload-url` | Issue pre-signed private S3/MinIO PUT URL |
| Progress | `POST /api/v1/progress/photos/:id/complete` | Queue async EXIF strip + thumbnail worker |
| Progress | `GET /api/v1/progress/photos` | Return short-lived pre-signed GET URLs to owning user only |
| Groups | `GET /api/v1/groups/rooms` | List joined challenge rooms with live rank |
| Groups | `POST /api/v1/groups/rooms` | Create room + auto-generated invite code + starter challenges |
| Groups | `POST /api/v1/groups/rooms/join` | Join room via `inviteCode` |
| Groups | `GET /api/v1/groups/rooms/:id` | Challenges (with user best/leader) + activity feed |
| Groups | `POST /api/v1/groups/challenges/:id/submit` | Immutable submission ledger + Redis ZSET + `challenge.rep_submitted` |
| Groups | `GET /api/v1/groups/rooms/:id/leaderboard?window=week` | Real-time Redis Sorted Set rankings (`week` \| `all`) |
| Groups | `POST /api/v1/groups/rooms/:id/feed` | Post status/PR note |
| Groups | `POST /api/v1/groups/events/:eventId/react` | Toggle emoji reaction |

---

## 2. Kafka Event Contracts

1. **`workout.completed`** — emitted on `POST /schedule/sessions/:id/complete`
   - Consumer increments `daily_telemetry.active_calories`.
2. **`checkin.logged`** — emitted on `POST /progress/weight` and `POST /progress/photos/:id/complete`
   - For `kind: "photo"`, consumer downloads binary from private S3/MinIO, **strips EXIF/GPS metadata** via `sharp`, writes `_thumb.jpg`, and sets `status = "ready"`.
3. **`challenge.rep_submitted`** — emitted on `POST /groups/challenges/:id/submit`
   - Consumer updates Redis Sorted Sets (`lb:{roomId}:week:{ISOWeek}` and `lb:{roomId}:all`) and appends a room `ActivityEvent`.

---

## 3. Running Locally (Docker + Backend + Mobile)

### Backend (`backend/`)
```bash
cd backend
cp .env.example .env
docker compose up -d          # Starts PostgreSQL 16, Redis 7, Redpanda (Kafka), MinIO (S3)
npm install
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev                   # API at http://localhost:4000/api/v1 | Docs at /api/docs
```

### Mobile (`mobile/`)
```bash
cd mobile
npm install
# Update extra.apiBaseUrl in app.json if testing on a physical device
npx expo start
```

---

## 4. Quick cURL Smoke Test Payloads

```bash
# 1. Login as seeded demo user
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@myotrack.app","password":"MyoTrack123!"}'

# 2. Search cooked rice scaled to 150g
curl "http://localhost:4000/api/v1/nutrition/foods?q=rice&state=cooked&grams=150" \
  -H "Authorization: Bearer <TOKEN>"

# 3. Generate Push-Pull-Legs auto plan
curl -X POST http://localhost:4000/api/v1/schedule/auto-plan \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"splitType":"ppl"}'
```
