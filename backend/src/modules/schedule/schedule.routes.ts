import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { publishEvent } from '../../lib/kafka';
import { KAFKA_TOPICS } from '../../events/contracts';
import { requireAuth } from '../../middleware/auth';
import { AppError, asyncHandler } from '../../middleware/errorHandler';
import { validate } from '../../middleware/validate';

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const updateDaySchema = z.object({
  focusLabel: z.string().min(1).max(80),
  isRest: z.boolean().default(false),
  exercises: z.array(
    z.object({
      exerciseId: z.string().uuid(),
      orderIndex: z.number().int().min(0),
      sets: z.number().int().min(1).max(20).default(3),
      reps: z.string().min(1).max(24).default('10-12'),
      restSec: z.number().int().min(0).max(600).default(75),
    }),
  ),
});

const autoPlanSchema = z.object({
  splitType: z.enum(['beginner_full_body', 'ppl', 'upper_lower', 'advanced_split']),
});

const startSessionSchema = z.object({
  title: z.string().min(1).max(120),
  clientTxnId: z.string().max(120).optional(),
});

const logSetSchema = z.object({
  exerciseId: z.string().uuid(),
  setNumber: z.number().int().min(1).max(30),
  reps: z.number().int().min(0).max(500),
  weightKg: z.number().min(0).max(1000).default(0),
});

const completeSessionSchema = z.object({
  durationSec: z.number().int().min(0).max(86400).default(1800),
  caloriesBurn: z.number().int().min(0).max(5000).default(280),
  sets: z
    .array(
      z.object({
        exerciseId: z.string().uuid(),
        setNumber: z.number().int().min(1),
        reps: z.number().int().min(0),
        weightKg: z.number().min(0),
      }),
    )
    .optional(),
});

const SPLIT_TEMPLATES: Record<
  'beginner_full_body' | 'ppl' | 'upper_lower' | 'advanced_split',
  { name: string; days: Array<{ focusLabel: string; isRest: boolean; slugs: Array<{ slug: string; sets: number; reps: string; restSec: number }> }> }
> = {
  beginner_full_body: {
    name: 'Beginner Full Body',
    days: [
      { focusLabel: 'Full Body A', isRest: false, slugs: [
        { slug: 'barbell-back-squat', sets: 3, reps: '8-10', restSec: 90 },
        { slug: 'barbell-bench-press', sets: 3, reps: '8-10', restSec: 90 },
        { slug: 'seated-cable-row', sets: 3, reps: '10-12', restSec: 75 },
        { slug: 'forearm-plank', sets: 3, reps: '45s', restSec: 60 },
      ]},
      { focusLabel: 'Rest & Steps', isRest: true, slugs: [] },
      { focusLabel: 'Full Body B', isRest: false, slugs: [
        { slug: 'romanian-deadlift', sets: 3, reps: '10', restSec: 90 },
        { slug: 'overhead-shoulder-press', sets: 3, reps: '10', restSec: 75 },
        { slug: 'weighted-pull-ups', sets: 3, reps: '6-8', restSec: 90 },
        { slug: 'incline-dumbbell-curl', sets: 2, reps: '12', restSec: 60 },
      ]},
      { focusLabel: 'Rest & Mobility', isRest: true, slugs: [] },
      { focusLabel: 'Full Body C', isRest: false, slugs: [
        { slug: 'bulgarian-split-squat', sets: 3, reps: '10/leg', restSec: 90 },
        { slug: 'incline-dumbbell-press', sets: 3, reps: '10-12', restSec: 75 },
        { slug: 'cable-face-pull', sets: 3, reps: '15', restSec: 60 },
        { slug: 'rope-tricep-pushdown', sets: 2, reps: '15', restSec: 60 },
      ]},
      { focusLabel: 'Light Cardio', isRest: true, slugs: [] },
      { focusLabel: 'Full Rest', isRest: true, slugs: [] },
    ],
  },
  ppl: {
    name: 'Push-Pull-Legs',
    days: [
      { focusLabel: 'Push (Chest, Delts, Tri)', isRest: false, slugs: [
        { slug: 'barbell-bench-press', sets: 4, reps: '6-8', restSec: 120 },
        { slug: 'incline-dumbbell-press', sets: 3, reps: '10-12', restSec: 90 },
        { slug: 'dumbbell-lateral-raise', sets: 4, reps: '15', restSec: 45 },
        { slug: 'rope-tricep-pushdown', sets: 3, reps: '12-15', restSec: 60 },
      ]},
      { focusLabel: 'Pull (Back, Biceps)', isRest: false, slugs: [
        { slug: 'weighted-pull-ups', sets: 4, reps: '6-8', restSec: 120 },
        { slug: 'seated-cable-row', sets: 3, reps: '10-12', restSec: 75 },
        { slug: 'cable-face-pull', sets: 3, reps: '15', restSec: 60 },
        { slug: 'incline-dumbbell-curl', sets: 3, reps: '10-12', restSec: 60 },
      ]},
      { focusLabel: 'Legs & Core', isRest: false, slugs: [
        { slug: 'barbell-back-squat', sets: 4, reps: '6-8', restSec: 150 },
        { slug: 'romanian-deadlift', sets: 3, reps: '10', restSec: 90 },
        { slug: 'bulgarian-split-squat', sets: 3, reps: '10/leg', restSec: 90 },
        { slug: 'hanging-knee-raise', sets: 3, reps: '15', restSec: 60 },
      ]},
      { focusLabel: 'Push (Hypertrophy)', isRest: false, slugs: [
        { slug: 'overhead-shoulder-press', sets: 4, reps: '8', restSec: 90 },
        { slug: 'cable-chest-fly', sets: 3, reps: '12-15', restSec: 60 },
        { slug: 'chest-lean-dips', sets: 3, reps: '10-12', restSec: 75 },
      ]},
      { focusLabel: 'Pull (Width & Arms)', isRest: false, slugs: [
        { slug: 'weighted-pull-ups', sets: 3, reps: '8-10', restSec: 90 },
        { slug: 'seated-cable-row', sets: 3, reps: '12', restSec: 75 },
        { slug: 'hammer-curl', sets: 3, reps: '12', restSec: 60 },
      ]},
      { focusLabel: 'Legs (Power)', isRest: false, slugs: [
        { slug: 'barbell-back-squat', sets: 4, reps: '8', restSec: 120 },
        { slug: 'romanian-deadlift', sets: 3, reps: '12', restSec: 90 },
        { slug: 'forearm-plank', sets: 3, reps: '60s', restSec: 60 },
      ]},
      { focusLabel: 'Full Rest', isRest: true, slugs: [] },
    ],
  },
  upper_lower: {
    name: 'Upper / Lower',
    days: [
      { focusLabel: 'Upper Power', isRest: false, slugs: [
        { slug: 'barbell-bench-press', sets: 4, reps: '5-6', restSec: 150 },
        { slug: 'seated-cable-row', sets: 4, reps: '6-8', restSec: 120 },
        { slug: 'overhead-shoulder-press', sets: 3, reps: '8', restSec: 90 },
      ]},
      { focusLabel: 'Lower Power', isRest: false, slugs: [
        { slug: 'barbell-back-squat', sets: 4, reps: '5-6', restSec: 150 },
        { slug: 'romanian-deadlift', sets: 3, reps: '8', restSec: 120 },
        { slug: 'forearm-plank', sets: 3, reps: '60s', restSec: 60 },
      ]},
      { focusLabel: 'Active Recovery', isRest: true, slugs: [] },
      { focusLabel: 'Upper Hypertrophy', isRest: false, slugs: [
        { slug: 'incline-dumbbell-press', sets: 4, reps: '10-12', restSec: 75 },
        { slug: 'weighted-pull-ups', sets: 3, reps: '8-10', restSec: 90 },
        { slug: 'incline-dumbbell-curl', sets: 3, reps: '12', restSec: 60 },
        { slug: 'overhead-cable-extension', sets: 3, reps: '12', restSec: 60 },
      ]},
      { focusLabel: 'Lower Hypertrophy', isRest: false, slugs: [
        { slug: 'bulgarian-split-squat', sets: 3, reps: '10/leg', restSec: 90 },
        { slug: 'romanian-deadlift', sets: 3, reps: '10', restSec: 90 },
        { slug: 'hanging-knee-raise', sets: 3, reps: '15', restSec: 60 },
      ]},
      { focusLabel: 'Zone 2 Cardio', isRest: true, slugs: [] },
      { focusLabel: 'Rest', isRest: true, slugs: [] },
    ],
  },
  advanced_split: {
    name: 'Advanced Split',
    days: [
      { focusLabel: 'Chest Specialization', isRest: false, slugs: [
        { slug: 'barbell-bench-press', sets: 5, reps: '5-8', restSec: 150 },
        { slug: 'incline-dumbbell-press', sets: 4, reps: '8-10', restSec: 90 },
        { slug: 'chest-lean-dips', sets: 3, reps: '10', restSec: 90 },
        { slug: 'cable-chest-fly', sets: 3, reps: '15', restSec: 60 },
      ]},
      { focusLabel: 'Back Width & Density', isRest: false, slugs: [
        { slug: 'weighted-pull-ups', sets: 4, reps: '6-8', restSec: 120 },
        { slug: 'seated-cable-row', sets: 4, reps: '10', restSec: 90 },
        { slug: 'cable-face-pull', sets: 3, reps: '15', restSec: 60 },
      ]},
      { focusLabel: 'Legs Heavy', isRest: false, slugs: [
        { slug: 'barbell-back-squat', sets: 5, reps: '5', restSec: 180 },
        { slug: 'romanian-deadlift', sets: 4, reps: '8', restSec: 120 },
        { slug: 'bulgarian-split-squat', sets: 3, reps: '10/leg', restSec: 90 },
      ]},
      { focusLabel: 'Shoulders & Core', isRest: false, slugs: [
        { slug: 'overhead-shoulder-press', sets: 4, reps: '6-8', restSec: 120 },
        { slug: 'dumbbell-lateral-raise', sets: 4, reps: '15', restSec: 45 },
        { slug: 'hanging-knee-raise', sets: 3, reps: '15', restSec: 60 },
      ]},
      { focusLabel: 'Arms Specialization', isRest: false, slugs: [
        { slug: 'incline-dumbbell-curl', sets: 4, reps: '10', restSec: 60 },
        { slug: 'hammer-curl', sets: 3, reps: '12', restSec: 60 },
        { slug: 'rope-tricep-pushdown', sets: 4, reps: '12', restSec: 60 },
        { slug: 'overhead-cable-extension', sets: 3, reps: '12', restSec: 60 },
      ]},
      { focusLabel: 'Conditioning', isRest: true, slugs: [] },
      { focusLabel: 'Full Recovery', isRest: true, slugs: [] },
    ],
  },
};

async function ensureActivePlan(userId: string) {
  const existing = await prisma.workoutPlan.findFirst({
    where: { userId, isActive: true },
    include: {
      days: {
        orderBy: { dayOfWeek: 'asc' },
        include: {
          exercises: {
            orderBy: { orderIndex: 'asc' },
            include: { exercise: { include: { primaryMuscle: true } } },
          },
        },
      },
    },
  });
  if (existing) return existing;

  return prisma.workoutPlan.create({
    data: {
      userId,
      name: 'My Custom Split',
      mode: 'manual',
      splitType: 'custom',
      isActive: true,
      days: {
        create: DAY_NAMES.map((label, dayOfWeek) => ({
          dayOfWeek,
          focusLabel: dayOfWeek === 6 ? 'Rest & Mobility' : `${label} Training`,
          isRest: dayOfWeek === 6,
        })),
      },
    },
    include: {
      days: {
        orderBy: { dayOfWeek: 'asc' },
        include: {
          exercises: {
            orderBy: { orderIndex: 'asc' },
            include: { exercise: { include: { primaryMuscle: true } } },
          },
        },
      },
    },
  });
}

export const scheduleRouter = Router();
scheduleRouter.use(requireAuth);

scheduleRouter.get(
  '/week',
  asyncHandler(async (req, res) => {
    const plan = await ensureActivePlan(req.user!.id);
    const sessions = await prisma.workoutSession.findMany({
      where: { userId: req.user!.id, completedAt: { not: null } },
      orderBy: { completedAt: 'desc' },
      take: 5,
    });
    res.json({ plan, recentSessions: sessions });
  }),
);

scheduleRouter.put(
  '/day/:dayOfWeek',
  validate({
    params: z.object({ dayOfWeek: z.coerce.number().int().min(0).max(6) }),
    body: updateDaySchema,
  }),
  asyncHandler(async (req, res) => {
    const dayOfWeek = Number(req.params.dayOfWeek);
    const plan = await ensureActivePlan(req.user!.id);
    const day = plan.days.find(d => d.dayOfWeek === dayOfWeek);
    if (!day) throw new AppError(404, 'Plan day not found', 'DAY_NOT_FOUND');

    const updated = await prisma.$transaction(async tx => {
      await tx.planExercise.deleteMany({ where: { planDayId: day.id } });
      return tx.planDay.update({
        where: { id: day.id },
        data: {
          focusLabel: req.body.focusLabel,
          isRest: req.body.isRest,
          exercises: {
            create: req.body.exercises.map((e: { exerciseId: string; orderIndex: number; sets: number; reps: string; restSec: number }) => ({
              exerciseId: e.exerciseId,
              orderIndex: e.orderIndex,
              sets: e.sets,
              reps: e.reps,
              restSec: e.restSec,
            })),
          },
        },
        include: {
          exercises: {
            orderBy: { orderIndex: 'asc' },
            include: { exercise: { include: { primaryMuscle: true } } },
          },
        },
      });
    });

    res.json({ day: updated });
  }),
);

scheduleRouter.post(
  '/auto-plan',
  validate({ body: autoPlanSchema }),
  asyncHandler(async (req, res) => {
    const splitType = req.body.splitType as keyof typeof SPLIT_TEMPLATES;
    const template = SPLIT_TEMPLATES[splitType];
    const allExercises = await prisma.exercise.findMany({ select: { id: true, slug: true } });
    const slugMap = new Map(allExercises.map(e => [e.slug, e.id]));

    const plan = await prisma.$transaction(async tx => {
      await tx.workoutPlan.updateMany({ where: { userId: req.user!.id, isActive: true }, data: { isActive: false } });
      return tx.workoutPlan.create({
        data: {
          userId: req.user!.id,
          name: template.name,
          mode: 'template',
          splitType,
          isActive: true,
          days: {
            create: template.days.map((d, dayOfWeek) => ({
              dayOfWeek,
              focusLabel: d.focusLabel,
              isRest: d.isRest,
              exercises: {
                create: d.slugs
                  .map((s, orderIndex) => {
                    const exerciseId = slugMap.get(s.slug);
                    if (!exerciseId) return null;
                    return { exerciseId, orderIndex, sets: s.sets, reps: s.reps, restSec: s.restSec };
                  })
                  .filter((x): x is NonNullable<typeof x> => x !== null),
              },
            })),
          },
        },
        include: {
          days: {
            orderBy: { dayOfWeek: 'asc' },
            include: {
              exercises: {
                orderBy: { orderIndex: 'asc' },
                include: { exercise: { include: { primaryMuscle: true } } },
              },
            },
          },
        },
      });
    });

    res.status(201).json({ plan });
  }),
);

scheduleRouter.post(
  '/sessions',
  validate({ body: startSessionSchema }),
  asyncHandler(async (req, res) => {
    if (req.body.clientTxnId) {
      const existing = await prisma.workoutSession.findUnique({ where: { clientTxnId: req.body.clientTxnId } });
      if (existing) {
        res.json({ session: existing, deduplicated: true });
        return;
      }
    }
    const session = await prisma.workoutSession.create({
      data: {
        userId: req.user!.id,
        title: req.body.title,
        clientTxnId: req.body.clientTxnId,
      },
    });
    res.status(201).json({ session });
  }),
);

scheduleRouter.post(
  '/sessions/:id/sets',
  validate({ body: logSetSchema }),
  asyncHandler(async (req, res) => {
    const session = await prisma.workoutSession.findFirst({ where: { id: String(req.params.id), userId: req.user!.id } });
    if (!session) throw new AppError(404, 'Workout session not found', 'SESSION_NOT_FOUND');

    const log = await prisma.sessionSetLog.create({
      data: {
        sessionId: session.id,
        exerciseId: req.body.exerciseId,
        setNumber: req.body.setNumber,
        reps: req.body.reps,
        weightKg: req.body.weightKg,
      },
    });
    res.status(201).json({ set: log });
  }),
);

scheduleRouter.post(
  '/sessions/:id/complete',
  validate({ body: completeSessionSchema }),
  asyncHandler(async (req, res) => {
    const session = await prisma.workoutSession.findFirst({
      where: { id: String(req.params.id), userId: req.user!.id },
      include: { sets: true },
    });
    if (!session) throw new AppError(404, 'Workout session not found', 'SESSION_NOT_FOUND');

    if (req.body.sets?.length) {
      await prisma.sessionSetLog.createMany({
        data: req.body.sets.map((s: { exerciseId: string; setNumber: number; reps: number; weightKg: number }) => ({
          sessionId: session.id,
          ...s,
        })),
      });
    }

    const allSets = await prisma.sessionSetLog.findMany({ where: { sessionId: session.id } });
    const totalVolumeKg = allSets.reduce((sum, s) => sum + s.reps * s.weightKg, 0);

    const [updated] = await prisma.$transaction([
      prisma.workoutSession.update({
        where: { id: session.id },
        data: {
          completedAt: new Date(),
          durationSec: req.body.durationSec,
          caloriesBurn: req.body.caloriesBurn,
          totalVolumeKg,
        },
        include: { sets: true },
      }),
      prisma.user.update({
        where: { id: req.user!.id },
        data: { streakDays: { increment: 1 } },
      }),
    ]);

    await publishEvent(KAFKA_TOPICS.WORKOUT_COMPLETED, req.user!.id, {
      userId: req.user!.id,
      sessionId: updated.id,
      title: updated.title,
      durationSec: updated.durationSec ?? 0,
      caloriesBurn: updated.caloriesBurn,
      totalVolumeKg: updated.totalVolumeKg,
    });

    res.json({ session: updated });
  }),
);
