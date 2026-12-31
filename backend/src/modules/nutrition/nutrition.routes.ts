import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { requireAuth } from '../../middleware/auth';
import { AppError, asyncHandler } from '../../middleware/errorHandler';
import { validate } from '../../middleware/validate';

const searchQuerySchema = z.object({
  q: z.string().max(80).default(''),
  state: z.enum(['raw', 'cooked']).optional(),
  grams: z.coerce.number().min(1).max(2000).optional(),
});

const customFoodSchema = z.object({
  name: z.string().min(1).max(80),
  category: z.string().max(40).default('Custom'),
  state: z.enum(['raw', 'cooked']).default('cooked'),
  calories: z.number().min(0).max(1000),
  proteinG: z.number().min(0).max(100),
  carbsG: z.number().min(0).max(100),
  fatG: z.number().min(0).max(100),
  fiberG: z.number().min(0).max(100).default(0),
});

const createLogSchema = z.object({
  foodId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  state: z.enum(['raw', 'cooked']),
  grams: z.number().positive().max(2500),
});

const summaryQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

function scaleMacros(
  food: { basisGrams: number; calories: number; proteinG: number; carbsG: number; fatG: number; fiberG: number },
  grams: number,
) {
  const m = grams / (food.basisGrams || 100);
  return {
    grams,
    calories: Math.round(food.calories * m),
    proteinG: Number((food.proteinG * m).toFixed(1)),
    carbsG: Number((food.carbsG * m).toFixed(1)),
    fatG: Number((food.fatG * m).toFixed(1)),
    fiberG: Number((food.fiberG * m).toFixed(1)),
  };
}

function computeWellnessEstimate(weightKg: number, goal: 'cut' | 'maintain' | 'bulk') {
  const mult = goal === 'cut' ? { kcal: 29.5, p: 2.2, c: 3.0, f: 0.9 } : goal === 'bulk' ? { kcal: 36.5, p: 2.0, c: 4.7, f: 1.0 } : { kcal: 33.0, p: 2.0, c: 3.8, f: 0.95 };
  return {
    goal,
    weightKg,
    calories: Math.round(weightKg * mult.kcal),
    proteinG: Math.round(weightKg * mult.p),
    carbsG: Math.round(weightKg * mult.c),
    fatG: Math.round(weightKg * mult.f),
    disclaimer: 'Wellness estimate — not medical advice. Adjust anytime.',
  };
}

export const nutritionRouter = Router();
nutritionRouter.use(requireAuth);

async function lookupOpenFoodFacts(query: string, targetState: 'raw' | 'cooked') {
  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=8&fields=product_name,brands,categories_tags,nutriments`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3800);
    const res = await fetch(url, { signal: controller.signal, headers: { 'User-Agent': 'MyoTrack/1.0' } });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = (await res.json()) as { products?: Array<{ product_name?: string; brands?: string; nutriments?: Record<string, number> }> };
    const results: Array<{
      id: string;
      slug: string;
      name: string;
      category: string;
      basisGrams: number;
      state: 'raw' | 'cooked';
      calories: number;
      proteinG: number;
      carbsG: number;
      fatG: number;
      fiberG: number;
      isCustom: boolean;
      source: string;
    }> = [];

    for (const p of data.products ?? []) {
      const name = (p.product_name ?? '').trim();
      const n = p.nutriments ?? {};
      const kcal = Number(n['energy-kcal_100g'] ?? n['energy-kcal'] ?? 0);
      if (!name || kcal <= 0) continue;
      const slug = `off-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`;
      const proteinG = Number((n.proteins_100g ?? 0).toFixed(1));
      const carbsG = Number((n.carbohydrates_100g ?? 0).toFixed(1));
      const fatG = Number((n.fat_100g ?? 0).toFixed(1));
      const fiberG = Number((n.fiber_100g ?? 0).toFixed(1));

      try {
        const cached = await prisma.food.upsert({
          where: { slug_state: { slug, state: targetState } },
          update: {},
          create: {
            slug,
            name: p.brands ? `${name} (${p.brands.split(',')[0]})` : name,
            category: 'Global Lookup',
            basisGrams: 100,
            state: targetState,
            calories: Math.round(kcal),
            proteinG,
            carbsG,
            fatG,
            fiberG,
            isCustom: false,
          },
        });
        results.push({ ...cached, source: 'openfoodfacts_live' });
      } catch {
        // skip duplicate/invalid
      }
      if (results.length >= 6) break;
    }
    return results;
  } catch {
    return [];
  }
}

nutritionRouter.get(
  '/foods',
  validate({ query: searchQuerySchema }),
  asyncHandler(async (req, res) => {
    const q = ((req.query.q as string) || '').trim();
    const state = req.query.state as 'raw' | 'cooked' | undefined;
    const grams = req.query.grams as number | undefined;

    const rows = await prisma.food.findMany({
      where: {
        ...(state ? { state } : {}),
        AND: [
          { OR: [{ isCustom: false }, { ownerId: req.user!.id }] },
          ...(q
            ? [{ OR: [{ name: { contains: q, mode: 'insensitive' as const } }, { category: { contains: q, mode: 'insensitive' as const } }] }]
            : []),
        ],
      },
      orderBy: [{ name: 'asc' }, { state: 'asc' }],
      take: 40,
    });

    let combined: Array<(typeof rows)[number] & { source?: string }> = rows.map(r => ({ ...r, source: r.isCustom ? 'custom' : 'myotrack_db' }));

    // Fallback to live OpenFoodFacts global lookup when DB has sparse matches
    if (q.length >= 2 && combined.length < 3) {
      const live = await lookupOpenFoodFacts(q, state ?? 'cooked');
      const seen = new Set(combined.map(x => x.id));
      for (const item of live) {
        if (!seen.has(item.id)) combined.push(item as any);
      }
    }

    const foods = combined.map(f => ({
      ...f,
      ...(grams ? { scaled: scaleMacros(f, grams) } : {}),
    }));

    res.json({ foods });
  }),
);

nutritionRouter.post(
  '/foods',
  validate({ body: customFoodSchema }),
  asyncHandler(async (req, res) => {
    const slug = `${req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    const food = await prisma.food.create({
      data: {
        slug,
        name: req.body.name,
        category: req.body.category,
        state: req.body.state,
        basisGrams: 100,
        calories: req.body.calories,
        proteinG: req.body.proteinG,
        carbsG: req.body.carbsG,
        fatG: req.body.fatG,
        fiberG: req.body.fiberG,
        isCustom: true,
        ownerId: req.user!.id,
      },
    });
    res.status(201).json({ food });
  }),
);

nutritionRouter.post(
  '/logs',
  validate({ body: createLogSchema }),
  asyncHandler(async (req, res) => {
    const food = await prisma.food.findUnique({ where: { id: req.body.foodId } });
    if (!food) throw new AppError(404, 'Food not found', 'FOOD_NOT_FOUND');

    const scaled = scaleMacros(food, req.body.grams);
    const log = await prisma.mealLog.create({
      data: {
        userId: req.user!.id,
        foodId: food.id,
        date: new Date(`${req.body.date}T00:00:00.000Z`),
        mealType: req.body.mealType,
        state: req.body.state,
        grams: req.body.grams,
        calories: scaled.calories,
        proteinG: scaled.proteinG,
        carbsG: scaled.carbsG,
        fatG: scaled.fatG,
        fiberG: scaled.fiberG,
      },
      include: { food: { select: { name: true, category: true } } },
    });

    res.status(201).json({ log });
  }),
);

nutritionRouter.delete(
  '/logs/:id',
  asyncHandler(async (req, res) => {
    const existing = await prisma.mealLog.findFirst({ where: { id: String(req.params.id), userId: req.user!.id } });
    if (!existing) throw new AppError(404, 'Meal log not found', 'LOG_NOT_FOUND');
    await prisma.mealLog.delete({ where: { id: existing.id } });
    res.json({ ok: true });
  }),
);

nutritionRouter.get(
  '/summary',
  validate({ query: summaryQuerySchema }),
  asyncHandler(async (req, res) => {
    const dateStr = (req.query.date as string) || new Date().toISOString().slice(0, 10);
    const dateObj = new Date(`${dateStr}T00:00:00.000Z`);

    const [logs, user] = await Promise.all([
      prisma.mealLog.findMany({
        where: { userId: req.user!.id, date: dateObj },
        include: { food: { select: { name: true, category: true } } },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.user.findUniqueOrThrow({
        where: { id: req.user!.id },
        select: { currentWeightKg: true, goal: true, calorieTarget: true, proteinTargetG: true, carbsTargetG: true, fatTargetG: true },
      }),
    ]);

    const totals = logs.reduce(
      (acc, l) => ({
        calories: acc.calories + l.calories,
        proteinG: Number((acc.proteinG + l.proteinG).toFixed(1)),
        carbsG: Number((acc.carbsG + l.carbsG).toFixed(1)),
        fatG: Number((acc.fatG + l.fatG).toFixed(1)),
        fiberG: Number((acc.fiberG + l.fiberG).toFixed(1)),
      }),
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 },
    );

    const meals = {
      breakfast: logs.filter(l => l.mealType === 'breakfast'),
      lunch: logs.filter(l => l.mealType === 'lunch'),
      dinner: logs.filter(l => l.mealType === 'dinner'),
      snack: logs.filter(l => l.mealType === 'snack'),
    };

    res.json({
      date: dateStr,
      totals,
      targets: {
        calories: user.calorieTarget,
        proteinG: user.proteinTargetG,
        carbsG: user.carbsTargetG,
        fatG: user.fatTargetG,
      },
      meals,
      estimate: computeWellnessEstimate(user.currentWeightKg ?? 74, user.goal),
    });
  }),
);

nutritionRouter.get(
  '/targets/estimate',
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: req.user!.id },
      select: { currentWeightKg: true, goal: true },
    });
    res.json({ estimate: computeWellnessEstimate(user.currentWeightKg ?? 74, user.goal) });
  }),
);
