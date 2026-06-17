import { describe, expect, it } from 'vitest'
import { est1rm, personalRecords } from '../records'
import type { Session } from '../../types'

function sessionWith(weight: number, reps: number, endedAt: number): Session {
  return {
    id: 'id-' + endedAt,
    routineId: null,
    routineName: 'Test',
    startedAt: endedAt - 3600000,
    endedAt,
    durationSec: 3600,
    totalVolume: weight * reps,
    totalSets: 1,
    totalReps: reps,
    xpEarned: 0,
    entries: [
      {
        exerciseId: 'panca',
        exerciseName: 'Panca',
        muscleGroup: 'Petto',
        type: 'reps',
        sets: [{ reps, weight, completed: true, xp: 0 }],
      },
    ],
  }
}

describe('est1rm (Epley)', () => {
  it('equals the weight at 0 useful reps boundary', () => {
    expect(est1rm(100, 0)).toBe(0) // no reps → no estimate
    expect(est1rm(0, 10)).toBe(0) // bodyweight → no 1RM
  })

  it('grows with reps', () => {
    expect(est1rm(100, 10)).toBeGreaterThan(est1rm(100, 5))
  })
})

describe('personalRecords', () => {
  it('tracks the best estimated 1RM across sessions', () => {
    const recs = personalRecords([
      sessionWith(80, 5, 1000), // 1rm ~ 93.3
      sessionWith(70, 12, 2000), // 1rm ~ 98 → new best
      sessionWith(100, 1, 3000), // 1rm = 103.3 → new best
    ])
    const r = recs.get('panca')!
    expect(r.bestWeight).toBe(100)
    expect(Math.round(r.best1rm)).toBe(103)
  })

  it('ignores uncompleted sets', () => {
    const s = sessionWith(120, 3, 1000)
    s.entries[0].sets[0].completed = false
    const recs = personalRecords([s])
    expect(recs.has('panca')).toBe(false)
  })

  it('keeps the heaviest weight even if not the best 1RM', () => {
    const recs = personalRecords([sessionWith(60, 20, 1000), sessionWith(120, 1, 2000)])
    const r = recs.get('panca')!
    expect(r.bestWeight).toBe(120)
  })
})
