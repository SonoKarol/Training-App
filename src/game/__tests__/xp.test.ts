import { describe, expect, it } from 'vitest'
import {
  levelFromXp,
  levelProgress,
  sessionBaseXp,
  totalXpForLevel,
  xpForLevel,
  xpForSet,
  XP,
} from '../xp'
import type { SessionEntry } from '../../types'

describe('level curve', () => {
  it('starts everyone at level 1', () => {
    expect(levelFromXp(0)).toBe(1)
    expect(levelFromXp(-50)).toBe(1)
    expect(totalXpForLevel(1)).toBe(0)
  })

  it('is strictly increasing per level', () => {
    for (let l = 1; l < 30; l++) {
      expect(xpForLevel(l + 1)).toBeGreaterThan(xpForLevel(l))
    }
  })

  it('levels up exactly at the cumulative threshold', () => {
    const need2 = totalXpForLevel(2)
    expect(levelFromXp(need2 - 1)).toBe(1)
    expect(levelFromXp(need2)).toBe(2)
  })

  it('handles a huge XP dump (multi level-up) without looping forever', () => {
    const level = levelFromXp(1_000_000)
    expect(level).toBeGreaterThan(20)
    // total XP for the reached level never exceeds the XP we have
    expect(totalXpForLevel(level)).toBeLessThanOrEqual(1_000_000)
    expect(totalXpForLevel(level + 1)).toBeGreaterThan(1_000_000)
  })
})

describe('levelProgress', () => {
  it('reports 0 progress right after a level up', () => {
    const p = levelProgress(totalXpForLevel(3))
    expect(p.level).toBe(3)
    expect(p.xpIntoLevel).toBe(0)
    expect(p.progress).toBe(0)
    expect(p.xpToNext).toBe(xpForLevel(3))
  })

  it('clamps progress to [0,1]', () => {
    const p = levelProgress(totalXpForLevel(2) + Math.floor(xpForLevel(2) / 2))
    expect(p.progress).toBeGreaterThan(0)
    expect(p.progress).toBeLessThanOrEqual(1)
  })
})

describe('xpForSet', () => {
  it('gives nothing for an uncompleted set', () => {
    expect(xpForSet({ reps: 10, weight: 50, completed: false }, 'reps')).toBe(0)
  })

  it('rewards weighted volume', () => {
    // 50kg x 10 = 500 volume → 500/60 = 8 → 12 + 8
    expect(xpForSet({ reps: 10, weight: 50, completed: true }, 'reps')).toBe(XP.perSet + 8)
  })

  it('rewards reps for bodyweight sets', () => {
    expect(xpForSet({ reps: 30, weight: 0, completed: true }, 'reps')).toBe(XP.perSet + 10)
  })

  it('rewards held time for time exercises', () => {
    expect(xpForSet({ reps: 0, weight: 0, time: 90, completed: true }, 'time')).toBe(XP.perSet + 3)
  })
})

describe('sessionBaseXp', () => {
  const entries: SessionEntry[] = [
    {
      exerciseId: 'squat',
      exerciseName: 'Squat',
      muscleGroup: 'Gambe',
      type: 'reps',
      sets: [
        { reps: 10, weight: 60, completed: true, xp: 0 },
        { reps: 10, weight: 60, completed: false, xp: 0 },
      ],
    },
  ]

  it('sums completed sets plus a completion bonus', () => {
    const oneSet = xpForSet({ reps: 10, weight: 60, completed: true }, 'reps')
    expect(sessionBaseXp(entries)).toBe(oneSet + XP.perSessionComplete)
  })

  it('gives zero for an empty/abandoned session', () => {
    expect(sessionBaseXp([])).toBe(0)
    expect(
      sessionBaseXp([
        { ...entries[0], sets: [{ reps: 10, weight: 60, completed: false, xp: 0 }] },
      ]),
    ).toBe(0)
  })
})
