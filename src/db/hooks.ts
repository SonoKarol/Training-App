import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, NUTRITION_PROFILE_ID, PROFILE_ID } from './dexie'
import { ACHIEVEMENTS } from '../game/achievements'
import { NUTRITION_ACHIEVEMENTS } from '../game/nutritionAchievements'
import { personalRecords } from '../lib/records'
import { isoWeekKey, todayKey } from '../lib/date'
import type {
  AchievementView,
  Exercise,
  Food,
  MealLog,
  MealPlan,
  NutritionProfile,
  PersonalRecord,
  Profile,
  Quest,
  Routine,
  Session,
} from '../types'

export function useProfile(): Profile | undefined {
  return useLiveQuery(() => db.profile.get(PROFILE_ID), [])
}

export function useExercises(): Exercise[] | undefined {
  return useLiveQuery(() => db.exercises.orderBy('name').toArray(), [])
}

export function useExercisesById(): Record<string, Exercise> {
  const list = useExercises()
  return useMemo(() => Object.fromEntries((list ?? []).map((e) => [e.id, e])), [list])
}

export function useRoutines(): Routine[] | undefined {
  return useLiveQuery(() => db.routines.orderBy('updatedAt').reverse().toArray(), [])
}

export function useRoutine(id?: string): Routine | undefined {
  return useLiveQuery(() => (id ? db.routines.get(id) : undefined), [id])
}

export function useSessions(limit?: number): Session[] | undefined {
  return useLiveQuery(() => {
    const coll = db.sessions.orderBy('endedAt').reverse()
    return (limit ? coll.limit(limit) : coll).toArray()
  }, [limit])
}

export function useQuests(): Quest[] | undefined {
  const day = todayKey()
  const week = isoWeekKey()
  return useLiveQuery(async () => {
    const all = await db.quests.toArray()
    return all
      .filter((q) => (q.type === 'daily' ? q.periodKey === day : q.periodKey === week))
      .sort((a, b) => (a.type === b.type ? 0 : a.type === 'daily' ? -1 : 1))
  }, [day, week])
}

export function useAchievements(): AchievementView[] | undefined {
  return useLiveQuery(async () => {
    const states = await db.achievements.toArray()
    const byId = new Map(states.map((s) => [s.id, s.unlockedAt]))
    return ACHIEVEMENTS.map((a) => ({ ...a, unlockedAt: byId.get(a.id) ?? null }))
  }, [])
}

export function usePersonalRecords(): Map<string, PersonalRecord> | undefined {
  return useLiveQuery(async () => personalRecords(await db.sessions.toArray()), [])
}

// ── Nutrition module (mirrors the workout hooks above) ───────────────────────

export function useNutritionProfile(): NutritionProfile | undefined {
  return useLiveQuery(() => db.nutritionProfile.get(NUTRITION_PROFILE_ID), [])
}

export function useFoods(): Food[] | undefined {
  return useLiveQuery(() => db.foods.orderBy('name').toArray(), [])
}

export function useFoodsById(): Record<string, Food> {
  const list = useFoods()
  return useMemo(() => Object.fromEntries((list ?? []).map((f) => [f.id, f])), [list])
}

export function useMealPlans(): MealPlan[] | undefined {
  return useLiveQuery(() => db.mealPlans.orderBy('updatedAt').reverse().toArray(), [])
}

export function useMealPlan(id?: string): MealPlan | undefined {
  return useLiveQuery(() => (id ? db.mealPlans.get(id) : undefined), [id])
}

/** The diary for `date` (defaults to today). One MealLog per calendar day. */
export function useMealLog(date?: string): MealLog | undefined {
  const key = date ?? todayKey()
  return useLiveQuery(() => db.mealLogs.get(key), [key])
}

export function useMealLogs(limit?: number): MealLog[] | undefined {
  return useLiveQuery(() => {
    const coll = db.mealLogs.orderBy('date').reverse()
    return (limit ? coll.limit(limit) : coll).toArray()
  }, [limit])
}

export function useNutritionQuests(): Quest[] | undefined {
  const day = todayKey()
  const week = isoWeekKey()
  return useLiveQuery(async () => {
    const all = await db.nutritionQuests.toArray()
    return all
      .filter((q) => (q.type === 'daily' ? q.periodKey === day : q.periodKey === week))
      .sort((a, b) => (a.type === b.type ? 0 : a.type === 'daily' ? -1 : 1))
  }, [day, week])
}

export function useNutritionAchievements(): AchievementView[] | undefined {
  return useLiveQuery(async () => {
    const states = await db.nutritionAchievements.toArray()
    const byId = new Map(states.map((s) => [s.id, s.unlockedAt]))
    return NUTRITION_ACHIEVEMENTS.map((a) => ({ ...a, unlockedAt: byId.get(a.id) ?? null }))
  }, [])
}
