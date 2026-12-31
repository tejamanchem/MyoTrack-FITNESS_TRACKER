import { apiClient } from './client';
import {
  ChallengeDetail,
  ChallengeExerciseKey,
  ChallengeRoomSummary,
  DistanceUnit,
  ExerciseItem,
  FeedEventItem,
  FoodItem,
  FoodState,
  Goal,
  LeaderboardRow,
  MealType,
  MuscleGroup,
  NutritionSummary,
  PoseTag,
  ProgressPhotoItem,
  SplitType,
  TelemetrySummary,
  UserProfile,
  WeightTrend,
  WeightUnit,
  WorkoutPlan,
} from '../types/api';

export const api = {
  // Auth & Users
  async login(email: string, password: string) {
    const { data } = await apiClient.post<{ user: UserProfile; accessToken: string; refreshToken: string }>(
      '/auth/login',
      { email, password },
    );
    return data;
  },
  async register(name: string, email: string, password: string) {
    const { data } = await apiClient.post<{ user: UserProfile; accessToken: string; refreshToken: string }>(
      '/auth/register',
      { name, email, password },
    );
    return data;
  },
  async getMe() {
    const { data } = await apiClient.get<{ user: UserProfile }>('/users/me');
    return data.user;
  },
  async updateProfile(payload: {
    heightCm?: number;
    currentWeightKg?: number;
    goal?: Goal;
    weightUnit?: WeightUnit;
    distanceUnit?: DistanceUnit;
    completeOnboarding?: boolean;
    calorieTarget?: number;
    proteinTargetG?: number;
    carbsTargetG?: number;
    fatTargetG?: number;
  }) {
    const { data } = await apiClient.patch<{ user: UserProfile }>('/users/me', payload);
    return data.user;
  },

  // Telemetry
  async getTelemetrySummary(range: 'day' | 'week' = 'week') {
    const { data } = await apiClient.get<TelemetrySummary>(`/telemetry/summary?range=${range}`);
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
    const { data } = await apiClient.get<{ plan: WorkoutPlan; recentSessions: Array<{ id: string; title: string; completedAt: string; caloriesBurn: number; durationSec: number }> }>('/schedule/week');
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
  async generateAutoPlan(splitType: SplitType) {
    const { data } = await apiClient.post<{ plan: WorkoutPlan }>('/schedule/auto-plan', { splitType });
    return data.plan;
  },
  async startWorkoutSession(title: string, clientTxnId?: string) {
    const { data } = await apiClient.post<{ session: { id: string } }>('/schedule/sessions', { title, clientTxnId });
    return data.session;
  },
  async completeWorkoutSession(
    sessionId: string,
    payload: { durationSec: number; caloriesBurn: number; sets?: Array<{ exerciseId: string; setNumber: number; reps: number; weightKg: number }> },
  ) {
    const { data } = await apiClient.post(`/schedule/sessions/${sessionId}/complete`, payload);
    return data;
  },

  // Learn
  async getMuscles() {
    const { data } = await apiClient.get<{ muscles: MuscleGroup[] }>('/learn/muscles');
    return data.muscles;
  },
  async getExercises(muscleId?: string, q?: string) {
    const params = new URLSearchParams();
    if (muscleId) params.set('muscleId', muscleId);
    if (q) params.set('q', q);
    const { data } = await apiClient.get<{ exercises: ExerciseItem[] }>(`/learn/exercises?${params.toString()}`);
    return data.exercises;
  },

  // Nutrition
  async searchFoods(q: string, state?: FoodState, grams?: number) {
    const params = new URLSearchParams({ q });
    if (state) params.set('state', state);
    if (grams) params.set('grams', String(grams));
    const { data } = await apiClient.get<{ foods: FoodItem[] }>(`/nutrition/foods?${params.toString()}`);
    return data.foods;
  },
  async logMeal(payload: { foodId: string; date: string; mealType: MealType; state: FoodState; grams: number }) {
    const { data } = await apiClient.post('/nutrition/logs', payload);
    return data;
  },
  async deleteMealLog(logId: string) {
    const { data } = await apiClient.delete(`/nutrition/logs/${logId}`);
    return data;
  },
  async getNutritionSummary(date: string) {
    const { data } = await apiClient.get<NutritionSummary>(`/nutrition/summary?date=${date}`);
    return data;
  },

  // Progress
  async logWeight(payload: { date: string; weight: number; unit: WeightUnit }) {
    const { data } = await apiClient.post('/progress/weight', payload);
    return data;
  },
  async getWeightTrend() {
    const { data } = await apiClient.get<WeightTrend>('/progress/weight/trend');
    return data;
  },
  async requestPhotoUploadUrl(payload: { contentType: string; poseTag: PoseTag; lightingNote?: string; weightKg?: number }) {
    const { data } = await apiClient.post<{ photoId: string; objectKey: string; uploadUrl: string }>('/progress/photos/upload-url', payload);
    return data;
  },
  async completePhotoUpload(photoId: string) {
    const { data } = await apiClient.post(`/progress/photos/${photoId}/complete`);
    return data;
  },
  async getProgressPhotos() {
    const { data } = await apiClient.get<{ photos: ProgressPhotoItem[]; encrypted: boolean }>('/progress/photos');
    return data;
  },

  // Groups
  async getRooms() {
    const { data } = await apiClient.get<{ rooms: ChallengeRoomSummary[] }>('/groups/rooms');
    return data.rooms;
  },
  async createRoom(name: string, starterChallenges: ChallengeExerciseKey[]) {
    const { data } = await apiClient.post('/groups/rooms', { name, starterChallenges });
    return data.room;
  },
  async joinRoom(inviteCode: string) {
    const { data } = await apiClient.post('/groups/rooms/join', { inviteCode });
    return data.room;
  },
  async getRoomDetail(roomId: string) {
    const { data } = await apiClient.get<{
      room: { id: string; name: string; inviteCode: string; members: Array<{ id: string; name: string; avatarColor: string }> };
      challenges: ChallengeDetail[];
      feed: FeedEventItem[];
    }>(`/groups/rooms/${roomId}`);
    return data;
  },
  async submitChallengeAttempt(challengeId: string, payload: { value: number; proofMediaKey?: string | null; clientTxnId?: string }) {
    const { data } = await apiClient.post(`/groups/challenges/${challengeId}/submit`, payload);
    return data;
  },
  async getLeaderboard(roomId: string, window: 'week' | 'all') {
    const { data } = await apiClient.get<{ rows: LeaderboardRow[]; source: string }>(
      `/groups/rooms/${roomId}/leaderboard?window=${window}`,
    );
    return data;
  },
  async postFeedNote(roomId: string, message: string) {
    const { data } = await apiClient.post(`/groups/rooms/${roomId}/feed`, { message });
    return data;
  },
  async reactToFeedEvent(eventId: string, emoji: string) {
    const { data } = await apiClient.post(`/groups/events/${eventId}/react`, { emoji });
    return data;
  },
};
