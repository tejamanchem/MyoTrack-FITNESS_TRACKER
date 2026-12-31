import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { cacheGet, cacheSet } from '../../lib/redis';
import { asyncHandler, AppError } from '../../middleware/errorHandler';
import { validate } from '../../middleware/validate';

const exercisesQuerySchema = z.object({
  muscleId: z.string().optional(),
  q: z.string().max(80).optional(),
});

export const learnRouter = Router();

learnRouter.get(
  '/muscles',
  asyncHandler(async (_req, res) => {
    const cacheKey = 'learn:muscles:v1';
    const cached = await cacheGet(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const muscles = await prisma.muscleGroup.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        subMuscles: true,
        _count: { select: { exercises: true } },
      },
    });

    const payload = { muscles };
    await cacheSet(cacheKey, payload, 600);
    res.json(payload);
  }),
);

learnRouter.get(
  '/exercises',
  validate({ query: exercisesQuerySchema }),
  asyncHandler(async (req, res) => {
    const muscleId = req.query.muscleId as string | undefined;
    const q = (req.query.q as string | undefined)?.trim();

    const cacheKey = !q ? `learn:exercises:${muscleId ?? 'all'}` : null;
    if (cacheKey) {
      const cached = await cacheGet(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }
    }

    const exercises = await prisma.exercise.findMany({
      where: {
        ...(muscleId ? { OR: [{ primaryMuscleId: muscleId }, { primaryMuscle: { slug: muscleId } }] } : {}),
        ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}),
      },
      include: {
        primaryMuscle: { select: { id: true, slug: true, name: true } },
        subMuscle: { select: { id: true, slug: true, name: true } },
      },
      orderBy: { name: 'asc' },
    });

    const payload = { exercises };
    if (cacheKey) await cacheSet(cacheKey, payload, 600);
    res.json(payload);
  }),
);

learnRouter.get(
  '/exercises/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const exercise = await prisma.exercise.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: { primaryMuscle: true, subMuscle: true },
    });
    if (!exercise) throw new AppError(404, 'Exercise not found', 'EXERCISE_NOT_FOUND');
    res.json({ exercise });
  }),
);
