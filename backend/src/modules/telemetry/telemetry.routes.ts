import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { requireAuth } from '../../middleware/auth';
import { asyncHandler } from '../../middleware/errorHandler';
import { validate } from '../../middleware/validate';

const syncSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  source: z.enum(['health_connect', 'healthkit', 'manual']).default('manual'),
  steps: z.number().int().min(0).max(200000).default(0),
  walkKm: z.number().min(0).max(200).default(0),
  runKm: z.number().min(0).max(200).default(0),
  activeCalories: z.number().int().min(0).max(15000).default(0),
});

const summaryQuerySchema = z.object({
  range: z.enum(['day', 'week']).default('week'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getMondayUtc(d: Date): Date {
  const out = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = out.getUTCDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  out.setUTCDate(out.getUTCDate() + diff);
  return out;
}

export const telemetryRouter = Router();
telemetryRouter.use(requireAuth);

telemetryRouter.post(
  '/sync',
  validate({ body: syncSchema }),
  asyncHandler(async (req, res) => {
    const { date, source, steps, walkKm, runKm, activeCalories } = req.body;
    const dateObj = new Date(`${date}T00:00:00.000Z`);

    const record = await prisma.dailyTelemetry.upsert({
      where: { userId_date_source: { userId: req.user!.id, date: dateObj, source } },
      update: { steps, walkKm, runKm, activeCalories, syncedAt: new Date() },
      create: { userId: req.user!.id, date: dateObj, source, steps, walkKm, runKm, activeCalories },
    });

    res.json({ telemetry: record, status: 'synced' });
  }),
);

telemetryRouter.get(
  '/summary',
  validate({ query: summaryQuerySchema }),
  asyncHandler(async (req, res) => {
    const refDate = req.query.date ? new Date(`${req.query.date}T00:00:00.000Z`) : new Date();
    const todayStr = refDate.toISOString().slice(0, 10);
    const monday = getMondayUtc(refDate);
    const sunday = new Date(monday);
    sunday.setUTCDate(monday.getUTCDate() + 6);

    const rows = await prisma.dailyTelemetry.findMany({
      where: {
        userId: req.user!.id,
        date: { gte: monday, lte: sunday },
      },
      orderBy: { date: 'asc' },
    });

    const user = await prisma.user.findUniqueOrThrow({
      where: { id: req.user!.id },
      select: { streakDays: true },
    });

    const byDate = new Map<string, { steps: number; walkKm: number; runKm: number; activeCalories: number; syncedAt: Date | null }>();
    for (const r of rows) {
      const k = r.date.toISOString().slice(0, 10);
      const prev = byDate.get(k) ?? { steps: 0, walkKm: 0, runKm: 0, activeCalories: 0, syncedAt: null };
      byDate.set(k, {
        steps: prev.steps + r.steps,
        walkKm: Number((prev.walkKm + r.walkKm).toFixed(2)),
        runKm: Number((prev.runKm + r.runKm).toFixed(2)),
        activeCalories: prev.activeCalories + r.activeCalories,
        syncedAt: !prev.syncedAt || r.syncedAt > prev.syncedAt ? r.syncedAt : prev.syncedAt,
      });
    }

    const todayAgg = byDate.get(todayStr) ?? { steps: 0, walkKm: 0, runKm: 0, activeCalories: 0, syncedAt: null };

    const weekly = DAY_LABELS.map((label, idx) => {
      const d = new Date(monday);
      d.setUTCDate(monday.getUTCDate() + idx);
      const k = d.toISOString().slice(0, 10);
      const agg = byDate.get(k) ?? { steps: 0, walkKm: 0, runKm: 0, activeCalories: 0 };
      return {
        day: label,
        date: k,
        distanceKm: Number((agg.walkKm + agg.runKm).toFixed(2)),
        walkKm: agg.walkKm,
        runKm: agg.runKm,
        calories: agg.activeCalories,
        steps: agg.steps,
      };
    });

    res.json({
      date: todayStr,
      streakDays: user.streakDays,
      lastSyncedAt: todayAgg.syncedAt?.toISOString() ?? null,
      today: {
        walked: { value: todayAgg.walkKm, goal: 8.0, unit: 'km' },
        ran: { value: todayAgg.runKm, goal: 5.0, unit: 'km' },
        calories: { value: todayAgg.activeCalories, goal: 850, unit: 'kcal' },
        steps: todayAgg.steps,
      },
      weekly,
    });
  }),
);
