// @vitest-environment node
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../db/dexie'
import { makeDefaultNutritionProfile } from '../../db/bootstrap'
import { addLoggedItem, closeNutritionDay } from '../nutrition'
import { generateNutritionDailyQuests } from '../../game/nutritionQuests'
import { todayKey } from '../../lib/date'
import type { Food, MealPlan } from '../../types'

const NOON = new Date(2026, 5, 17, 12, 0, 0).getTime()
const DAY = todayKey(new Date(NOON))

// 1000 g of this food = 2000 kcal / 150 P / 250 C / 50 F → kcal band + protein hit.
const FOOD: Food = { id: 'f1', name: 'Mix', category: 'Proteici', kcal: 200, protein: 15, carbs: 25, fat: 5 }

const PLAN: MealPlan = {
  id: 'p1',
  name: 'Test',
  kcal: 2000,
  protein: 150,
  carbs: 200,
  fat: 65,
  createdAt: 0,
  updatedAt: 0,
}

async function clearAll() {
  await Promise.all([
    db.mealLogs.clear(),
    db.mealPlans.clear(),
    db.nutritionProfile.clear(),
    db.nutritionAchievements.clear(),
    db.nutritionQuests.clear(),
    db.foods.clear(),
  ])
  await db.mealPlans.put(PLAN)
  await db.nutritionProfile.put({ ...makeDefaultNutritionProfile(NOON), activePlanId: 'p1' })
}

describe('closeNutritionDay (integration with fake-indexeddb)', () => {
  beforeEach(clearAll)

  it('closes an in-target day, awarding XP, streak and first achievements', async () => {
    await addLoggedItem(DAY, FOOD, 'pranzo', 1000)
    const result = await closeNutritionDay(DAY, NOON)

    expect(result.alreadyLogged).toBe(false)
    expect(result.inTarget).toBe(true)
    expect(result.xpEarned).toBeGreaterThan(0)
    expect(result.streak).toBe(1)
    expect(result.streakIncreased).toBe(true)
    expect(result.leveledUp).toBe(true)
    expect(result.newAchievements.map((a) => a.id)).toContain('n-first-day')
    expect(result.newAchievements.map((a) => a.id)).toContain('n-target-first')

    const log = await db.mealLogs.get(DAY)
    expect(log?.closedAt).toBeGreaterThan(0)
    expect(log?.inTarget).toBe(true)
    expect(log?.totalKcal).toBe(2000)
    expect(log?.xpEarned).toBe(result.xpEarned)

    const profile = await db.nutritionProfile.get('nutrition')
    expect(profile?.totalXp).toBe(result.xpEarned)
    expect(profile?.level).toBe(result.toLevel)
    expect(profile?.currentStreak).toBe(1)
    expect(profile?.lastTargetDate).toBe(DAY)
    expect(profile?.totalDaysLogged).toBe(1)
    expect(profile?.totalDaysInTarget).toBe(1)
  })

  it('logs a day but does not grow the streak when off target', async () => {
    await addLoggedItem(DAY, FOOD, 'pranzo', 200) // 400 kcal, 30 g protein → off target
    const result = await closeNutritionDay(DAY, NOON)

    expect(result.inTarget).toBe(false)
    expect(result.streak).toBe(0)
    expect(result.streakIncreased).toBe(false)

    const profile = await db.nutritionProfile.get('nutrition')
    expect(profile?.currentStreak).toBe(0)
    expect(profile?.lastTargetDate).toBeNull()
    expect(profile?.totalDaysLogged).toBe(1)
    expect(profile?.totalDaysInTarget).toBe(0)
  })

  it('extends the nutrition streak on a second in-target day', async () => {
    await addLoggedItem(DAY, FOOD, 'pranzo', 1000)
    await closeNutritionDay(DAY, NOON)

    const day2ts = NOON + 24 * 3600_000
    const day2 = todayKey(new Date(day2ts))
    await addLoggedItem(day2, FOOD, 'pranzo', 1000)
    const r2 = await closeNutritionDay(day2, day2ts)

    expect(r2.streak).toBe(2)
    expect(r2.streakIncreased).toBe(true)

    const profile = await db.nutritionProfile.get('nutrition')
    expect(profile?.currentStreak).toBe(2)
    expect(profile?.totalDaysInTarget).toBe(2)
  })

  it('is idempotent: closing an already-closed day awards nothing more', async () => {
    await addLoggedItem(DAY, FOOD, 'pranzo', 1000)
    const first = await closeNutritionDay(DAY, NOON)
    const xpAfterFirst = (await db.nutritionProfile.get('nutrition'))?.totalXp

    const second = await closeNutritionDay(DAY, NOON + 60_000)
    expect(second.alreadyLogged).toBe(true)
    expect(second.xpEarned).toBe(0)
    expect(second.newAchievements).toHaveLength(0)

    const profile = await db.nutritionProfile.get('nutrition')
    expect(profile?.totalXp).toBe(xpAfterFirst)
    expect(profile?.totalDaysLogged).toBe(1)
    expect(first.xpEarned).toBeGreaterThan(0)
  })

  it('advances and completes active nutrition quests', async () => {
    // Seed a guaranteed "log ≥1 item" daily quest for today.
    const quests = generateNutritionDailyQuests(DAY, NOON)
    const itemsQuest = { ...quests[0], metric: 'items' as const, goal: 3, progress: 0, completed: false, rewardXp: 40 }
    await db.nutritionQuests.put(itemsQuest)

    await addLoggedItem(DAY, FOOD, 'colazione', 100)
    await addLoggedItem(DAY, FOOD, 'pranzo', 100)
    await addLoggedItem(DAY, FOOD, 'cena', 100)
    const result = await closeNutritionDay(DAY, NOON)

    expect(result.completedQuests.map((q) => q.id)).toContain(itemsQuest.id)
    const stored = await db.nutritionQuests.get(itemsQuest.id)
    expect(stored?.completed).toBe(true)
  })
})
