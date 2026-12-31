import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { publishEvent } from '../../lib/kafka';
import { KAFKA_TOPICS } from '../../events/contracts';
import { leaderboardFetch, leaderboardIncrement } from '../../lib/redis';
import { requireAuth } from '../../middleware/auth';
import { AppError, asyncHandler } from '../../middleware/errorHandler';
import { validate } from '../../middleware/validate';

const createRoomSchema = z.object({
  name: z.string().min(2).max(80),
  starterChallenges: z
    .array(z.enum(['pushups', 'pullups', 'squats', 'plank']))
    .min(1)
    .default(['pushups', 'pullups', 'squats', 'plank']),
});

const joinRoomSchema = z.object({
  inviteCode: z.string().min(3).max(20),
});

const submitChallengeSchema = z.object({
  value: z.number().int().positive().max(10000),
  proofMediaKey: z.string().max(300).nullable().optional(),
  clientTxnId: z.string().max(120).optional(),
});

const CHALLENGE_META = {
  pushups: { title: 'Max Push-ups', metric: 'reps' as const, pointsPerUnit: 5 },
  pullups: { title: 'Strict Pull-ups', metric: 'reps' as const, pointsPerUnit: 15 },
  squats: { title: 'Air Squats (2 min)', metric: 'reps' as const, pointsPerUnit: 3 },
  plank: { title: 'Plank Hold', metric: 'duration_sec' as const, pointsPerUnit: 2 },
};

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rand = (n: number) => Array.from({ length: n }, () => chars[crypto.randomInt(chars.length)]).join('');
  return `${rand(4)}-${rand(3)}`;
}

async function computeLeaderboard(roomId: string, window: 'week' | 'all') {
  const members = await prisma.roomMember.findMany({
    where: { roomId },
    include: {
      user: { select: { id: true, name: true, avatarColor: true, streakDays: true } },
    },
  });

  // 1. Prefer Redis Sorted Set (O(log N) realtime)
  const cached = await leaderboardFetch(roomId, window, 50);
  if (cached && cached.length > 0) {
    const scoreMap = new Map(cached.map(r => [r.userId, r.score]));
    const rows = members
      .map(m => ({
        userId: m.user.id,
        name: m.user.name,
        avatarColor: m.user.avatarColor,
        streakDays: m.user.streakDays,
        points: Math.round(scoreMap.get(m.user.id) ?? 0),
      }))
      .sort((a, b) => b.points - a.points)
      .map((row, idx) => ({ rank: idx + 1, ...row }));
    return { source: 'redis', rows };
  }

  // 2. Fallback to immutable Postgres submission ledger
  const weekAgo = new Date();
  weekAgo.setUTCDate(weekAgo.getUTCDate() - 7);

  const sums = await prisma.challengeSubmission.groupBy({
    by: ['userId'],
    where: {
      challenge: { roomId },
      ...(window === 'week' ? { createdAt: { gte: weekAgo } } : {}),
    },
    _sum: { pointsAwarded: true },
  });
  const sumMap = new Map(sums.map(s => [s.userId, s._sum.pointsAwarded ?? 0]));

  const rows = members
    .map(m => ({
      userId: m.user.id,
      name: m.user.name,
      avatarColor: m.user.avatarColor,
      streakDays: m.user.streakDays,
      points: sumMap.get(m.user.id) ?? 0,
    }))
    .sort((a, b) => b.points - a.points)
    .map((row, idx) => ({ rank: idx + 1, ...row }));

  return { source: 'postgres', rows };
}

export const groupsRouter = Router();
groupsRouter.use(requireAuth);

groupsRouter.get(
  '/rooms',
  asyncHandler(async (req, res) => {
    const memberships = await prisma.roomMember.findMany({
      where: { userId: req.user!.id },
      include: {
        room: {
          include: {
            members: { include: { user: { select: { id: true, name: true, avatarColor: true } } } },
            _count: { select: { challenges: true } },
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });

    const rooms = await Promise.all(
      memberships.map(async m => {
        const lb = await computeLeaderboard(m.room.id, 'week');
        const myRank = lb.rows.find(r => r.userId === req.user!.id)?.rank ?? lb.rows.length;
        return {
          id: m.room.id,
          name: m.room.name,
          inviteCode: m.room.inviteCode,
          challengeCount: m.room._count.challenges,
          memberCount: m.room.members.length,
          myRank,
          members: m.room.members.slice(0, 6).map(x => x.user),
        };
      }),
    );

    res.json({ rooms });
  }),
);

groupsRouter.post(
  '/rooms',
  validate({ body: createRoomSchema }),
  asyncHandler(async (req, res) => {
    const inviteCode = generateInviteCode();
    const endsAt = new Date();
    endsAt.setUTCDate(endsAt.getUTCDate() + 30);

    const room = await prisma.room.create({
      data: {
        name: req.body.name,
        inviteCode,
        ownerId: req.user!.id,
        members: { create: { userId: req.user!.id } },
        challenges: {
          create: (req.body.starterChallenges as Array<keyof typeof CHALLENGE_META>).map(key => ({
            exerciseKey: key,
            title: CHALLENGE_META[key].title,
            metric: CHALLENGE_META[key].metric,
            pointsPerUnit: CHALLENGE_META[key].pointsPerUnit,
            endsAt,
          })),
        },
        feedEvents: {
          create: {
            userId: req.user!.id,
            eventType: 'room.created',
            message: `created "${req.body.name}" (code: ${inviteCode})`,
          },
        },
      },
      include: { challenges: true, members: true },
    });

    res.status(201).json({ room });
  }),
);

groupsRouter.post(
  '/rooms/join',
  validate({ body: joinRoomSchema }),
  asyncHandler(async (req, res) => {
    const code = req.body.inviteCode.trim().toUpperCase();
    const room = await prisma.room.findUnique({ where: { inviteCode: code } });
    if (!room) throw new AppError(404, 'Room invite code not found', 'ROOM_NOT_FOUND');

    await prisma.roomMember.upsert({
      where: { roomId_userId: { roomId: room.id, userId: req.user!.id } },
      update: {},
      create: { roomId: room.id, userId: req.user!.id },
    });

    await prisma.activityEvent.create({
      data: {
        roomId: room.id,
        userId: req.user!.id,
        eventType: 'room.joined',
        message: 'joined the challenge room',
      },
    });

    res.json({ room });
  }),
);

groupsRouter.get(
  '/rooms/:id',
  asyncHandler(async (req, res) => {
    const roomId = String(req.params.id);
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: {
        members: { include: { user: { select: { id: true, name: true, avatarColor: true, streakDays: true } } } },
        challenges: { orderBy: { startsAt: 'asc' } },
        feedEvents: {
          orderBy: { createdAt: 'desc' },
          take: 30,
          include: {
            user: { select: { id: true, name: true, avatarColor: true } },
            reactions: true,
          },
        },
      },
    });
    if (!room) throw new AppError(404, 'Room not found', 'ROOM_NOT_FOUND');

    const isMember = room.members.some(m => m.userId === req.user!.id);
    if (!isMember) throw new AppError(403, 'Join this room first', 'NOT_ROOM_MEMBER');

    const challenges = await Promise.all(
      room.challenges.map(async ch => {
        const [myBestRow, leaderRow] = await Promise.all([
          prisma.challengeSubmission.findFirst({
            where: { challengeId: ch.id, userId: req.user!.id },
            orderBy: { value: 'desc' },
          }),
          prisma.challengeSubmission.findFirst({
            where: { challengeId: ch.id },
            orderBy: { value: 'desc' },
            include: { user: { select: { name: true } } },
          }),
        ]);
        return {
          ...ch,
          myBest: myBestRow?.value ?? 0,
          leaderScore: leaderRow?.value ?? 0,
          leaderName: leaderRow?.user.name ?? 'Unclaimed',
        };
      }),
    );

    const feed = room.feedEvents.map(ev => {
      const grouped = new Map<string, { emoji: string; count: number; reacted: boolean }>();
      ev.reactions.forEach(rx => {
        const entry = grouped.get(rx.emoji) ?? { emoji: rx.emoji, count: 0, reacted: false };
        entry.count += 1;
        if (rx.userId === req.user!.id) entry.reacted = true;
        grouped.set(rx.emoji, entry);
      });
      return {
        id: ev.id,
        user: ev.user,
        eventType: ev.eventType,
        message: ev.message,
        createdAt: ev.createdAt,
        reactions: [...grouped.values()],
      };
    });

    res.json({
      room: { id: room.id, name: room.name, inviteCode: room.inviteCode, members: room.members.map(m => m.user) },
      challenges,
      feed,
    });
  }),
);

groupsRouter.post(
  '/challenges/:id/submit',
  validate({ body: submitChallengeSchema }),
  asyncHandler(async (req, res) => {
    if (req.body.clientTxnId) {
      const dup = await prisma.challengeSubmission.findUnique({ where: { clientTxnId: req.body.clientTxnId } });
      if (dup) {
        res.json({ submission: dup, deduplicated: true });
        return;
      }
    }

    const challengeId = String(req.params.id);
    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId },
      include: { room: { include: { members: { where: { userId: req.user!.id } } } } },
    });
    if (!challenge) throw new AppError(404, 'Challenge not found', 'CHALLENGE_NOT_FOUND');
    if (challenge.room.members.length === 0) throw new AppError(403, 'Not a member of this room', 'NOT_ROOM_MEMBER');

    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id }, select: { name: true } });
    const pointsAwarded = Math.max(10, Math.round(req.body.value * challenge.pointsPerUnit * 0.4));

    // Immutable append-only submission row
    const submission = await prisma.challengeSubmission.create({
      data: {
        challengeId: challenge.id,
        userId: req.user!.id,
        value: req.body.value,
        pointsAwarded,
        proofMediaKey: req.body.proofMediaKey ?? null,
        clientTxnId: req.body.clientTxnId,
      },
    });

    // Idempotent Redis ZSET update (deduped by submission.id) + Kafka event for async feed/analytics
    await leaderboardIncrement(challenge.roomId, req.user!.id, pointsAwarded, submission.id);
    await publishEvent(KAFKA_TOPICS.CHALLENGE_REP_SUBMITTED, challenge.roomId, {
      userId: req.user!.id,
      userName: user.name,
      roomId: challenge.roomId,
      challengeId: challenge.id,
      submissionId: submission.id,
      exerciseKey: challenge.exerciseKey,
      metric: challenge.metric,
      value: submission.value,
      pointsAwarded,
      proofMediaKey: submission.proofMediaKey,
    });

    const leaderboard = await computeLeaderboard(challenge.roomId, 'week');
    res.status(201).json({ submission, pointsAwarded, leaderboard });
  }),
);

groupsRouter.get(
  '/rooms/:id/leaderboard',
  validate({ query: z.object({ window: z.enum(['week', 'all']).default('week') }) }),
  asyncHandler(async (req, res) => {
    const roomId = String(req.params.id);
    const window = req.query.window as 'week' | 'all';
    const leaderboard = await computeLeaderboard(roomId, window);
    res.json({ roomId, window, ...leaderboard });
  }),
);

groupsRouter.post(
  '/rooms/:id/feed',
  validate({ body: z.object({ message: z.string().min(1).max(280) }) }),
  asyncHandler(async (req, res) => {
    const event = await prisma.activityEvent.create({
      data: {
        roomId: String(req.params.id),
        userId: req.user!.id,
        eventType: 'room.note',
        message: req.body.message,
      },
      include: { user: { select: { id: true, name: true, avatarColor: true } } },
    });
    res.status(201).json({ event });
  }),
);

groupsRouter.post(
  '/events/:eventId/react',
  validate({ body: z.object({ emoji: z.string().min(1).max(8) }) }),
  asyncHandler(async (req, res) => {
    const eventId = String(req.params.eventId);
    const existing = await prisma.activityReaction.findUnique({
      where: {
        eventId_userId_emoji: {
          eventId,
          userId: req.user!.id,
          emoji: req.body.emoji,
        },
      },
    });
    if (existing) {
      await prisma.activityReaction.delete({ where: { id: existing.id } });
      res.json({ reacted: false });
      return;
    }
    await prisma.activityReaction.create({
      data: { eventId, userId: req.user!.id, emoji: req.body.emoji },
    });
    res.json({ reacted: true });
  }),
);
