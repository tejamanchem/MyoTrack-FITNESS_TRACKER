import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { publishEvent } from '../../lib/kafka';
import { KAFKA_TOPICS } from '../../events/contracts';
import { createPresignedDownloadUrl, createPresignedUploadUrl } from '../../lib/s3';
import { requireAuth } from '../../middleware/auth';
import { AppError, asyncHandler } from '../../middleware/errorHandler';
import { validate } from '../../middleware/validate';

const logWeightSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weight: z.number().min(25).max(750),
  unit: z.enum(['kg', 'lb']).default('kg'),
  note: z.string().max(160).optional(),
});

const uploadUrlSchema = z.object({
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']).default('image/jpeg'),
  poseTag: z.enum(['front', 'side', 'back']),
  lightingNote: z.string().max(160).optional(),
  weightKg: z.number().positive().max(350).optional(),
  takenAt: z.string().datetime().optional(),
});

export const progressRouter = Router();
progressRouter.use(requireAuth);

progressRouter.post(
  '/weight',
  validate({ body: logWeightSchema }),
  asyncHandler(async (req, res) => {
    const weightKg = Number((req.body.unit === 'lb' ? req.body.weight / 2.20462 : req.body.weight).toFixed(2));
    const dateObj = new Date(`${req.body.date}T00:00:00.000Z`);

    const [entry] = await prisma.$transaction([
      prisma.weightLog.upsert({
        where: { userId_date: { userId: req.user!.id, date: dateObj } },
        update: { weightKg, note: req.body.note },
        create: { userId: req.user!.id, date: dateObj, weightKg, note: req.body.note },
      }),
      prisma.user.update({
        where: { id: req.user!.id },
        data: { currentWeightKg: weightKg },
      }),
    ]);

    await publishEvent(KAFKA_TOPICS.CHECKIN_LOGGED, req.user!.id, {
      userId: req.user!.id,
      kind: 'weight',
      weightKg,
      date: req.body.date,
    });

    res.status(201).json({ entry });
  }),
);

progressRouter.get(
  '/weight/trend',
  asyncHandler(async (req, res) => {
    const days = Math.min(90, Math.max(7, Number(req.query.days) || 30));
    const since = new Date();
    since.setUTCDate(since.getUTCDate() - days);

    const rows = await prisma.weightLog.findMany({
      where: { userId: req.user!.id, date: { gte: since } },
      orderBy: { date: 'asc' },
    });

    const points = rows.map((r, i) => {
      const windowSlice = rows.slice(Math.max(0, i - 6), i + 1);
      const rollingAvgKg = Number(
        (windowSlice.reduce((sum, x) => sum + x.weightKg, 0) / windowSlice.length).toFixed(2),
      );
      return {
        date: r.date.toISOString().slice(0, 10),
        weightKg: r.weightKg,
        rollingAvgKg,
      };
    });

    const latestKg = points[points.length - 1]?.weightKg ?? null;
    const prevWeekKg = points[Math.max(0, points.length - 8)]?.weightKg ?? null;
    const weeklyDeltaKg = latestKg !== null && prevWeekKg !== null ? Number((latestKg - prevWeekKg).toFixed(2)) : 0;

    res.json({ points, latestKg, weeklyDeltaKg });
  }),
);

progressRouter.post(
  '/photos/upload-url',
  validate({ body: uploadUrlSchema }),
  asyncHandler(async (req, res) => {
    const ext = req.body.contentType === 'image/png' ? 'png' : req.body.contentType === 'image/webp' ? 'webp' : 'jpg';
    const objectKey = `users/${req.user!.id}/progress/${crypto.randomUUID()}.${ext}`;

    const photo = await prisma.progressPhoto.create({
      data: {
        userId: req.user!.id,
        objectKey,
        contentType: req.body.contentType,
        poseTag: req.body.poseTag,
        lightingNote: req.body.lightingNote,
        weightKg: req.body.weightKg,
        takenAt: req.body.takenAt ? new Date(req.body.takenAt) : new Date(),
        status: 'pending',
      },
    });

    const uploadUrl = await createPresignedUploadUrl(objectKey, req.body.contentType);
    res.status(201).json({ photoId: photo.id, objectKey, uploadUrl, expiresInSec: 300 });
  }),
);

progressRouter.post(
  '/photos/:id/complete',
  asyncHandler(async (req, res) => {
    const photo = await prisma.progressPhoto.findFirst({ where: { id: String(req.params.id), userId: req.user!.id } });
    if (!photo) throw new AppError(404, 'Progress photo not found', 'PHOTO_NOT_FOUND');

    await publishEvent(KAFKA_TOPICS.CHECKIN_LOGGED, req.user!.id, {
      userId: req.user!.id,
      kind: 'photo',
      photoId: photo.id,
      objectKey: photo.objectKey,
      date: photo.takenAt.toISOString().slice(0, 10),
    });

    res.json({ ok: true, photoId: photo.id, status: 'queued_for_processing' });
  }),
);

progressRouter.get(
  '/photos',
  asyncHandler(async (req, res) => {
    const photos = await prisma.progressPhoto.findMany({
      where: { userId: req.user!.id },
      orderBy: { takenAt: 'desc' },
      take: 30,
    });

    const signed = await Promise.all(
      photos.map(async p => {
        const url = await createPresignedDownloadUrl(p.objectKey).catch(() => null);
        const thumbUrl = p.thumbKey ? await createPresignedDownloadUrl(p.thumbKey).catch(() => null) : url;
        return {
          id: p.id,
          poseTag: p.poseTag,
          lightingNote: p.lightingNote,
          weightKg: p.weightKg,
          status: p.status,
          exifStripped: p.exifStripped,
          takenAt: p.takenAt,
          url,
          thumbUrl,
        };
      }),
    );

    res.json({ photos: signed, encrypted: true });
  }),
);
