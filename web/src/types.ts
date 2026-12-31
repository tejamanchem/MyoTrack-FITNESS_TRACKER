export type NavTab = 'home' | 'schedule' | 'learn' | 'diet' | 'groups';
export type Goal = 'Cut' | 'Maintain' | 'Bulk';
export type WeightUnit = 'kg' | 'lb';
export type FoodState = 'raw' | 'cooked';
export type MealSlot = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
export type SplitId = 'beginner_full_body' | 'ppl' | 'upper_lower' | 'advanced_split';
export type PoseTag = 'Front' | 'Side' | 'Back';
export type AnimKey = 'press' | 'pull' | 'curl' | 'squat' | 'raise' | 'core';

export interface ExerciseGuide {
  id: string;
  name: string;
  muscle: string;
  subMuscle: string;
  secondary: string[];
  equipment: string;
  difficulty: string;
  sets: string;
  rest: string;
  anim: AnimKey;
  fibers: string;
  cues: string[];
}

export interface MuscleInfo {
  id: string;
  name: string;
  defaultSide: 'front' | 'back';
  subMuscles: Array<{ id: string; name: string; role: string }>;
}

export interface ScheduledExercise {
  id: string;
  name: string;
  muscle: string;
  sets: string;
  reps: string;
  rest: string;
  anim: AnimKey;
}

export interface ScheduleDay {
  day: string;
  dateNum: string;
  focus: string;
  isRest: boolean;
  exercises: ScheduledExercise[];
}

export interface FoodMacro {
  kcal: number;
  p: number;
  c: number;
  f: number;
  fib: number;
}

export interface FoodRecord {
  id: string;
  name: string;
  cat: string;
  raw: FoodMacro;
  cooked: FoodMacro;
}

export interface MealLogItem {
  id: string;
  name: string;
  state: 'Raw' | 'Cooked';
  grams: number;
  kcal: number;
  p: number;
  c: number;
  f: number;
  fib: number;
}

export interface WeightPoint {
  date: string;
  kg: number;
}

export interface ProgressPhoto {
  id: string;
  label: string;
  date: string;
  pose: PoseTag;
  weight: string;
  note: string;
  dataUrl?: string;
}

export interface ChallengeItem {
  id: string;
  title: string;
  type: 'reps' | 'time';
  myBest: number;
  leaderScore: number;
  leaderName: string;
  timeLeft: string;
  pointsPerUnit: number;
}

export interface RoomMember {
  id: string;
  name: string;
  init: string;
  color: string;
  weekPts: number;
  allPts: number;
  streak: number;
}

export interface FeedEntry {
  id: string;
  user: string;
  init: string;
  color: string;
  text: string;
  time: string;
  reactions: Array<{ emoji: string; count: number; active: boolean }>;
}

export interface ChallengeRoom {
  id: string;
  name: string;
  code: string;
  daysLeft: number;
  members: RoomMember[];
  challenges: ChallengeItem[];
  feed: FeedEntry[];
}
