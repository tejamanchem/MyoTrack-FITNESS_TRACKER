import sharp from 'sharp';
import { createKafkaConsumer } from '../lib/kafka';
import { logger } from '../lib/logger';
import { prisma } from '../lib/prisma';
import { leaderboardIncrement } from '../lib/redis';
import { getObjectBuffer, putObjectBuffer } from '../lib/s3';
import {
  KAFKA_TOPICS,
  workoutCompletedSchema,
  checkinLoggedSchema,
  challengeRepSubmittedSchema,
} from './contracts';

function formatMetric(metric: string, value: number): string {
  if (metric === 'duration_sec') {
    const m = Math.floor(value / 60);
    const s = value % 60;
    return `${m}m ${String(s).padStart(2, '0')}s`;
  }
  return `${value} reps`;
}

export async function startKafkaConsumers(): Promise<() => Promise<void>> {
  const consumer = createKafkaConsumer();
  try {
    await consumer.connect();
    await consumer.subscribe({ topic: KAFKA_TOPICS.WORKOUT_COMPLETED, fromBeginning: false });
    await consumer.subscribe({ topic: KAFKA_TOPICS.CHECKIN_LOGGED, fromBeginning: false });
    await consumer.subscribe({ topic: KAFKA_TOPICS.CHALLENGE_REP_SUBMITTED, fromBeginning: false });

    await consumer.run({
      eachMessage: async ({ topic, message }) => {
        if (!message.value) return;
        const raw = JSON.parse(message.value.toString('utf8'));

        try {
          if (topic === KAFKA_TOPICS.CHALLENGE_REP_SUBMITTED) {
            const evt = challengeRepSubmittedSchema.parse(raw);
            await leaderboardIncrement(evt.roomId, evt.userId, evt.pointsAwarded, evt.submissionId);
            await prisma.activityEvent.create({
              data: {
                roomId: evt.roomId,
                userId: evt.userId,
                eventType: 'challenge.rep_submitted',
                message: `logged ${formatMetric(evt.metric, evt.value)} in ${evt.exerciseKey}${evt.proofMediaKey ? ' (proof attached)' : ''}`,
              },
            });
          } else if (topic === KAFKA_TOPICS.WORKOUT_COMPLETED) {
            const evt = workoutCompletedSchema.parse(raw);
            const today = new Date(evt.occurredAt.slice(0, 10));
            await prisma.dailyTelemetry.upsert({
              where: {
                userId_date_source: { userId: evt.userId, date: today, source: 'manual' },
              },
              update: { activeCalories: { increment: evt.caloriesBurn } },
              create: {
                userId: evt.userId,
                date: today,
                source: 'manual',
                activeCalories: evt.caloriesBurn,
              },
            });
          } else if (topic === KAFKA_TOPICS.CHECKIN_LOGGED) {
            const evt = checkinLoggedSchema.parse(raw);
            if (evt.kind === 'photo' && evt.photoId && evt.objectKey) {
              await processProgressPhoto(evt.photoId, evt.objectKey);
            }
          }
        } catch (err) {
          logger.error({ err, topic }, 'Kafka consumer message processing failed');
        }
      },
    });

    logger.info('Kafka consumers running');
    return async () => {
      await consumer.disconnect().catch(() => undefined);
    };
  } catch (err) {
    logger.warn({ err }, 'Kafka consumers skipped — broker unavailable');
    return async () => undefined;
  }
}

async function processProgressPhoto(photoId: string, objectKey: string): Promise<void> {
  await prisma.progressPhoto.update({
    where: { id: photoId },
    data: { status: 'processing' },
  });

  try {
    const rawBuf = await getObjectBuffer(objectKey);

    // Strip all EXIF / GPS metadata by re-encoding cleanly without metadata
    const sanitized = await sharp(rawBuf).rotate().jpeg({ quality: 88 }).toBuffer();
    await putObjectBuffer(objectKey, sanitized, 'image/jpeg');

    const thumbKey = objectKey.replace(/(\.[^.]+)?$/, '_thumb.jpg');
    const thumb = await sharp(sanitized).resize(320, 420, { fit: 'cover' }).jpeg({ quality: 78 }).toBuffer();
    await putObjectBuffer(thumbKey, thumb, 'image/jpeg');

    await prisma.progressPhoto.update({
      where: { id: photoId },
      data: { status: 'ready', exifStripped: true, thumbKey },
    });
    logger.info({ photoId, thumbKey }, 'Processed private progress photo (EXIF stripped + thumb)');
  } catch (err) {
    logger.error({ err, photoId }, 'Progress photo processing failed');
    await prisma.progressPhoto.update({
      where: { id: photoId },
      data: { status: 'failed' },
    });
  }
}
