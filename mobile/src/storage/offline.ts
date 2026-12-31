import { MMKV } from 'react-native-mmkv';

export const mmkv = new MMKV({ id: 'myotrack-cache' });

const QUEUE_KEY = 'offline_mutation_queue_v1';

export type OfflineMutation =
  | {
      id: string;
      kind: 'challenge_submit';
      createdAt: string;
      payload: { challengeId: string; value: number; proofMediaKey?: string | null; clientTxnId: string };
    }
  | {
      id: string;
      kind: 'workout_complete';
      createdAt: string;
      payload: {
        title: string;
        durationSec: number;
        caloriesBurn: number;
        clientTxnId: string;
        sets: Array<{ exerciseId: string; setNumber: number; reps: number; weightKg: number }>;
      };
    };

export function cacheJson(key: string, value: unknown): void {
  mmkv.set(key, JSON.stringify(value));
}

export function readCachedJson<T>(key: string): T | null {
  const raw = mmkv.getString(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function getOfflineQueue(): OfflineMutation[] {
  return readCachedJson<OfflineMutation[]>(QUEUE_KEY) ?? [];
}

export function enqueueOfflineMutation(mutation: OfflineMutation): void {
  const q = getOfflineQueue();
  q.push(mutation);
  cacheJson(QUEUE_KEY, q);
}

export function setOfflineQueue(items: OfflineMutation[]): void {
  cacheJson(QUEUE_KEY, items);
}
