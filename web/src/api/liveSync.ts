import { api, fromApiMeal } from './endpoints';
import { useAppStore } from '../store/useAppStore';
import { AnimKey, ChallengeRoom, MealLogItem, MealSlot, PoseTag, ScheduleDay, SplitId } from '../types';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TODAY = () => new Date().toISOString().slice(0, 10);

export async function hydrateFromBackend(): Promise<void> {
  const [me, telemetry, sched, nut, trend, photos, roomSummaries] = await Promise.all([
    api.getMe(),
    api.getTelemetrySummary('week'),
    api.getScheduleWeek(),
    api.getNutritionSummary(TODAY()),
    api.getWeightTrend(),
    api.getProgressPhotos(),
    api.getRooms(),
  ]);

  const scheduleDays: ScheduleDay[] = (sched.plan?.days ?? []).map((d: any) => ({
    day: DAY_LABELS[d.dayOfWeek] ?? 'Day',
    dateNum: String(28 + d.dayOfWeek),
    focus: d.focusLabel,
    isRest: d.isRest,
    exercises: (d.exercises ?? []).map((pe: any) => ({
      id: pe.exerciseId,
      name: pe.exercise?.name ?? 'Exercise',
      muscle: pe.exercise?.primaryMuscle?.name ?? 'Muscle',
      sets: String(pe.sets),
      reps: pe.reps,
      rest: `${pe.restSec}s`,
      anim: (pe.exercise?.animKey as AnimKey) ?? 'press',
    })),
  }));

  const meals: Record<MealSlot, MealLogItem[]> = {
    Breakfast: [],
    Lunch: [],
    Dinner: [],
    Snacks: [],
  };
  (['breakfast', 'lunch', 'dinner', 'snack'] as const).forEach((k) => {
    const slot = fromApiMeal(k);
    meals[slot] = (nut.meals?.[k] ?? []).map((l: any) => ({
      id: l.id,
      name: l.food?.name ?? 'Food',
      state: l.state === 'raw' ? 'Raw' : 'Cooked',
      grams: l.grams,
      kcal: Math.round(l.calories),
      p: l.proteinG,
      c: l.carbsG,
      f: l.fatG,
      fib: l.fiberG,
    }));
  });

  const rooms: ChallengeRoom[] = await Promise.all(
    (roomSummaries ?? []).map(async (rs: any) => {
      const [detail, lbWeek, lbAll] = await Promise.all([
        api.getRoomDetail(rs.id),
        api.getLeaderboard(rs.id, 'week'),
        api.getLeaderboard(rs.id, 'all'),
      ]);
      const allMap = new Map<string, number>((lbAll.rows ?? []).map((r: any) => [r.userId, r.points]));
      return {
        id: rs.id,
        name: rs.name,
        code: rs.inviteCode,
        daysLeft: 14,
        members: (lbWeek.rows ?? []).map((r: any) => ({
          id: r.userId === me.id ? 'me' : r.userId,
          name: r.userId === me.id ? `You (${r.name})` : r.name,
          init: String(r.name).slice(0, 2).toUpperCase(),
          color: r.avatarColor ?? '#38BDF8',
          weekPts: r.points,
          allPts: allMap.get(r.userId) ?? r.points,
          streak: r.streakDays ?? 0,
        })),
        challenges: (detail.challenges ?? []).map((ch: any) => ({
          id: ch.id,
          title: ch.title,
          type: ch.metric === 'duration_sec' ? 'time' : 'reps',
          myBest: ch.myBest ?? 0,
          leaderScore: ch.leaderScore ?? 0,
          leaderName: ch.leaderName ?? 'Unclaimed',
          timeLeft: 'Active',
          pointsPerUnit: ch.pointsPerUnit ?? 5,
        })),
        feed: (detail.feed ?? []).map((ev: any) => ({
          id: ev.id,
          user: ev.user?.id === me.id ? `You (${ev.user.name})` : (ev.user?.name ?? 'Member'),
          init: String(ev.user?.name ?? 'M').slice(0, 2).toUpperCase(),
          color: ev.user?.avatarColor ?? '#C6FF00',
          text: ev.message,
          time: new Date(ev.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          reactions: (ev.reactions ?? []).map((rx: any) => ({
            emoji: rx.emoji,
            count: rx.count,
            active: rx.reacted,
          })),
        })),
      };
    }),
  );

  useAppStore.setState((s) => ({
    apiMode: 'live',
    user: {
      name: me.name,
      email: me.email,
      streakDays: me.streakDays ?? 0,
      goal: me.goal === 'cut' ? 'Cut' : me.goal === 'bulk' ? 'Bulk' : 'Maintain',
      weightKg: me.currentWeightKg ?? trend.latestKg ?? s.user.weightKg,
      lastSynced: telemetry.lastSyncedAt ? 'Synced' : 'Never',
    },
    walked: { value: telemetry.today.walked.value, goal: telemetry.today.walked.goal },
    ran: { value: telemetry.today.ran.value, goal: telemetry.today.ran.goal },
    caloriesBurned: { value: telemetry.today.calories.value, goal: telemetry.today.calories.goal },
    weekly: (telemetry.weekly ?? []).map((w: any) => ({
      day: w.day,
      distance: w.distanceKm,
      calories: w.calories,
      workout: `${w.steps} steps`,
    })),
    recentSessions: (sched.recentSessions ?? []).map((rs: any) => ({
      id: rs.id,
      date: new Date(rs.completedAt).toLocaleDateString(),
      title: rs.title,
      sets: 0,
      kcal: rs.caloriesBurn ?? 0,
      duration: `${Math.max(1, Math.round((rs.durationSec ?? 0) / 60))} min`,
    })),
    activePlanId: (sched.plan?.splitType as SplitId) ?? null,
    scheduleDays: scheduleDays.length ? scheduleDays : s.scheduleDays,
    calorieTarget: nut.targets?.calories ?? s.calorieTarget,
    proteinTarget: nut.targets?.proteinG ?? s.proteinTarget,
    carbsTarget: nut.targets?.carbsG ?? s.carbsTarget,
    fatTarget: nut.targets?.fatG ?? s.fatTarget,
    meals,
    weights: (trend.points ?? []).length
      ? trend.points.map((p: any) => ({ date: p.date.slice(5), kg: p.weightKg }))
      : s.weights,
    photos: (photos ?? []).map((p: any, i: number) => ({
      id: p.id,
      label: `Check-In #${i + 1}`,
      date: new Date(p.takenAt).toLocaleDateString(),
      pose: (p.poseTag === 'side' ? 'Side' : p.poseTag === 'back' ? 'Back' : 'Front') as PoseTag,
      weight: p.weightKg ? `${p.weightKg} kg` : '—',
      note: p.exifStripped ? 'EXIF stripped · encrypted' : p.status,
      dataUrl: p.url ?? undefined,
    })),
    rooms: rooms.length ? rooms : s.rooms,
  }));
}
