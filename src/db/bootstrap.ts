import { db, NUTRITION_PROFILE_ID, PROFILE_ID } from './dexie'
import { SEED_EXERCISES, SEED_FOODS } from './seed'
import { ACHIEVEMENTS } from '../game/achievements'
import { NUTRITION_ACHIEVEMENTS } from '../game/nutritionAchievements'
import { generateDailyQuests, generateWeeklyQuests } from '../game/quests'
import { generateNutritionDailyQuests, generateNutritionWeeklyQuests } from '../game/nutritionQuests'
import { isoWeekKey, todayKey } from '../lib/date'
import type { MealPlan, NutritionProfile, Profile, Routine } from '../types'

export function makeDefaultProfile(now: number = Date.now()): Profile {
  return {
    id: PROFILE_ID,
    level: 1,
    totalXp: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastWorkoutDate: null,
    streakFreezes: 1, // one freeze to start, to soften the first miss
    workoutDays: [],
    totalWorkouts: 0,
    totalVolume: 0,
    stats: { strength: 0, endurance: 0, consistency: 0 },
    createdAt: now,
  }
}

export function makeDefaultNutritionProfile(now: number = Date.now()): NutritionProfile {
  return {
    id: NUTRITION_PROFILE_ID,
    level: 1,
    totalXp: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastTargetDate: null,
    streakFreezes: 1, // one freeze to start, mirrors the workout profile
    loggedDays: [],
    totalDaysLogged: 0,
    totalDaysInTarget: 0,
    activePlanId: 'starter-plan',
    createdAt: now,
  }
}

function starterMealPlan(now: number): MealPlan {
  return {
    id: 'starter-plan',
    name: 'Bilanciato',
    description: 'Un punto di partenza equilibrato. Personalizzalo come preferisci.',
    color: '#34d399',
    kcal: 2200,
    protein: 150,
    carbs: 220,
    fat: 70,
    createdAt: now,
    updatedAt: now,
  }
}

function starterRoutines(now: number): Routine[] {
  return [
    {
      id: 'starter-fullbody',
      name: 'Full Body Principianti',
      description: 'Una scheda completa per iniziare, 3 volte a settimana.',
      color: '#7c5cff',
      createdAt: now,
      updatedAt: now,
      exercises: [
        { exerciseId: 'squat', sets: 3, targetReps: 8, targetWeight: 40, restSec: 120, order: 0 },
        { exerciseId: 'panca-piana', sets: 3, targetReps: 8, targetWeight: 30, restSec: 120, order: 1 },
        { exerciseId: 'rematore-bilanciere', sets: 3, targetReps: 10, targetWeight: 30, restSec: 90, order: 2 },
        { exerciseId: 'lento-avanti', sets: 3, targetReps: 10, targetWeight: 20, restSec: 90, order: 3 },
        { exerciseId: 'plank', sets: 3, targetReps: 0, targetWeight: 0, targetTime: 40, restSec: 60, order: 4 },
      ],
    },
    {
      id: 'starter-push',
      name: 'Push — Spinta',
      description: 'Petto, spalle e tricipiti.',
      color: '#00e5cf',
      createdAt: now,
      updatedAt: now,
      exercises: [
        { exerciseId: 'panca-piana', sets: 4, targetReps: 8, targetWeight: 40, restSec: 120, order: 0 },
        { exerciseId: 'panca-inclinata-manubri', sets: 3, targetReps: 10, targetWeight: 16, restSec: 90, order: 1 },
        { exerciseId: 'shoulder-press-manubri', sets: 3, targetReps: 10, targetWeight: 12, restSec: 90, order: 2 },
        { exerciseId: 'alzate-laterali', sets: 3, targetReps: 12, targetWeight: 8, restSec: 60, order: 3 },
        { exerciseId: 'pushdown-cavi', sets: 3, targetReps: 12, targetWeight: 20, restSec: 60, order: 4 },
      ],
    },
  ]
}

/**
 * Refresh ephemeral daily/weekly quests: prune quests from past periods and
 * generate the current set if missing. Safe to call on every app open.
 */
export async function ensureQuests(now: number = Date.now()): Promise<void> {
  const day = todayKey(new Date(now))
  const week = isoWeekKey(new Date(now))

  await db.transaction('rw', db.quests, async () => {
    const all = await db.quests.toArray()

    const staleIds = all
      .filter((q) => (q.type === 'daily' ? q.periodKey !== day : q.periodKey !== week))
      .map((q) => q.id)
    if (staleIds.length) await db.quests.bulkDelete(staleIds)

    const hasDaily = all.some((q) => q.type === 'daily' && q.periodKey === day)
    const hasWeekly = all.some((q) => q.type === 'weekly' && q.periodKey === week)

    if (!hasDaily) await db.quests.bulkAdd(generateDailyQuests(day, now))
    if (!hasWeekly) await db.quests.bulkAdd(generateWeeklyQuests(week, now))
  })
}

/** Nutrition counterpart of ensureQuests, on the separate nutritionQuests table. */
export async function ensureNutritionQuests(now: number = Date.now()): Promise<void> {
  const day = todayKey(new Date(now))
  const week = isoWeekKey(new Date(now))

  await db.transaction('rw', db.nutritionQuests, async () => {
    const all = await db.nutritionQuests.toArray()

    const staleIds = all
      .filter((q) => (q.type === 'daily' ? q.periodKey !== day : q.periodKey !== week))
      .map((q) => q.id)
    if (staleIds.length) await db.nutritionQuests.bulkDelete(staleIds)

    const hasDaily = all.some((q) => q.type === 'daily' && q.periodKey === day)
    const hasWeekly = all.some((q) => q.type === 'weekly' && q.periodKey === week)

    if (!hasDaily) await db.nutritionQuests.bulkAdd(generateNutritionDailyQuests(day, now))
    if (!hasWeekly) await db.nutritionQuests.bulkAdd(generateNutritionWeeklyQuests(week, now))
  })
}

let initPromise: Promise<void> | null = null

/** Idempotent first-run setup. Resolves once the DB is ready to use. */
export function initDb(now: number = Date.now()): Promise<void> {
  if (initPromise) return initPromise
  initPromise = (async () => {
    // Exercises
    if ((await db.exercises.count()) === 0) {
      await db.exercises.bulkAdd(SEED_EXERCISES)
    }

    // Profile + starter routines on the very first run
    const profile = await db.profile.get(PROFILE_ID)
    if (!profile) {
      await db.profile.put(makeDefaultProfile(now))
      if ((await db.routines.count()) === 0) {
        await db.routines.bulkAdd(starterRoutines(now))
      }
    }

    // Achievement state rows (add any newly-shipped achievements)
    const existing = new Set((await db.achievements.toArray()).map((a) => a.id))
    const missing = ACHIEVEMENTS.filter((a) => !existing.has(a.id)).map((a) => ({
      id: a.id,
      unlockedAt: null,
    }))
    if (missing.length) await db.achievements.bulkAdd(missing)

    await ensureQuests(now)

    // ── Nutrition module ──
    if ((await db.foods.count()) === 0) {
      await db.foods.bulkAdd(SEED_FOODS)
    }

    const nutritionProfile = await db.nutritionProfile.get(NUTRITION_PROFILE_ID)
    if (!nutritionProfile) {
      if ((await db.mealPlans.count()) === 0) {
        await db.mealPlans.add(starterMealPlan(now))
      }
      await db.nutritionProfile.put(makeDefaultNutritionProfile(now))
    }

    const nExisting = new Set((await db.nutritionAchievements.toArray()).map((a) => a.id))
    const nMissing = NUTRITION_ACHIEVEMENTS.filter((a) => !nExisting.has(a.id)).map((a) => ({
      id: a.id,
      unlockedAt: null,
    }))
    if (nMissing.length) await db.nutritionAchievements.bulkAdd(nMissing)

    await ensureNutritionQuests(now)
  })()
  return initPromise
}

export async function getProfile(): Promise<Profile> {
  const p = await db.profile.get(PROFILE_ID)
  if (p) return p
  const fresh = makeDefaultProfile()
  await db.profile.put(fresh)
  return fresh
}

export async function getNutritionProfile(): Promise<NutritionProfile> {
  const p = await db.nutritionProfile.get(NUTRITION_PROFILE_ID)
  if (p) return p
  const fresh = makeDefaultNutritionProfile()
  await db.nutritionProfile.put(fresh)
  return fresh
}
