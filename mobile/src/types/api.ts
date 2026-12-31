export type Goal = 'cut' | 'maintain' | 'bulk';
export type WeightUnit = 'kg' | 'lb';
export type DistanceUnit = 'km' | 'mi';
export type FoodState = 'raw' | 'cooked';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type PoseTag = 'front' | 'side' | 'back';
export type SplitType = 'beginner_full_body' | 'ppl' | 'upper_lower' | 'advanced_split';
export type ChallengeExerciseKey = 'pushups' | 'pullups' | 'squats' | 'plank';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  avatarColor: string;
  heightCm: number | null;
  currentWeightKg: number | null;
  goal: Goal;
  weightUnit: WeightUnit;
  distanceUnit: DistanceUnit;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
  streakDays: number;
  calorieTarget: number;
  proteinTargetG: number;
  carbsTargetG: number;
  fatTargetG: number;
  onboardedAt: string | null;
}

export interface TelemetrySummary {
  date: string;
  streakDays: number;
  lastSyncedAt: string | null;
  today: {
    walked: { value: number; goal: number; unit: string };
    ran: { value: number; goal: number; unit: string };
    calories: { value: number; goal: number; unit: string };
    steps: number;
  };
  weekly: Array<{
    day: string;
    date: string;
    distanceKm: number;
    walkKm: number;
    runKm: number;
    calories: number;
    steps: number;
  }>;
}

export interface MuscleGroup {
  id: string;
  slug: string;
  name: string;
  defaultSide: 'front' | 'back';
  subMuscles: Array<{ id: string; slug: string; name: string; roleSummary: string }>;
}

export interface ExerciseItem {
  id: string;
  slug: string;
  name: string;
  primaryMuscleId: string;
  subMuscleId: string | null;
  secondaryMuscleIds: string[];
  equipment: string;
  difficulty: string;
  recommendedSets: string;
  defaultRestSec: number;
  animKey: string;
  demoMediaUrl: string | null;
  fiberExplanation: string;
  formCues: string[];
  primaryMuscle?: { id: string; slug: string; name: string };
  subMuscle?: { id: string; slug: string; name: string } | null;
}

export interface PlanDay {
  id: string;
  dayOfWeek: number;
  focusLabel: string;
  isRest: boolean;
  exercises: Array<{
    id: string;
    exerciseId: string;
    orderIndex: number;
    sets: number;
    reps: string;
    restSec: number;
    exercise: ExerciseItem;
  }>;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  mode: 'manual' | 'template';
  splitType: string;
  days: PlanDay[];
}

export interface FoodItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  basisGrams: number;
  state: FoodState;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
}

export interface NutritionSummary {
  date: string;
  totals: { calories: number; proteinG: number; carbsG: number; fatG: number; fiberG: number };
  targets: { calories: number; proteinG: number; carbsG: number; fatG: number };
  meals: Record<
    MealType,
    Array<{
      id: string;
      foodId: string;
      state: FoodState;
      grams: number;
      calories: number;
      proteinG: number;
      carbsG: number;
      fatG: number;
      fiberG: number;
      food: { name: string; category: string };
    }>
  >;
  estimate: {
    goal: Goal;
    weightKg: number;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    disclaimer: string;
  };
}

export interface WeightTrend {
  points: Array<{ date: string; weightKg: number; rollingAvgKg: number }>;
  latestKg: number | null;
  weeklyDeltaKg: number;
}

export interface ProgressPhotoItem {
  id: string;
  poseTag: PoseTag;
  lightingNote: string | null;
  weightKg: number | null;
  status: 'pending' | 'processing' | 'ready' | 'failed';
  exifStripped: boolean;
  takenAt: string;
  url: string | null;
  thumbUrl: string | null;
}

export interface ChallengeRoomSummary {
  id: string;
  name: string;
  inviteCode: string;
  challengeCount: number;
  memberCount: number;
  myRank: number;
  members: Array<{ id: string; name: string; avatarColor: string }>;
}

export interface ChallengeDetail {
  id: string;
  exerciseKey: ChallengeExerciseKey;
  title: string;
  metric: 'reps' | 'duration_sec';
  pointsPerUnit: number;
  endsAt: string;
  myBest: number;
  leaderScore: number;
  leaderName: string;
}

export interface LeaderboardRow {
  rank: number;
  userId: string;
  name: string;
  avatarColor: string;
  streakDays: number;
  points: number;
}

export interface FeedEventItem {
  id: string;
  user: { id: string; name: string; avatarColor: string };
  eventType: string;
  message: string;
  createdAt: string;
  reactions: Array<{ emoji: string; count: number; reacted: boolean }>;
}
