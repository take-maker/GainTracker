
export interface UserProfile {
  age: number | '';
  gender: string;
  height: number | '';
  weight: number | '';
  experience: TrainingExperience;
  goal: TrainingGoal;
  frequency: number;
}

export enum TrainingExperience {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
}

export enum TrainingGoal {
  BULKING = 'Muscle Gain (Bulking)',
  CUTTING = 'Fat Loss (Cutting)',
  MAINTENANCE = 'Maintenance',
}

export interface Exercise {
  name: string;
  sets: string; // e.g., "3-4"
  reps: string; // e.g., "8-12"
  notes?: string;
}

export interface DailyWorkout {
  day: string; // e.g., "Monday"
  focus: string; // e.g., "Chest & Triceps"
  exercises: Exercise[];
}

export interface WorkoutPlan {
  week: DailyWorkout[];
  summary: string;
}

// Types for Workout Session Tracking
export interface SetEntry {
  id: string;
  weight: number;
  reps: number;
  completed: boolean;
}

export interface TrackedExercise extends Exercise {
  loggedSets: SetEntry[];
  rpe: number | '';
  exerciseNotes: string;
}

export interface WorkoutSession {
  id: string;
  date: string; // ISO string format
  day: string;
  focus: string;
  exercises: TrackedExercise[];
  color?: string; // For calendar color coding
  sorenessLevel?: number; // 1-5
  fatigueLevel?: number; // 1-5
  durationMinutes?: number;
}

// Types for Statistics
export interface BodyPartFrequency {
  [key: string]: number;
}

export interface WorkoutStats {
  totalWorkouts: number;
  totalVolume: number;
  favoriteExercise: string;
  bodyPartFrequency: BodyPartFrequency;
  estimatedCaloriesBurned: number;
}

export interface BodyPartRecoveryStatus {
  lastTrainedDate: string;
  daysSince: number;
  soreness: number;
  status: 'Ready' | 'Recovering' | 'Rest Needed';
  recommendedRestDays: number;
}
export interface RecoveryStatus {
  [key: string]: BodyPartRecoveryStatus;
}

// Types for Nutrition
export interface NutritionGoals {
    tdee: number;
    calorieGoal: number;
    proteinGoal: number;
    carbGoal: number;
    fatGoal: number;
}

export interface Meal {
    id: string;
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
}

// Add this new interface for aggregated daily intake
export interface DailyIntakeSummary {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
}