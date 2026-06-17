import { describe, expect, it } from 'vitest'
import {
  advanceQuest,
  generateDailyQuests,
  generateWeeklyQuests,
  sessionStats,
} from '../quests'
import type { SessionEntry } from '../../types'

describe('quest generation', () => {
  it('is deterministic for a given day', () => {
    const a = generateDailyQuests('2026-06-17', 0)
    const b = generateDailyQuests('2026-06-17', 0)
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id))
  })

  it('generates 3 distinct daily quests', () => {
    const q = generateDailyQuests('2026-06-17', 0)
    expect(q).toHaveLength(3)
    expect(new Set(q.map((x) => x.id)).size).toBe(3)
    expect(q.every((x) => x.type === 'daily' && x.periodKey === '2026-06-17')).toBe(true)
  })

  it('generates 2 weekly quests', () => {
    const q = generateWeeklyQuests('2026-W25', 0)
    expect(q).toHaveLength(2)
    expect(q.every((x) => x.type === 'weekly')).toBe(true)
  })

  it('differs across days', () => {
    const a = generateDailyQuests('2026-06-17', 0).map((q) => q.id.split(':').pop())
    const b = generateDailyQuests('2026-06-20', 0).map((q) => q.id.split(':').pop())
    expect(a).not.toEqual(b)
  })
})

describe('sessionStats', () => {
  const entries: SessionEntry[] = [
    {
      exerciseId: 'squat',
      exerciseName: 'Squat',
      muscleGroup: 'Gambe',
      type: 'reps',
      sets: [
        { reps: 10, weight: 60, completed: true, xp: 0 },
        { reps: 8, weight: 60, completed: true, xp: 0 },
        { reps: 8, weight: 60, completed: false, xp: 0 },
      ],
    },
    {
      exerciseId: 'plank',
      exerciseName: 'Plank',
      muscleGroup: 'Core',
      type: 'time',
      sets: [{ reps: 0, weight: 0, time: 60, completed: true, xp: 0 }],
    },
  ]

  it('aggregates only completed sets', () => {
    const s = sessionStats(entries, 1800)
    expect(s.sessions).toBe(1)
    expect(s.sets).toBe(3) // 2 squat + 1 plank
    expect(s.reps).toBe(18)
    expect(s.volume).toBe(60 * 10 + 60 * 8) // bodyweight plank adds 0
    expect(s.exercises).toBe(2)
    expect(s.duration).toBe(1800)
  })

  it('reports zero sessions when nothing was completed', () => {
    const none = sessionStats(
      [{ ...entries[0], sets: [{ reps: 5, weight: 50, completed: false, xp: 0 }] }],
      900,
    )
    expect(none.sessions).toBe(0)
    expect(none.exercises).toBe(0)
  })
})

describe('advanceQuest', () => {
  const quest = generateDailyQuests('2026-06-17', 0).find((q) => q.metric === 'sets')!

  it('caps progress at the goal and flags completion once', () => {
    const stats = sessionStats(
      [
        {
          exerciseId: 'x',
          exerciseName: 'X',
          muscleGroup: 'Petto',
          type: 'reps',
          sets: Array.from({ length: 30 }, () => ({ reps: 5, weight: 20, completed: true, xp: 0 })),
        },
      ],
      600,
    )
    const r = advanceQuest(quest, stats)
    expect(r.quest.progress).toBe(quest.goal)
    expect(r.quest.completed).toBe(true)
    expect(r.justCompleted).toBe(true)

    // applying again must not re-complete
    const again = advanceQuest(r.quest, stats)
    expect(again.justCompleted).toBe(false)
  })

  it('accumulates without completing when below goal', () => {
    const sessions = sessionStats(
      [
        {
          exerciseId: 'x',
          exerciseName: 'X',
          muscleGroup: 'Petto',
          type: 'reps',
          sets: [{ reps: 5, weight: 20, completed: true, xp: 0 }],
        },
      ],
      120,
    )
    const r = advanceQuest(quest, sessions)
    expect(r.quest.progress).toBe(1)
    expect(r.quest.completed).toBe(false)
    expect(r.justCompleted).toBe(false)
  })
})
