import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { requireAuth } from '../../middleware/auth';
import { asyncHandler } from '../../middleware/errorHandler';
import { validate } from '../../middleware/validate';

const updateProfileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  heightCm: z.number().min(100).max(250).optional(),
  currentWeightKg: z.number().min(25).max(350).optional(),
  goal: z.enum(['cut', 'maintain', 'bulk']).optional(),
  weightUnit: z.enum(['kg', 'lb']).optional(),
  distanceUnit: z.enum(['km', 'mi']).optional(),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'athlete']).optional(),
  calorieTarget: z.number().int().min(800).max(8000).optional(),
  proteinTargetG: z.number().int().min(20).max(400).optional(),
  carbsTargetG: z.number().int().min(20).max(900).optional(),
  fatTargetG: z.number().int().min(15).max(300).optional(),
  completeOnboarding: z.boolean().optional(),
});

const PROFILE_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  avatarColor: true,
  heightCm: true,
  currentWeightKg: true,
  goal: true,
  weightUnit: true,
  distanceUnit: true,
  activityLevel: true,
  streakDays: true,
  calorieTarget: true,
  proteinTargetG: true,
  carbsTargetG: true,
  fatTargetG: true,
  onboardedAt: true,
} as const;

export const usersRouter = Router();

usersRouter.use(requireAuth);

usersRouter.get(
  '/me',
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: req.user!.id },
      select: PROFILE_SELECT,
    });
    res.json({ user });
  }),
);

usersRouter.patch(
  '/me',
  validate({ body: updateProfileSchema }),
  asyncHandler(async (req, res) => {
    const { completeOnboarding, ...data } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        ...data,
        ...(completeOnboarding ? { onboardedAt: new Date() } : {}),
      },
      select: PROFILE_SELECT,
    });
    res.json({ user });
  }),
);
