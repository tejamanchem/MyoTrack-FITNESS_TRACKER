import { apiClient } from './client';
import { FoodState, Goal, MealSlot, PoseTag, SplitId, WeightUnit } from '../types';

export type ApiMealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const toApiMeal = (slot: MealSlot): ApiMealType =>
  slot === 'Snacks' ? 'snack' : (slot.toLowerCase() as ApiMealType);

export const fromApiMeal = (meal: ApiMealType): MealSlot =>
  meal === 'breakfast' ? 'Breakfast' : meal === 'lunch' ? 'Lunch' : meal === 'dinner' ? 'Dinner' : 'Snacks';

export const api = {
  // Auth & Users
  async login(email: string, password: string) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    return data;
  },
  async register(name: string, email: string, password: string) {
    const { data } = await apiClient.post('/auth/register', { name, email, password });
    return data;
  },
  async getMe() {
    const { data } = await apiClient.get('/users/me');
    return data.user;
  },
  async updateProfile(payload: {
    goal?: 'cut' | 'maintain' | 'bulk';
    calorieTarget?: number;
    proteinTargetG?: number;
    carbsTargetG?: number;
    fatTargetG?: number;
    currentWeightKg?: number;
    weightUnit?: WeightUnit;
  }) {
    const { data } = await apiClient.patch('/users/me', payload);
    return data.user;
  },

  // Telemetry
  async getTelemetrySummary(range: 'day' | 'week' = 'week') {
    const { data } = await apiClient.get(`/telemetry/summary?range=${range}`);
    return data;
  },
  async syncTelemetry(payload: {
    date: string;
    source: 'health_connect' | 'healthkit' | 'manual';
    steps: number;
    walkKm: number;
    runKm: number;
    activeCalories: number;
  }) {
    const { data } = await apiClient.post('/telemetry/sync', payload);
    return data;
  },

  // Schedule
  async getScheduleWeek() {
    const { data } = await apiClient.get('/schedule/week');
    return data;
  },
  async updateScheduleDay(
    dayOfWeek: number,
    payload: {
      focusLabel: string;
      isRest: boolean;
      exercises: Array<{ exerciseId: string; orderIndex: number; sets: number; reps: string; restSec: number }>;
    },
  ) {
    const { data } = await apiClient.put(`/schedule/day/${dayOfWeek}`, payload);
    return data;
  },
  async generateAutoPlan(splitType: SplitId) {
    const { data } = await apiClient.post('/schedule/auto-plan', { splitType });
    return data.plan;
  },
  async startWorkoutSession(title: string) {
    const { data } = await apiClient.post('/schedule/sessions', { title });
    return data.session;
  },
  async completeWorkoutSession(sessionId: string, durationSec: number, caloriesBurn: number) {
    const { data } = await apiClient.post(`/schedule/sessions/${sessionId}/complete`, {
      durationSec,
      caloriesBurn,
    });
    return data.session;
  },

  // Learn
  async getMuscles() {
    const { data } = await apiClient.get('/learn/muscles');
    return data.muscles;
  },
  async getExercises(muscleId?: string, q?: string) {
    const params = new URLSearchParams();
    if (muscleId) params.set('muscleId', muscleId);
    if (q) params.set('q', q);
    const { data } = await apiClient.get(`/learn/exercises?${params.toString()}`);
    return data.exercises;
  },

  // Nutrition
  async searchFoods(q: string, state?: FoodState) {
    const params = new URLSearchParams({ q });
    if (state) params.set('state', state);
    const { data } = await apiClient.get(`/nutrition/foods?${params.toString()}`);
    return data.foods;
  },
  async createCustomFood(payload: {
    name: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG?: number;
  }) {
    const { data } = await apiClient.post('/nutrition/foods', payload);
    return data.food;
  },
  async logMeal(payload: { foodId: string; date: string; mealType: ApiMealType; state: FoodState; grams: number }) {
    const { data } = await apiClient.post('/nutrition/logs', payload);
    return data.log;
  },
  async deleteMealLog(id: string) {
    const { data } = await apiClient.delete(`/nutrition/logs/${id}`);
    return data;
  },
  async getNutritionSummary(date: string) {
    const { data } = await apiClient.get(`/nutrition/summary?date=${date}`);
    return data;
  },

  // Progress
  async logWeight(date: string, weight: number, unit: WeightUnit) {
    const { data } = await apiClient.post('/progress/weight', { date, weight, unit });
    return data.entry;
  },
  async getWeightTrend() {
    const { data } = await apiClient.get('/progress/weight/trend');
    return data;
  },
  async requestPhotoUploadUrl(contentType: string, poseTag: PoseTag, weightKg?: number) {
    const { data } = await apiClient.post('/progress/photos/upload-url', {
      contentType,
      poseTag: poseTag.toLowerCase(),
      weightKg,
    });
    return data as { photoId: string; objectKey: string; uploadUrl: string };
  },
  async completePhotoUpload(photoId: string) {
    const { data } = await apiClient.post(`/progress/photos/${photoId}/complete`);
    return data;
  },
  async getProgressPhotos() {
    const { data } = await apiClient.get('/progress/photos');
    return data.photos;
  },

  // Groups
  async getRooms() {
    const { data } = await apiClient.get('/groups/rooms');
    return data.rooms;
  },
  async createRoom(name: string, starterChallenges: Array<'pushups' | 'pullups' | 'squats' | 'plank'>) {
    const { data } = await apiClient.post('/groups/rooms', { name, starterChallenges });
    return data.room;
  },
  async joinRoom(inviteCode: string) {
    const { data } = await apiClient.post('/groups/rooms/join', { inviteCode });
    return data.room;
  },
  async getRoomDetail(roomId: string) {
    const { data } = await apiClient.get(`/groups/rooms/${roomId}`);
    return data;
  },
  async getLeaderboard(roomId: string, window: 'week' | 'all') {
    const { data } = await apiClient.get(`/groups/rooms/${roomId}/leaderboard?window=${window}`);
    return data;
  },
  async submitChallenge(challengeId: string, value: number, proofMediaKey?: string | null) {
    const { data } = await apiClient.post(`/groups/challenges/${challengeId}/submit`, { value, proofMediaKey });
    return data;
  },
  async postFeedNote(roomId: string, message: string) {
    const { data } = await apiClient.post(`/groups/rooms/${roomId}/feed`, { message });
    return data.event;
  },
  async reactToFeedEvent(eventId: string, emoji: string) {
    const { data } = await apiClient.post(`/groups/events/${eventId}/react`, { emoji });
    return data;
  },
};

export function toApiGoal(goal: Goal): 'cut' | 'maintain' | 'bulk' {
  return goal.toLowerCase() as 'cut' | 'maintain' | 'bulk';
}
