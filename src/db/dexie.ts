import Dexie, { type Table } from 'dexie'
import type {
  AchievementState,
  Exercise,
  Food,
  MealLog,
  MealPlan,
  NutritionProfile,
  Profile,
  Quest,
  Routine,
  Session,
} from '../types'

export class TrainDB extends Dexie {
  exercises!: Table<Exercise, string>
  routines!: Table<Routine, string>
  sessions!: Table<Session, string>
  profile!: Table<Profile, string>
  achievements!: Table<AchievementState, string>
  quests!: Table<Quest, string>

  // ── Nutrition module (added in version 2) ──
  foods!: Table<Food, string>
  mealPlans!: Table<MealPlan, string>
  mealLogs!: Table<MealLog, string>
  nutritionProfile!: Table<NutritionProfile, string>
  nutritionAchievements!: Table<AchievementState, string>
  nutritionQuests!: Table<Quest, string>

  constructor() {
    super('train-db')
    this.version(1).stores({
      exercises: 'id, name, muscleGroup, type',
      routines: 'id, name, updatedAt',
      sessions: 'id, routineId, startedAt, endedAt',
      achievements: 'id, unlockedAt',
      quests: 'id, type, periodKey, completed',
      profile: 'id',
    })
    // version 2 only ADDS the nutrition tables; the version 1 schema is untouched.
    this.version(2).stores({
      foods: 'id, name, category',
      mealPlans: 'id, name, updatedAt',
      mealLogs: 'id, date',
      nutritionProfile: 'id',
      nutritionAchievements: 'id, unlockedAt',
      nutritionQuests: 'id, type, periodKey, completed',
    })
  }
}

export const db = new TrainDB()

export const PROFILE_ID = 'profile' as const
export const NUTRITION_PROFILE_ID = 'nutrition' as const
