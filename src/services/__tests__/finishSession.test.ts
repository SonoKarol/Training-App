// @vitest-environment node
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../db/dexie'
import { finishSession } from '../session'
import { generateDailyQuests } from '../../game/quests'
import { todayKey } from '../../lib/date'
import type { SessionDraft } from '../../types'

const NOON = new Date(2026, 5, 17, 12, 0, 0).getTime() // fixed daytime to avoid early/night specials

function draft(weight: number, reps: number, startedAt: number): SessionDraft {
  return {
    routineId: null,
    routineName: 'Test',
    startedAt,
    entries: [
      {
        exerciseId: 'panca',
        exerciseName: 'Panca',
        muscleGroup: 'Petto',
        type: 'reps',
        restSec: 90,
        targetReps: reps,
        targetWeight: weight,
        sets: Array.from({ length: 3 }, () => ({ reps, weight, completed: true })),
      },
    ],
  }
}

async function clearAll() {
  await Promise.all([
    db.sessions.clear(),
    db.profile.clear(),
    db.achievements.clear(),
    db.quests.clear(),
  ])
}

describe('finishSession (integration with fake-indexeddb)', () => {
  beforeEach(clearAll)

  it('persists the session and applies XP, streak, PR and first achievement', async () => {
    const result = await finishSession(draft(50, 10, NOON), NOON + 30 * 60_000)

    expect(result.xpEarned).toBeGreaterThan(0)
    expect(result.prs).toHaveLength(1) // first time → PR on panca
    expect(result.newAchievements.map((a) => a.id)).toContain('first-workout')
    expect(result.leveledUp).toBe(true)
    expect(result.streak).toBe(1)

    const saved = await db.sessions.toArray()
    expect(saved).toHaveLength(1)
    expect(saved[0].totalVolume).toBe(50 * 10 * 3)

    const profile = await db.profile.get('profile')
    expect(profile?.totalWorkouts).toBe(1)
    expect(profile?.totalVolume).toBe(1500)
    expect(profile?.currentStreak).toBe(1)
    expect(profile?.totalXp).toBe(result.xpEarned)
    expect(profile?.level).toBe(result.toLevel)

    const ach = await db.achievements.get('first-workout')
    expect(ach?.unlockedAt).not.toBeNull()
  })

  it('extends the streak and detects a heavier PR the next day', async () => {
    await finishSession(draft(50, 10, NOON), NOON + 30 * 60_000)
    const day2 = NOON + 24 * 3600_000
    const r2 = await finishSession(draft(60, 10, day2), day2 + 30 * 60_000)

    expect(r2.streak).toBe(2)
    expect(r2.streakIncreased).toBe(true)
    expect(r2.prs).toHaveLength(1) // 60kg beats 50kg estimate

    const profile = await db.profile.get('profile')
    expect(profile?.totalWorkouts).toBe(2)
    expect(profile?.currentStreak).toBe(2)
  })

  it('does not grow the streak for a second session on the same day', async () => {
    await finishSession(draft(50, 10, NOON), NOON + 30 * 60_000)
    const r2 = await finishSession(draft(40, 8, NOON + 60_000), NOON + 90 * 60_000)
    expect(r2.streak).toBe(1)
    expect(r2.streakIncreased).toBe(false)
  })

  it('advances and completes active quests, awarding their XP', async () => {
    const day = todayKey(new Date(NOON))
    // Seed a guaranteed "complete 1 session" daily quest for today.
    const quests = generateDailyQuests(day, NOON)
    const sessionQuest = { ...quests[0], metric: 'sessions' as const, goal: 1, progress: 0, completed: false, rewardXp: 60 }
    await db.quests.put(sessionQuest)

    const result = await finishSession(draft(50, 10, NOON), NOON + 30 * 60_000)
    expect(result.completedQuests.map((q) => q.id)).toContain(sessionQuest.id)

    const stored = await db.quests.get(sessionQuest.id)
    expect(stored?.completed).toBe(true)
  })

  it('throws when no sets were completed', async () => {
    const empty = draft(50, 10, NOON)
    empty.entries[0].sets.forEach((s) => (s.completed = false))
    await expect(finishSession(empty, NOON + 1000)).rejects.toThrow()
  })
})
