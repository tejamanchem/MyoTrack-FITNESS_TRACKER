import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api, toApiGoal, toApiMeal } from '../api/endpoints';
import {
  AUTO_PLANS,
  INITIAL_MEALS,
  INITIAL_PHOTOS,
  INITIAL_ROOMS,
  INITIAL_WEEKLY,
  INITIAL_WEIGHTS,
} from '../data/seed';
import {
  ChallengeRoom,
  FoodRecord,
  Goal,
  MealLogItem,
  MealSlot,
  NavTab,
  ProgressPhoto,
  ScheduleDay,
  ScheduledExercise,
  SplitId,
  WeightPoint,
  WeightUnit,
} from '../types';

export interface SessionHistoryItem {
  id: string;
  date: string;
  title: string;
  sets: number;
  kcal: number;
  duration: string;
}

interface AppState {
  activeTab: NavTab;
  dietSubTab: 'nutrition' | 'progress';
  apiMode: 'demo' | 'live';
  user: { name: string; email: string; streakDays: number; goal: Goal; weightKg: number; lastSynced: string };
  walked: { value: number; goal: number };
  ran: { value: number; goal: number };
  caloriesBurned: { value: number; goal: number };
  weekly: typeof INITIAL_WEEKLY;
  recentSessions: SessionHistoryItem[];
  activePlanId: SplitId | null;
  scheduleDays: ScheduleDay[];
  selectedDayIdx: number;
  calorieTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fatTarget: number;
  meals: Record<MealSlot, MealLogItem[]>;
  customFoods: FoodRecord[];
  weightUnit: WeightUnit;
  weights: WeightPoint[];
  photos: ProgressPhoto[];
  rooms: ChallengeRoom[];
  toast: string | null;

  setTab: (tab: NavTab, dietSub?: 'nutrition' | 'progress') => void;
  setApiMode: (mode: 'demo' | 'live') => void;
  setUserAuth: (name: string, email: string) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
  bumpKpi: (kind: 'walked' | 'ran' | 'calories') => void;
  syncHealth: () => void;
  completeWorkout: (title: string, setsDone: number, kcal: number, mins: number) => void;
  setSelectedDayIdx: (idx: number) => void;
  applyAutoPlan: (splitId: SplitId) => void;
  addExerciseToDay: (dayIdx: number, ex: ScheduledExercise) => void;
  moveExercise: (dayIdx: number, idx: number, dir: -1 | 1) => void;
  removeExercise: (dayIdx: number, idx: number) => void;
  updateDayFocus: (dayIdx: number, focus: string, isRest: boolean) => void;
  addMealItem: (slot: MealSlot, item: MealLogItem) => void;
  removeMealItem: (slot: MealSlot, id: string) => void;
  addCustomFood: (food: FoodRecord) => void;
  setGoal: (goal: Goal) => void;
  applyMacroTargets: (kcal: number, p: number, c: number, f: number) => void;
  setWeightUnit: (u: WeightUnit) => void;
  logTodayWeight: (val: number) => void;
  addProgressPhoto: (photo: ProgressPhoto) => void;
  createRoom: (room: ChallengeRoom) => void;
  joinRoom: (code: string) => ChallengeRoom;
  submitChallengeAttempt: (roomId: string, challengeId: string, value: number, proof: boolean) => void;
  toggleReaction: (roomId: string, feedId: string, emoji: string) => void;
  postFeedMessage: (roomId: string, text: string) => void;
  resetDemo: () => void;
}

const initialSnapshot = () => ({
  activeTab: 'home' as NavTab,
  dietSubTab: 'nutrition' as const,
  apiMode: 'demo' as const,
  user: { name: 'Teja', email: 'demo@myotrack.app', streakDays: 12, goal: 'Cut' as Goal, weightKg: 74.2, lastSynced: '2m ago' },
  walked: { value: 5.2, goal: 8.0 },
  ran: { value: 3.1, goal: 5.0 },
  caloriesBurned: { value: 640, goal: 850 },
  weekly: INITIAL_WEEKLY.map((x) => ({ ...x })),
  recentSessions: [
    { id: 'rs-1', date: '30 Dec', title: 'Legs & Shoulders', sets: 14, kcal: 390, duration: '54 min' },
    { id: 'rs-2', date: '29 Dec', title: 'Back & Biceps', sets: 13, kcal: 345, duration: '48 min' },
  ],
  activePlanId: 'ppl' as SplitId | null,
  scheduleDays: AUTO_PLANS[1].build(),
  selectedDayIdx: 0,
  calorieTarget: 2200,
  proteinTarget: 165,
  carbsTarget: 230,
  fatTarget: 68,
  meals: {
    Breakfast: [...INITIAL_MEALS.Breakfast],
    Lunch: [...INITIAL_MEALS.Lunch],
    Dinner: [...INITIAL_MEALS.Dinner],
    Snacks: [...INITIAL_MEALS.Snacks],
  },
  customFoods: [] as FoodRecord[],
  weightUnit: 'kg' as WeightUnit,
  weights: INITIAL_WEIGHTS.map((w) => ({ ...w })),
  photos: INITIAL_PHOTOS.map((p) => ({ ...p })),
  rooms: JSON.parse(JSON.stringify(INITIAL_ROOMS)) as ChallengeRoom[],
  toast: null as string | null,
});

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialSnapshot(),

      setTab: (activeTab, dietSub) =>
        set((s) => ({ activeTab, dietSubTab: dietSub ?? s.dietSubTab })),
      setApiMode: (apiMode) => set({ apiMode }),
      setUserAuth: (name, email) => set((s) => ({ user: { ...s.user, name, email } })),
      showToast: (msg) => set({ toast: msg }),
      clearToast: () => set({ toast: null }),

      bumpKpi: (kind) =>
        set((s) => {
          const walked = kind === 'walked' ? { ...s.walked, value: Number((s.walked.value + 0.5).toFixed(1)) } : s.walked;
          const ran = kind === 'ran' ? { ...s.ran, value: Number((s.ran.value + 0.5).toFixed(1)) } : s.ran;
          const caloriesBurned = kind === 'calories' ? { ...s.caloriesBurned, value: s.caloriesBurned.value + 50 } : s.caloriesBurned;
          const weekly = s.weekly.map((d) =>
            d.day === 'Thu'
              ? { ...d, distance: Number((walked.value + ran.value).toFixed(1)), calories: caloriesBurned.value }
              : d,
          );
          if (s.apiMode === 'live') {
            void api.syncTelemetry({
              date: new Date().toISOString().slice(0, 10),
              source: 'manual',
              steps: Math.round((walked.value + ran.value) * 1250),
              walkKm: walked.value,
              runKm: ran.value,
              activeCalories: caloriesBurned.value,
            }).catch(() => undefined);
          }
          return { walked, ran, caloriesBurned, weekly, toast: `Updated ${kind === 'calories' ? 'Calories Burned' : kind}` };
        }),

      syncHealth: () =>
        set((s) => {
          const walked = { ...s.walked, value: Number((s.walked.value + 0.2).toFixed(1)) };
          const weekly = s.weekly.map((d) =>
            d.day === 'Thu' ? { ...d, distance: Number((walked.value + s.ran.value).toFixed(1)) } : d,
          );
          if (s.apiMode === 'live') {
            void api.syncTelemetry({
              date: new Date().toISOString().slice(0, 10),
              source: 'manual',
              steps: Math.round((walked.value + s.ran.value) * 1250),
              walkKm: walked.value,
              runKm: s.ran.value,
              activeCalories: s.caloriesBurned.value,
            }).catch(() => undefined);
          }
          return { walked, weekly, user: { ...s.user, lastSynced: 'Just now' }, toast: 'Health data synced (+0.2 km)' };
        }),

      completeWorkout: (title, setsDone, kcal, mins) =>
        set((s) => {
          const caloriesBurned = { ...s.caloriesBurned, value: s.caloriesBurned.value + kcal };
          const weekly = s.weekly.map((d) => (d.day === 'Thu' ? { ...d, calories: caloriesBurned.value } : d));
          if (s.apiMode === 'live') {
            void api.startWorkoutSession(title)
              .then((sess) => api.completeWorkoutSession(sess.id, mins * 60, kcal))
              .catch(() => undefined);
          }
          return {
            caloriesBurned,
            weekly,
            user: { ...s.user, streakDays: s.user.streakDays + 1 },
            recentSessions: [
              { id: `rs-${Date.now()}`, date: 'Today', title, sets: setsDone, kcal, duration: `${mins} min` },
              ...s.recentSessions,
            ],
            toast: `Workout saved · +${kcal} kcal · Streak extended!`,
          };
        }),

      setSelectedDayIdx: (selectedDayIdx) => set({ selectedDayIdx }),

      applyAutoPlan: (splitId) => {
        const plan = AUTO_PLANS.find((p) => p.id === splitId);
        if (!plan) return;
        if (get().apiMode === 'live') {
          void api.generateAutoPlan(splitId).catch(() => undefined);
        }
        set({
          activePlanId: splitId,
          scheduleDays: plan.build(),
          selectedDayIdx: 0,
          toast: `Auto-populated Mon–Sun with ${plan.name}`,
        });
      },

      addExerciseToDay: (dayIdx, ex) =>
        set((s) => ({
          scheduleDays: s.scheduleDays.map((d, i) =>
            i === dayIdx ? { ...d, isRest: false, exercises: [...d.exercises, ex] } : d,
          ),
          toast: `Added ${ex.name}`,
        })),

      moveExercise: (dayIdx, idx, dir) =>
        set((s) => ({
          scheduleDays: s.scheduleDays.map((d, i) => {
            if (i !== dayIdx) return d;
            const target = idx + dir;
            if (target < 0 || target >= d.exercises.length) return d;
            const next = [...d.exercises];
            [next[idx], next[target]] = [next[target], next[idx]];
            return { ...d, exercises: next };
          }),
        })),

      removeExercise: (dayIdx, idx) =>
        set((s) => ({
          scheduleDays: s.scheduleDays.map((d, i) =>
            i === dayIdx ? { ...d, exercises: d.exercises.filter((_, j) => j !== idx) } : d,
          ),
          toast: 'Exercise removed',
        })),

      updateDayFocus: (dayIdx, focus, isRest) =>
        set((s) => ({
          scheduleDays: s.scheduleDays.map((d, i) => (i === dayIdx ? { ...d, focus, isRest } : d)),
          toast: 'Day updated',
        })),

      addMealItem: (slot, item) => {
        if (get().apiMode === 'live') {
          void api.searchFoods(item.name, item.state === 'Raw' ? 'raw' : 'cooked')
            .then((found) => {
              const target = found?.[0];
              if (target) {
                return api.logMeal({
                  foodId: target.id,
                  date: new Date().toISOString().slice(0, 10),
                  mealType: toApiMeal(slot),
                  state: item.state === 'Raw' ? 'raw' : 'cooked',
                  grams: item.grams,
                });
              }
            })
            .catch(() => undefined);
        }
        set((s) => ({
          meals: { ...s.meals, [slot]: [...s.meals[slot], item] },
          toast: `Logged ${item.grams}g ${item.name} (${item.kcal} kcal) to ${slot}`,
        }));
      },

      removeMealItem: (slot, id) => {
        if (get().apiMode === 'live') {
          void api.deleteMealLog(id).catch(() => undefined);
        }
        set((s) => ({
          meals: { ...s.meals, [slot]: s.meals[slot].filter((m) => m.id !== id) },
          toast: 'Meal item removed',
        }));
      },

      addCustomFood: (food) => {
        if (get().apiMode === 'live') {
          void api.createCustomFood({
            name: food.name,
            calories: food.cooked.kcal,
            proteinG: food.cooked.p,
            carbsG: food.cooked.c,
            fatG: food.cooked.f,
            fiberG: food.cooked.fib,
          }).catch(() => undefined);
        }
        set((s) => ({ customFoods: [food, ...s.customFoods], toast: `Saved custom food "${food.name}"` }));
      },

      setGoal: (goal) => {
        if (get().apiMode === 'live') {
          void api.updateProfile({ goal: toApiGoal(goal) }).catch(() => undefined);
        }
        set((s) => ({ user: { ...s.user, goal } }));
      },

      applyMacroTargets: (calorieTarget, proteinTarget, carbsTarget, fatTarget) => {
        if (get().apiMode === 'live') {
          void api.updateProfile({
            calorieTarget,
            proteinTargetG: proteinTarget,
            carbsTargetG: carbsTarget,
            fatTargetG: fatTarget,
          }).catch(() => undefined);
        }
        set({ calorieTarget, proteinTarget, carbsTarget, fatTarget, toast: `Targets updated to ${calorieTarget} kcal` });
      },

      setWeightUnit: (weightUnit) => {
        if (get().apiMode === 'live') {
          void api.updateProfile({ weightUnit }).catch(() => undefined);
        }
        set({ weightUnit });
      },

      logTodayWeight: (val) =>
        set((s) => {
          const kg = Number((s.weightUnit === 'lb' ? val / 2.20462 : val).toFixed(1));
          const weights = s.weights.map((w, i) => (i === s.weights.length - 1 ? { ...w, kg } : w));
          if (s.apiMode === 'live') {
            void api.logWeight(new Date().toISOString().slice(0, 10), val, s.weightUnit).catch(() => undefined);
          }
          return { weights, user: { ...s.user, weightKg: kg }, toast: `Logged ${val.toFixed(1)} ${s.weightUnit}` };
        }),

      addProgressPhoto: (photo) =>
        set((s) => ({ photos: [...s.photos, photo], toast: `Saved encrypted ${photo.pose} check-in` })),

      createRoom: (room) => {
        if (get().apiMode === 'live') {
          void api.createRoom(room.name, ['pushups', 'pullups', 'squats', 'plank']).catch(() => undefined);
        }
        set((s) => ({ rooms: [room, ...s.rooms], toast: `Created "${room.name}"` }));
      },

      joinRoom: (code) => {
        const clean = code.trim().toUpperCase();
        if (get().apiMode === 'live') {
          void api.joinRoom(clean).catch(() => undefined);
        }
        const existing = get().rooms.find((r) => r.code === clean);
        if (existing) return existing;
        const room: ChallengeRoom = {
          id: `rj-${Date.now()}`,
          name: clean === 'IRON-402' ? 'HSR Iron Runners' : `Room ${clean}`,
          code: clean,
          daysLeft: 14,
          members: [
            { id: 'jr1', name: 'Siddharth', init: 'SD', color: '#F59E0B', weekPts: 710, allPts: 2150, streak: 9 },
            { id: 'me', name: 'You (Teja)', init: 'TJ', color: '#38BDF8', weekPts: 640, allPts: 1900, streak: get().user.streakDays },
            { id: 'jr2', name: 'Priya', init: 'PR', color: '#C6FF00', weekPts: 590, allPts: 1710, streak: 6 },
          ],
          challenges: [
            { id: `jc1-${Date.now()}`, title: 'Max Push-ups', type: 'reps', myBest: 42, leaderScore: 40, leaderName: 'Siddharth', timeLeft: '5d 8h', pointsPerUnit: 5 },
            { id: `jc2-${Date.now()}`, title: 'Plank Hold', type: 'time', myBest: 135, leaderScore: 150, leaderName: 'Priya', timeLeft: '6d 2h', pointsPerUnit: 2 },
          ],
          feed: [
            { id: `jf-${Date.now()}`, user: 'You (Teja)', init: 'TJ', color: '#38BDF8', text: `joined using code ${clean}`, time: 'Just now', reactions: [{ emoji: '💪', count: 2, active: false }] },
          ],
        };
        set((s) => ({ rooms: [room, ...s.rooms], toast: `Joined ${room.name}` }));
        return room;
      },

      submitChallengeAttempt: (roomId, challengeId, value, proof) => {
        if (get().apiMode === 'live') {
          void api.submitChallenge(challengeId, value, proof ? 'proof://attached' : null).catch(() => undefined);
        }
        set((s) => ({
          rooms: s.rooms.map((r) => {
            if (r.id !== roomId) return r;
            let gained = 0;
            let title = '';
            let isTime = false;
            const challenges = r.challenges.map((c) => {
              if (c.id !== challengeId) return c;
              title = c.title;
              isTime = c.type === 'time';
              gained = Math.max(25, Math.round(value * c.pointsPerUnit * 0.4));
              return {
                ...c,
                myBest: Math.max(c.myBest, value),
                leaderScore: value > c.leaderScore ? value : c.leaderScore,
                leaderName: value > c.leaderScore ? 'You' : c.leaderName,
              };
            });
            const members = r.members.map((m) =>
              m.id === 'me' ? { ...m, weekPts: m.weekPts + gained, allPts: m.allPts + gained } : m,
            );
            const label = isTime ? `${Math.floor(value / 60)}m ${String(value % 60).padStart(2, '0')}s` : `${value} reps`;
            const feed = [
              {
                id: `fa-${Date.now()}`,
                user: 'You (Teja)',
                init: 'TJ',
                color: '#38BDF8',
                text: `logged ${label} in ${title}${proof ? ' · proof attached' : ''}`,
                time: 'Just now',
                reactions: [{ emoji: '🔥', count: 1, active: true }],
              },
              ...r.feed,
            ];
            return { ...r, challenges, members, feed };
          }),
          toast: 'Attempt logged · Leaderboard updated!',
        }));
      },

      toggleReaction: (roomId, feedId, emoji) => {
        if (get().apiMode === 'live') {
          void api.reactToFeedEvent(feedId, emoji).catch(() => undefined);
        }
        set((s) => ({
          rooms: s.rooms.map((r) =>
            r.id !== roomId
              ? r
              : {
                  ...r,
                  feed: r.feed.map((f) => {
                    if (f.id !== feedId) return f;
                    const exists = f.reactions.find((x) => x.emoji === emoji);
                    if (!exists) return { ...f, reactions: [...f.reactions, { emoji, count: 1, active: true }] };
                    return {
                      ...f,
                      reactions: f.reactions.map((x) =>
                        x.emoji === emoji ? { ...x, active: !x.active, count: x.count + (x.active ? -1 : 1) } : x,
                      ),
                    };
                  }),
                },
          ),
        }));
      },

      postFeedMessage: (roomId, text) => {
        if (get().apiMode === 'live') {
          void api.postFeedNote(roomId, text).catch(() => undefined);
        }
        set((s) => ({
          rooms: s.rooms.map((r) =>
            r.id !== roomId
              ? r
              : {
                  ...r,
                  feed: [
                    {
                      id: `fp-${Date.now()}`,
                      user: s.user.name,
                      init: s.user.name.slice(0, 2).toUpperCase(),
                      color: '#38BDF8',
                      text,
                      time: 'Just now',
                      reactions: [{ emoji: '🔥', count: 1, active: true }],
                    },
                    ...r.feed,
                  ],
                },
          ),
        }));
      },

      resetDemo: () => set({ ...initialSnapshot(), toast: 'Sample data restored' }),
    }),
    { name: 'myotrack_web_v1' },
  ),
);
