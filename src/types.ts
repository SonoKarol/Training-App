// ────────────────────────────────────────────────────────────────────────────
// Domain types — shared across db, game engine, stores and UI.
// ────────────────────────────────────────────────────────────────────────────

export type MuscleGroup =
  | 'Petto'
  | 'Schiena'
  | 'Gambe'
  | 'Glutei'
  | 'Spalle'
  | 'Bicipiti'
  | 'Tricipiti'
  | 'Core'
  | 'Polpacci'
  | 'Cardio'
  | 'Full Body'

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Petto',
  'Schiena',
  'Gambe',
  'Glutei',
  'Spalle',
  'Bicipiti',
  'Tricipiti',
  'Core',
  'Polpacci',
  'Cardio',
  'Full Body',
]

/** `reps` → weight × repetitions. `time` → duration in seconds (plank, cardio…). */
export type ExerciseType = 'reps' | 'time'

export interface Exercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
  type: ExerciseType
  notes?: string
  isCustom?: boolean
}

export interface RoutineExercise {
  exerciseId: string
  sets: number
  targetReps: number
  targetWeight: number // kg, 0 = corpo libero
  targetTime?: number // secondi, per esercizi a tempo
  restSec: number
  order: number
}

export interface Routine {
  id: string
  name: string
  description?: string
  color?: string
  exercises: RoutineExercise[]
  createdAt: number
  updatedAt: number
}

/** A single set actually performed during a session. */
export interface SessionSet {
  reps: number
  weight: number // kg
  time?: number // secondi (esercizi a tempo)
  completed: boolean
  xp: number
}

export interface SessionEntry {
  exerciseId: string
  exerciseName: string // snapshot — sopravvive a rinomine/cancellazioni
  muscleGroup: MuscleGroup
  type: ExerciseType
  sets: SessionSet[]
}

export interface Session {
  id: string
  routineId: string | null
  routineName: string
  startedAt: number
  endedAt: number
  durationSec: number
  entries: SessionEntry[]
  totalVolume: number // Σ (peso × reps)
  totalSets: number
  totalReps: number
  xpEarned: number
}

export interface CharacterStats {
  strength: number
  endurance: number
  consistency: number
}

/** Singleton row (`id === 'profile'`). */
export interface Profile {
  id: 'profile'
  level: number
  totalXp: number
  currentStreak: number
  longestStreak: number
  lastWorkoutDate: string | null // 'YYYY-MM-DD' locale
  streakFreezes: number // gettoni di recupero streak
  workoutDays: string[] // 'YYYY-MM-DD' unici e ordinati
  totalWorkouts: number
  totalVolume: number // kg sollevati nella vita
  stats: CharacterStats
  createdAt: number
}

export type AchievementCategory = 'milestone' | 'strength' | 'streak' | 'volume' | 'special'
export type Tier = 'bronze' | 'silver' | 'gold'

export interface AchievementDef {
  id: string
  title: string
  description: string
  icon: string
  category: AchievementCategory
  tier: Tier
  xpReward: number
}

export interface AchievementState {
  id: string
  unlockedAt: number | null
}

/** Achievement definition joined with its unlock state — convenience for UI. */
export interface AchievementView extends AchievementDef {
  unlockedAt: number | null
}

export type QuestType = 'daily' | 'weekly'
export type QuestMetric =
  // ── workout metrics ──
  | 'sessions'
  | 'sets'
  | 'volume'
  | 'reps'
  | 'exercises'
  | 'duration'
  // ── nutrition metrics (see game/nutrition.ts) ──
  | 'logDay' // a day was closed with at least one item
  | 'targetDay' // a closed day that met the targets
  | 'kcalDay' // a closed day within the kcal band
  | 'proteinDay' // a closed day that hit the protein target
  | 'carbDay'
  | 'fatDay'
  | 'items' // foods logged that day
  | 'meals' // distinct meal slots used that day
  | 'protein' // grams of protein eaten that day

export interface Quest {
  id: string
  type: QuestType
  title: string
  description: string
  icon: string
  metric: QuestMetric
  goal: number
  progress: number
  rewardXp: number
  completed: boolean
  periodKey: string // '2026-06-17' (daily) | '2026-W25' (weekly)
  createdAt: number
}

// ── Personal records ────────────────────────────────────────────────────────

export interface PersonalRecord {
  exerciseId: string
  exerciseName: string
  bestWeight: number
  bestReps: number // reps at best 1RM-estimate set
  best1rm: number // Epley estimate
  bestVolume: number // best single-session volume for this exercise
  bestSetVolume: number // best single set weight×reps
  updatedAt: number
}

// ── Events produced by finishing a session (drive the celebrations) ──────────

export interface PrEvent {
  exerciseId: string
  exerciseName: string
  weight: number
  reps: number
  est1rm: number
  previousBest: number
}

export interface SessionResult {
  session: Session
  baseXp: number
  bonusXp: number
  xpEarned: number
  fromLevel: number
  toLevel: number
  leveledUp: boolean
  newAchievements: AchievementDef[]
  completedQuests: Quest[]
  prs: PrEvent[]
  streak: number
  streakIncreased: boolean
  freezeEarned: boolean
}

// ── In-progress (draft) session held by the workout store ────────────────────

export interface DraftSet {
  reps: number
  weight: number
  time?: number
  completed: boolean
}

export interface DraftEntry {
  exerciseId: string
  exerciseName: string
  muscleGroup: MuscleGroup
  type: ExerciseType
  restSec: number
  targetReps: number
  targetWeight: number
  targetTime?: number
  sets: DraftSet[]
}

export interface SessionDraft {
  routineId: string | null
  routineName: string
  startedAt: number
  entries: DraftEntry[]
}

// ════════════════════════════════════════════════════════════════════════════
// Nutrition module — a second world with its own data and gamification, built
// to mirror the workout domain above (Food ≈ Exercise, MealPlan ≈ Routine,
// MealLog ≈ Session, NutritionProfile ≈ Profile).
// ════════════════════════════════════════════════════════════════════════════

export type FoodCategory =
  | 'Proteici'
  | 'Carboidrati'
  | 'Verdura'
  | 'Frutta'
  | 'Latticini'
  | 'Grassi'
  | 'Bevande'
  | 'Dolci'
  | 'Altro'

export const FOOD_CATEGORIES: FoodCategory[] = [
  'Proteici',
  'Carboidrati',
  'Verdura',
  'Frutta',
  'Latticini',
  'Grassi',
  'Bevande',
  'Dolci',
  'Altro',
]

export type MealType = 'colazione' | 'pranzo' | 'cena' | 'spuntino'

export const MEAL_TYPES: MealType[] = ['colazione', 'pranzo', 'cena', 'spuntino']

export const MEAL_LABELS: Record<MealType, string> = {
  colazione: 'Colazione',
  pranzo: 'Pranzo',
  cena: 'Cena',
  spuntino: 'Spuntino',
}

/** A food, with macros expressed per 100 g (the universal reference). */
export interface Food {
  id: string
  name: string
  category: FoodCategory
  kcal: number // per 100 g
  protein: number // g per 100 g
  carbs: number // g per 100 g
  fat: number // g per 100 g
  isCustom?: boolean
}

/** Reusable daily macro targets — the nutrition analogue of a Routine. */
export interface MealPlan {
  id: string
  name: string
  description?: string
  color?: string
  kcal: number // daily target
  protein: number // g
  carbs: number // g
  fat: number // g
  createdAt: number
  updatedAt: number
}

/**
 * One food eaten on a given day. Stores grams plus a per-100 g macro snapshot,
 * so the diary survives later edits/deletions of the underlying Food.
 */
export interface LoggedItem {
  foodId: string
  foodName: string // snapshot
  category: FoodCategory
  meal: MealType
  grams: number
  kcal: number // per 100 g snapshot
  protein: number
  carbs: number
  fat: number
}

/** A finalized day of eating — the nutrition analogue of a Session. */
export interface MealLog {
  id: string // === `date`, one diary per calendar day
  date: string // 'YYYY-MM-DD' locale
  planId: string | null
  planName: string
  targetKcal: number // targets snapshot, so history shows adherence as it was
  targetProtein: number
  targetCarbs: number
  targetFat: number
  totalKcal: number
  totalProtein: number
  totalCarbs: number
  totalFat: number
  inTarget: boolean
  items: LoggedItem[]
  xpEarned: number
  closedAt: number
}

/** Singleton row (`id === 'nutrition'`). Progression kept SEPARATE from Profile. */
export interface NutritionProfile {
  id: 'nutrition'
  level: number
  totalXp: number
  currentStreak: number // consecutive in-target days
  longestStreak: number
  lastTargetDate: string | null // last in-target day 'YYYY-MM-DD'
  streakFreezes: number
  loggedDays: string[] // 'YYYY-MM-DD' unici e ordinati (per heatmap)
  totalDaysLogged: number
  totalDaysInTarget: number
  activePlanId: string | null // plan whose targets drive the diary
  createdAt: number
}

// ── Events produced by closing a day (drive the celebrations) ────────────────

export interface NutritionResult {
  log: MealLog
  alreadyLogged: boolean // the day had already been closed → no new rewards
  baseXp: number
  bonusXp: number
  xpEarned: number
  fromLevel: number
  toLevel: number
  leveledUp: boolean
  newAchievements: AchievementDef[]
  completedQuests: Quest[]
  inTarget: boolean
  perfectDay: boolean // all four macros within band
  streak: number
  streakIncreased: boolean
  freezeEarned: boolean
}

// ── In-progress (draft) diary held by the diary store ────────────────────────

export interface DiaryDraft {
  date: string // the day being logged
  planId: string | null
  planName: string
  targetKcal: number
  targetProtein: number
  targetCarbs: number
  targetFat: number
  items: LoggedItem[]
}
