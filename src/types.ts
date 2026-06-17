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
export type QuestMetric = 'sessions' | 'sets' | 'volume' | 'reps' | 'exercises' | 'duration'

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
