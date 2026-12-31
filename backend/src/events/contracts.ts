import { z } from 'zod';

export const KAFKA_TOPICS = {
  WORKOUT_COMPLETED: 'workout.completed',
  CHECKIN_LOGGED: 'checkin.logged',
  CHALLENGE_REP_SUBMITTED: 'challenge.rep_submitted',
  PHOTO_UPLOADED: 'photo.uploaded',
} as const;

export const workoutCompletedSchema = z.object({
  eventId: z.string().uuid(),
  occurredAt: z.string().datetime(),
  userId: z.string().uuid(),
  sessionId: z.string().uuid(),
  title: z.string(),
  durationSec: z.number().int().nonnegative(),
  caloriesBurn: z.number().int().nonnegative(),
  totalVolumeKg: z.number().nonnegative(),
});

export const checkinLoggedSchema = z.object({
  eventId: z.string().uuid(),
  occurredAt: z.string().datetime(),
  userId: z.string().uuid(),
  kind: z.enum(['weight', 'photo']),
  weightKg: z.number().positive().optional(),
  photoId: z.string().uuid().optional(),
  objectKey: z.string().optional(),
  date: z.string(),
});

export const challengeRepSubmittedSchema = z.object({
  eventId: z.string().uuid(),
  occurredAt: z.string().datetime(),
  userId: z.string().uuid(),
  userName: z.string(),
  roomId: z.string().uuid(),
  challengeId: z.string().uuid(),
  submissionId: z.string().uuid(),
  exerciseKey: z.enum(['pushups', 'pullups', 'squats', 'plank']),
  metric: z.enum(['reps', 'duration_sec']),
  value: z.number().int().positive(),
  pointsAwarded: z.number().int().nonnegative(),
  proofMediaKey: z.string().nullable().optional(),
});

export type WorkoutCompletedEvent = z.infer<typeof workoutCompletedSchema>;
export type CheckinLoggedEvent = z.infer<typeof checkinLoggedSchema>;
export type ChallengeRepSubmittedEvent = z.infer<typeof challengeRepSubmittedSchema>;
