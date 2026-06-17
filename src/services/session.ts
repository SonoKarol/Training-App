import { db, PROFILE_ID } from '../db/dexie'
import { getProfile } from '../db/bootstrap'
import { evaluateAchievements, type AchievementContext } from '../game/achievements'
import { advanceQuest, sessionStats } from '../game/quests'
import { computeStats } from '../game/stats'
import { applyWorkout } from '../game/streak'
import { levelFromXp, sessionBaseXp, XP, xpForSet } from '../game/xp'
import { est1rm, personalRecords } from '../lib/records'
import { isoWeekKey, todayKey } from '../lib/date'
import { uid } from '../lib/id'
import type {
  PrEvent,
  Session,
  SessionDraft,
  SessionEntry,
  SessionResult,
} from '../types'

const FREEZE_CAP = 3

/** Build the persisted SessionEntry list, keeping only completed sets. */
function buildEntries(draft: SessionDraft): SessionEntry[] {
  return draft.entries
    .map((e) => ({
      exerciseId: e.exerciseId,
      exerciseName: e.exerciseName,
      muscleGroup: e.muscleGroup,
      type: e.type,
      sets: e.sets
        .filter((s) => s.completed)
        .map((s) => ({
          reps: s.reps,
          weight: s.weight,
          time: s.time,
          completed: true,
          xp: xpForSet(s, e.type),
        })),
    }))
    .filter((e) => e.sets.length > 0)
}

/** True if this session sets at least one completed set. */
export function hasCompletedSets(draft: SessionDraft): boolean {
  return draft.entries.some((e) => e.sets.some((s) => s.completed))
}

/**
 * Persist a finished workout and apply every gamification consequence
 * (XP, level, streak, PRs, quests, achievements, stats) inside one
 * transaction. Returns the events needed to drive the celebration UI.
 */
export async function finishSession(draft: SessionDraft, now: number = Date.now()): Promise<SessionResult> {
  const entries = buildEntries(draft)
  if (entries.length === 0) {
    throw new Error('Nessuna serie completata: impossibile salvare la sessione.')
  }

  const totalSets = entries.reduce((n, e) => n + e.sets.length, 0)
  const totalReps = entries.reduce((n, e) => n + e.sets.reduce((r, s) => r + s.reps, 0), 0)
  const totalVolume = entries.reduce(
    (v, e) => v + e.sets.reduce((s, set) => s + (set.weight > 0 ? set.weight * set.reps : 0), 0),
    0,
  )
  const durationSec = Math.max(0, Math.round((now - draft.startedAt) / 1000))

  const baseXp = sessionBaseXp(entries)

  return db.transaction('rw', db.sessions, db.profile, db.achievements, db.quests, async () => {
    const profile = await getProfile()

    // ── Personal records (compare against everything logged before now) ──
    const priorSessions = await db.sessions.toArray()
    const prior = personalRecords(priorSessions)
    const prs: PrEvent[] = []
    for (const entry of entries) {
      let best: { weight: number; reps: number; e1: number } | null = null
      for (const s of entry.sets) {
        const e1 = est1rm(s.weight, s.reps)
        if (e1 > 0 && (!best || e1 > best.e1)) best = { weight: s.weight, reps: s.reps, e1 }
      }
      if (!best) continue
      const previousBest = prior.get(entry.exerciseId)?.best1rm ?? 0
      if (best.e1 > previousBest + 1e-6) {
        prs.push({
          exerciseId: entry.exerciseId,
          exerciseName: entry.exerciseName,
          weight: best.weight,
          reps: best.reps,
          est1rm: best.e1,
          previousBest,
        })
      }
    }
    const prBonus = prs.length * XP.prBonus

    // ── Streak ──
    const today = todayKey(new Date(now))
    const streak = applyWorkout(profile, today)
    let freezeEarned = false
    let freezes = streak.streakFreezes
    if (streak.increased && streak.currentStreak > 0 && streak.currentStreak % 7 === 0 && freezes < FREEZE_CAP) {
      freezes += 1
      freezeEarned = true
    }

    // ── Quests ──
    const stats = sessionStats(entries, durationSec)
    const dayKey = today
    const weekKey = isoWeekKey(new Date(now))
    const activeQuests = (await db.quests.toArray()).filter(
      (q) => (q.type === 'daily' ? q.periodKey === dayKey : q.periodKey === weekKey),
    )
    const completedQuests = []
    let questXp = 0
    for (const q of activeQuests) {
      const { quest, justCompleted } = advanceQuest(q, stats)
      await db.quests.put(quest)
      if (justCompleted) {
        completedQuests.push(quest)
        questXp += quest.rewardXp
      }
    }

    // ── Aggregate XP / level ──
    const fromLevel = levelFromXp(profile.totalXp)
    const newTotalWorkouts = profile.totalWorkouts + 1
    const newTotalVolume = profile.totalVolume + totalVolume
    const xpBeforeAchievements = profile.totalXp + baseXp + prBonus + questXp
    const levelBeforeAch = levelFromXp(xpBeforeAchievements)

    // ── Achievements ──
    const unlocked = new Set(
      (await db.achievements.toArray()).filter((a) => a.unlockedAt !== null).map((a) => a.id),
    )
    const ctx: AchievementContext = {
      totalWorkouts: newTotalWorkouts,
      totalVolume: newTotalVolume,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      level: levelBeforeAch,
      prCountThisSession: prs.length,
      sessionVolume: totalVolume,
      sessionDurationSec: durationSec,
      distinctMuscleGroups: new Set(entries.map((e) => e.muscleGroup)).size,
      distinctExercises: entries.length,
      startHour: new Date(draft.startedAt).getHours(),
    }
    const newAchievements = evaluateAchievements(ctx, unlocked)
    const achievementXp = newAchievements.reduce((n, a) => n + a.xpReward, 0)
    for (const a of newAchievements) await db.achievements.put({ id: a.id, unlockedAt: now })

    const finalXp = xpBeforeAchievements + achievementXp
    const toLevel = levelFromXp(finalXp)
    const xpEarned = baseXp + prBonus + questXp + achievementXp

    // ── Persist the session ──
    const session: Session = {
      id: uid(),
      routineId: draft.routineId,
      routineName: draft.routineName,
      startedAt: draft.startedAt,
      endedAt: now,
      durationSec,
      entries,
      totalVolume,
      totalSets,
      totalReps,
      xpEarned,
    }
    await db.sessions.add(session)

    // ── Persist the profile ──
    const workoutDays = profile.workoutDays.includes(today)
      ? profile.workoutDays
      : [...profile.workoutDays, today].sort()

    await db.profile.put({
      ...profile,
      id: PROFILE_ID,
      totalXp: finalXp,
      level: toLevel,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastWorkoutDate: streak.lastWorkoutDate,
      streakFreezes: freezes,
      workoutDays,
      totalWorkouts: newTotalWorkouts,
      totalVolume: newTotalVolume,
      stats: computeStats({
        totalVolume: newTotalVolume,
        totalWorkouts: newTotalWorkouts,
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
      }),
    })

    return {
      session,
      baseXp,
      bonusXp: prBonus + questXp + achievementXp,
      xpEarned,
      fromLevel,
      toLevel,
      leveledUp: toLevel > fromLevel,
      newAchievements,
      completedQuests,
      prs,
      streak: streak.currentStreak,
      streakIncreased: streak.increased,
      freezeEarned,
    }
  })
}
