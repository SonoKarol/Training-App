import { db, NUTRITION_PROFILE_ID } from '../db/dexie'
import { getNutritionProfile } from '../db/bootstrap'
import { evaluateNutritionAchievements, type NutritionAchievementContext } from '../game/nutritionAchievements'
import { advanceQuest } from '../game/quests'
import {
  adherence,
  dayStats,
  dayXp,
  isPerfectDay,
  logItem,
  sumMacros,
  type MacroTotals,
} from '../game/nutrition'
import { applyWorkout } from '../game/streak'
import { levelFromXp } from '../game/xp'
import { isoWeekKey, parseKey, todayKey } from '../lib/date'
import type {
  Food,
  MealLog,
  MealPlan,
  MealType,
  NutritionResult,
  Quest,
} from '../types'

const FREEZE_CAP = 3

function planTargets(plan?: MealPlan | null): MacroTotals {
  return {
    kcal: plan?.kcal ?? 0,
    protein: plan?.protein ?? 0,
    carbs: plan?.carbs ?? 0,
    fat: plan?.fat ?? 0,
  }
}

function logTargets(log: MealLog): MacroTotals {
  return { kcal: log.targetKcal, protein: log.targetProtein, carbs: log.targetCarbs, fat: log.targetFat }
}

/** Recompute the cached totals and in-target flag from the log's items. */
function withTotals(log: MealLog): MealLog {
  const totals = sumMacros(log.items)
  const a = adherence(totals, logTargets(log))
  return {
    ...log,
    totalKcal: Math.round(totals.kcal),
    totalProtein: Math.round(totals.protein),
    totalCarbs: Math.round(totals.carbs),
    totalFat: Math.round(totals.fat),
    inTarget: a.inTarget,
  }
}

/**
 * Return the (open) diary for `date`, creating it from the active plan's
 * targets if it does not exist yet. Must run inside a transaction that
 * includes mealLogs, mealPlans and nutritionProfile.
 */
async function ensureLog(date: string): Promise<MealLog> {
  const existing = await db.mealLogs.get(date)
  if (existing) return existing
  const profile = await getNutritionProfile()
  const plan = profile.activePlanId ? await db.mealPlans.get(profile.activePlanId) : undefined
  const t = planTargets(plan)
  const log: MealLog = {
    id: date,
    date,
    planId: plan?.id ?? null,
    planName: plan?.name ?? 'Senza piano',
    targetKcal: t.kcal,
    targetProtein: t.protein,
    targetCarbs: t.carbs,
    targetFat: t.fat,
    totalKcal: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
    inTarget: false,
    items: [],
    xpEarned: 0,
    closedAt: 0, // 0 = day still open
  }
  await db.mealLogs.put(log)
  return log
}

// ── Live diary edits (upsert straight onto the MealLog of the date) ──────────

export async function addLoggedItem(date: string, food: Food, meal: MealType, grams: number): Promise<void> {
  await db.transaction('rw', db.mealLogs, db.mealPlans, db.nutritionProfile, async () => {
    const log = await ensureLog(date)
    const items = [...log.items, logItem(food, meal, grams)]
    await db.mealLogs.put(withTotals({ ...log, items }))
  })
}

export async function updateLoggedItem(date: string, index: number, grams: number): Promise<void> {
  await db.transaction('rw', db.mealLogs, async () => {
    const log = await db.mealLogs.get(date)
    if (!log || index < 0 || index >= log.items.length) return
    const items = log.items.map((it, i) => (i === index ? { ...it, grams } : it))
    await db.mealLogs.put(withTotals({ ...log, items }))
  })
}

export async function removeLoggedItem(date: string, index: number): Promise<void> {
  await db.transaction('rw', db.mealLogs, async () => {
    const log = await db.mealLogs.get(date)
    if (!log) return
    const items = log.items.filter((_, i) => i !== index)
    await db.mealLogs.put(withTotals({ ...log, items }))
  })
}

/**
 * Choose the plan whose targets drive the diary. Updates the open day's
 * targets in place; a day that's already been closed keeps its snapshot.
 */
export async function setActivePlan(planId: string | null, date: string = todayKey()): Promise<void> {
  await db.transaction('rw', db.mealLogs, db.mealPlans, db.nutritionProfile, async () => {
    const profile = await getNutritionProfile()
    await db.nutritionProfile.put({ ...profile, activePlanId: planId })

    const log = await db.mealLogs.get(date)
    if (log && log.closedAt === 0) {
      const plan = planId ? await db.mealPlans.get(planId) : undefined
      const t = planTargets(plan)
      await db.mealLogs.put(
        withTotals({
          ...log,
          planId: plan?.id ?? null,
          planName: plan?.name ?? 'Senza piano',
          targetKcal: t.kcal,
          targetProtein: t.protein,
          targetCarbs: t.carbs,
          targetFat: t.fat,
        }),
      )
    }
  })
}

/**
 * Finalize a day of eating and apply every gamification consequence
 * (XP, level, nutrition streak, quests, achievements) in one transaction —
 * the nutrition analogue of finishSession(). XP is awarded exactly once per
 * date: closing an already-closed day refreshes totals but grants no rewards.
 */
export async function closeNutritionDay(date: string, now: number = Date.now()): Promise<NutritionResult> {
  return db.transaction(
    'rw',
    db.mealLogs,
    db.mealPlans,
    db.nutritionProfile,
    db.nutritionAchievements,
    db.nutritionQuests,
    async () => {
      const stored = await ensureLog(date)
      const log = withTotals(stored)

      if (log.items.length === 0) {
        throw new Error('Diario vuoto: aggiungi almeno un alimento per chiudere la giornata.')
      }

      const profile = await getNutritionProfile()
      const totals = sumMacros(log.items)
      const a = adherence(totals, logTargets(log))
      const perfect = isPerfectDay(a)

      // ── Idempotency: a day already closed earns nothing more ──
      if (stored.closedAt > 0) {
        const persisted: MealLog = { ...log, closedAt: stored.closedAt, xpEarned: stored.xpEarned }
        await db.mealLogs.put(persisted)
        const lvl = levelFromXp(profile.totalXp)
        return {
          log: persisted,
          alreadyLogged: true,
          baseXp: 0,
          bonusXp: 0,
          xpEarned: 0,
          fromLevel: lvl,
          toLevel: lvl,
          leveledUp: false,
          newAchievements: [],
          completedQuests: [],
          inTarget: a.inTarget,
          perfectDay: perfect,
          streak: profile.currentStreak,
          streakIncreased: false,
          freezeEarned: false,
        }
      }

      const baseXp = dayXp(log.items.length, a)

      // ── Streak (advances only on in-target days; reuses the workout engine) ──
      let streakCurrent = profile.currentStreak
      let streakLongest = profile.longestStreak
      let lastTargetDate = profile.lastTargetDate
      let freezes = profile.streakFreezes
      let streakIncreased = false
      let freezeEarned = false
      if (a.inTarget) {
        const s = applyWorkout(
          {
            currentStreak: profile.currentStreak,
            longestStreak: profile.longestStreak,
            lastWorkoutDate: profile.lastTargetDate,
            streakFreezes: profile.streakFreezes,
          },
          date,
        )
        streakCurrent = s.currentStreak
        streakLongest = s.longestStreak
        lastTargetDate = s.lastWorkoutDate
        freezes = s.streakFreezes
        streakIncreased = s.increased
        if (s.increased && s.currentStreak > 0 && s.currentStreak % 7 === 0 && freezes < FREEZE_CAP) {
          freezes += 1
          freezeEarned = true
        }
      }

      // ── Quests ──
      const stats = dayStats(log.items, a, totals)
      const dayKey = date
      const weekKey = isoWeekKey(parseKey(date))
      const activeQuests = (await db.nutritionQuests.toArray()).filter((q) =>
        q.type === 'daily' ? q.periodKey === dayKey : q.periodKey === weekKey,
      )
      const completedQuests: Quest[] = []
      let questXp = 0
      for (const q of activeQuests) {
        const { quest, justCompleted } = advanceQuest(q, stats)
        await db.nutritionQuests.put(quest)
        if (justCompleted) {
          completedQuests.push(quest)
          questXp += quest.rewardXp
        }
      }

      // ── Aggregate XP / level ──
      const fromLevel = levelFromXp(profile.totalXp)
      const newTotalDaysLogged = profile.totalDaysLogged + 1
      const newTotalDaysInTarget = profile.totalDaysInTarget + (a.inTarget ? 1 : 0)
      const xpBeforeAch = profile.totalXp + baseXp + questXp
      const levelBeforeAch = levelFromXp(xpBeforeAch)

      // ── Achievements ──
      const unlocked = new Set(
        (await db.nutritionAchievements.toArray()).filter((x) => x.unlockedAt !== null).map((x) => x.id),
      )
      const ctx: NutritionAchievementContext = {
        totalDaysLogged: newTotalDaysLogged,
        totalDaysInTarget: newTotalDaysInTarget,
        currentStreak: streakCurrent,
        longestStreak: streakLongest,
        level: levelBeforeAch,
        perfectDay: perfect,
        proteinHitToday: a.proteinHit,
        itemsToday: log.items.length,
      }
      const newAchievements = evaluateNutritionAchievements(ctx, unlocked)
      const achievementXp = newAchievements.reduce((n, x) => n + x.xpReward, 0)
      for (const x of newAchievements) await db.nutritionAchievements.put({ id: x.id, unlockedAt: now })

      const finalXp = xpBeforeAch + achievementXp
      const toLevel = levelFromXp(finalXp)
      const xpEarned = baseXp + questXp + achievementXp

      // ── Persist the closed day ──
      const closedLog: MealLog = { ...log, inTarget: a.inTarget, xpEarned, closedAt: now }
      await db.mealLogs.put(closedLog)

      // ── Persist the nutrition profile ──
      const loggedDays = profile.loggedDays.includes(date)
        ? profile.loggedDays
        : [...profile.loggedDays, date].sort()

      await db.nutritionProfile.put({
        ...profile,
        id: NUTRITION_PROFILE_ID,
        level: toLevel,
        totalXp: finalXp,
        currentStreak: streakCurrent,
        longestStreak: streakLongest,
        lastTargetDate,
        streakFreezes: freezes,
        loggedDays,
        totalDaysLogged: newTotalDaysLogged,
        totalDaysInTarget: newTotalDaysInTarget,
      })

      return {
        log: closedLog,
        alreadyLogged: false,
        baseXp,
        bonusXp: questXp + achievementXp,
        xpEarned,
        fromLevel,
        toLevel,
        leveledUp: toLevel > fromLevel,
        newAchievements,
        completedQuests,
        inTarget: a.inTarget,
        perfectDay: perfect,
        streak: streakCurrent,
        streakIncreased,
        freezeEarned,
      }
    },
  )
}
