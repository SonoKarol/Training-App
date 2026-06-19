import { db } from '../db/dexie'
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

export interface Backup {
  app: 'train'
  version: 1 | 2
  exportedAt: number
  profile: Profile | undefined
  exercises: Exercise[]
  routines: Routine[]
  sessions: Session[]
  achievements: AchievementState[]
  quests: Quest[]
  // ── Nutrition module (added in backup version 2; optional for v1 imports) ──
  foods?: Food[]
  mealPlans?: MealPlan[]
  mealLogs?: MealLog[]
  nutritionProfile?: NutritionProfile | undefined
  nutritionAchievements?: AchievementState[]
  nutritionQuests?: Quest[]
}

export async function exportData(): Promise<Backup> {
  const [
    profile,
    exercises,
    routines,
    sessions,
    achievements,
    quests,
    foods,
    mealPlans,
    mealLogs,
    nutritionProfile,
    nutritionAchievements,
    nutritionQuests,
  ] = await Promise.all([
    db.profile.get('profile'),
    db.exercises.toArray(),
    db.routines.toArray(),
    db.sessions.toArray(),
    db.achievements.toArray(),
    db.quests.toArray(),
    db.foods.toArray(),
    db.mealPlans.toArray(),
    db.mealLogs.toArray(),
    db.nutritionProfile.get('nutrition'),
    db.nutritionAchievements.toArray(),
    db.nutritionQuests.toArray(),
  ])
  return {
    app: 'train',
    version: 2,
    exportedAt: Date.now(),
    profile,
    exercises,
    routines,
    sessions,
    achievements,
    quests,
    foods,
    mealPlans,
    mealLogs,
    nutritionProfile,
    nutritionAchievements,
    nutritionQuests,
  }
}

export function downloadBackup(backup: Backup): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const stamp = new Date(backup.exportedAt).toISOString().slice(0, 10)
  a.href = url
  a.download = `train-backup-${stamp}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function isBackup(x: unknown): x is Backup {
  if (!x || typeof x !== 'object') return false
  const b = x as Backup
  return b.app === 'train' && (b.version === 1 || b.version === 2)
}

/** Replace all local data with the backup contents. Caller should reload after. */
export async function importData(raw: unknown): Promise<void> {
  if (!isBackup(raw)) {
    throw new Error('File di backup non valido.')
  }
  await db.transaction(
    'rw',
    [
      db.profile,
      db.exercises,
      db.routines,
      db.sessions,
      db.achievements,
      db.quests,
      db.foods,
      db.mealPlans,
      db.mealLogs,
      db.nutritionProfile,
      db.nutritionAchievements,
      db.nutritionQuests,
    ],
    async () => {
      await Promise.all([
        db.profile.clear(),
        db.exercises.clear(),
        db.routines.clear(),
        db.sessions.clear(),
        db.achievements.clear(),
        db.quests.clear(),
        db.foods.clear(),
        db.mealPlans.clear(),
        db.mealLogs.clear(),
        db.nutritionProfile.clear(),
        db.nutritionAchievements.clear(),
        db.nutritionQuests.clear(),
      ])
      if (raw.profile) await db.profile.put(raw.profile)
      await db.exercises.bulkPut(raw.exercises ?? [])
      await db.routines.bulkPut(raw.routines ?? [])
      await db.sessions.bulkPut(raw.sessions ?? [])
      await db.achievements.bulkPut(raw.achievements ?? [])
      await db.quests.bulkPut(raw.quests ?? [])
      // Nutrition tables are absent in v1 backups — bulkPut tolerates [].
      await db.foods.bulkPut(raw.foods ?? [])
      await db.mealPlans.bulkPut(raw.mealPlans ?? [])
      await db.mealLogs.bulkPut(raw.mealLogs ?? [])
      if (raw.nutritionProfile) await db.nutritionProfile.put(raw.nutritionProfile)
      await db.nutritionAchievements.bulkPut(raw.nutritionAchievements ?? [])
      await db.nutritionQuests.bulkPut(raw.nutritionQuests ?? [])
    },
  )
}

/** Wipe everything. Caller should reload so the DB re-seeds defaults. */
export async function resetData(): Promise<void> {
  await Promise.all([
    db.profile.clear(),
    db.routines.clear(),
    db.sessions.clear(),
    db.achievements.clear(),
    db.quests.clear(),
    db.exercises.clear(),
    db.foods.clear(),
    db.mealPlans.clear(),
    db.mealLogs.clear(),
    db.nutritionProfile.clear(),
    db.nutritionAchievements.clear(),
    db.nutritionQuests.clear(),
  ])
}
