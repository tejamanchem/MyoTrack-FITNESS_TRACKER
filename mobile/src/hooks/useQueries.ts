import NetInfo from '@react-native-community/netinfo';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/endpoints';
import { cacheJson, enqueueOfflineMutation, getOfflineQueue, readCachedJson, setOfflineQueue } from '../storage/offline';
import { useAuthStore } from '../store/useAuthStore';
import { FoodState, MealType, SplitType, TelemetrySummary, WeightUnit } from '../types/api';

export function useTelemetrySummary() {
  return useQuery({
    queryKey: ['telemetry', 'week'],
    queryFn: async () => {
      const data = await api.getTelemetrySummary('week');
      cacheJson('telemetry_week', data);
      return data;
    },
    initialData: () => readCachedJson<TelemetrySummary>('telemetry_week') ?? undefined,
  });
}

export function useSyncHealth() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.syncTelemetry,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['telemetry'] }),
  });
}

export function useScheduleWeek() {
  return useQuery({
    queryKey: ['schedule', 'week'],
    queryFn: api.getScheduleWeek,
  });
}

export function useUpdateScheduleDay() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      dayOfWeek: number;
      focusLabel: string;
      isRest: boolean;
      exercises: Array<{ exerciseId: string; orderIndex: number; sets: number; reps: string; restSec: number }>;
    }) => api.updateScheduleDay(vars.dayOfWeek, vars),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedule'] }),
  });
}

export function useGenerateAutoPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (splitType: SplitType) => api.generateAutoPlan(splitType),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedule'] }),
  });
}

export function useMuscles() {
  return useQuery({
    queryKey: ['learn', 'muscles'],
    queryFn: api.getMuscles,
    staleTime: 1000 * 60 * 30,
  });
}

export function useExercises(muscleId?: string, q?: string) {
  return useQuery({
    queryKey: ['learn', 'exercises', muscleId, q],
    queryFn: () => api.getExercises(muscleId, q),
    staleTime: 1000 * 60 * 15,
  });
}

export function useFoodSearch(q: string, state?: FoodState) {
  return useQuery({
    queryKey: ['nutrition', 'foods', q, state],
    queryFn: () => api.searchFoods(q, state),
    enabled: q.trim().length >= 1,
  });
}

export function useNutritionSummary(date: string) {
  return useQuery({
    queryKey: ['nutrition', 'summary', date],
    queryFn: () => api.getNutritionSummary(date),
  });
}

export function useLogMeal(date: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { foodId: string; mealType: MealType; state: FoodState; grams: number }) =>
      api.logMeal({ ...payload, date }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['nutrition', 'summary', date] }),
  });
}

export function useWeightTrend() {
  return useQuery({
    queryKey: ['progress', 'weight'],
    queryFn: api.getWeightTrend,
  });
}

export function useLogWeight() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { date: string; weight: number; unit: WeightUnit }) => api.logWeight(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['progress', 'weight'] });
      qc.invalidateQueries({ queryKey: ['me'] });
    },
  });
}

export function useProgressPhotos() {
  return useQuery({
    queryKey: ['progress', 'photos'],
    queryFn: api.getProgressPhotos,
  });
}

export function useRooms() {
  return useQuery({
    queryKey: ['groups', 'rooms'],
    queryFn: api.getRooms,
  });
}

export function useRoomDetail(roomId: string) {
  return useQuery({
    queryKey: ['groups', 'room', roomId],
    queryFn: () => api.getRoomDetail(roomId),
    refetchInterval: 15000,
  });
}

export function useLeaderboard(roomId: string, window: 'week' | 'all') {
  return useQuery({
    queryKey: ['groups', 'leaderboard', roomId, window],
    queryFn: () => api.getLeaderboard(roomId, window),
    refetchInterval: 10000,
  });
}

export function useSubmitChallenge(roomId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { challengeId: string; value: number; proofMediaKey?: string | null }) => {
      const clientTxnId = `txn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const net = await NetInfo.fetch();
      if (!net.isConnected) {
        enqueueOfflineMutation({
          id: clientTxnId,
          kind: 'challenge_submit',
          createdAt: new Date().toISOString(),
          payload: { ...payload, clientTxnId },
        });
        useAuthStore.getState().setOfflinePendingCount(getOfflineQueue().length);
        return { queued: true };
      }
      return api.submitChallengeAttempt(payload.challengeId, {
        value: payload.value,
        proofMediaKey: payload.proofMediaKey,
        clientTxnId,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups', 'room', roomId] });
      qc.invalidateQueries({ queryKey: ['groups', 'leaderboard', roomId] });
    },
  });
}

export async function flushOfflineQueue(): Promise<number> {
  const q = getOfflineQueue();
  if (!q.length) return 0;
  const remaining = [];
  let flushed = 0;

  for (const item of q) {
    try {
      if (item.kind === 'challenge_submit') {
        await api.submitChallengeAttempt(item.payload.challengeId, {
          value: item.payload.value,
          proofMediaKey: item.payload.proofMediaKey,
          clientTxnId: item.payload.clientTxnId,
        });
      } else if (item.kind === 'workout_complete') {
        const session = await api.startWorkoutSession(item.payload.title, item.payload.clientTxnId);
        await api.completeWorkoutSession(session.id, {
          durationSec: item.payload.durationSec,
          caloriesBurn: item.payload.caloriesBurn,
          sets: item.payload.sets,
        });
      }
      flushed += 1;
    } catch {
      remaining.push(item);
    }
  }

  setOfflineQueue(remaining);
  useAuthStore.getState().setOfflinePendingCount(remaining.length);
  return flushed;
}
