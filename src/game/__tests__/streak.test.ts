import { describe, expect, it } from 'vitest'
import { applyWorkout, streakStatus, type StreakInput } from '../streak'

const base: StreakInput = {
  currentStreak: 0,
  longestStreak: 0,
  lastWorkoutDate: null,
  streakFreezes: 0,
}

describe('applyWorkout', () => {
  it('starts a streak on the first ever workout', () => {
    const r = applyWorkout(base, '2026-06-17')
    expect(r.currentStreak).toBe(1)
    expect(r.longestStreak).toBe(1)
    expect(r.increased).toBe(true)
    expect(r.lastWorkoutDate).toBe('2026-06-17')
  })

  it('does not double-count two workouts on the same day', () => {
    const day1 = applyWorkout(base, '2026-06-17')
    const again = applyWorkout(day1, '2026-06-17')
    expect(again.currentStreak).toBe(1)
    expect(again.increased).toBe(false)
  })

  it('increments on consecutive days', () => {
    let s: StreakInput = { ...base }
    s = applyWorkout(s, '2026-06-15')
    s = applyWorkout(s, '2026-06-16')
    s = applyWorkout(s, '2026-06-17')
    expect(s.currentStreak).toBe(3)
    expect(s.longestStreak).toBe(3)
  })

  it('resets when a day is missed without a freeze', () => {
    const prev: StreakInput = {
      currentStreak: 5,
      longestStreak: 5,
      lastWorkoutDate: '2026-06-14',
      streakFreezes: 0,
    }
    const r = applyWorkout(prev, '2026-06-17') // 3-day gap
    expect(r.currentStreak).toBe(1)
    expect(r.longestStreak).toBe(5) // longest preserved
  })

  it('uses a freeze to bridge a single missed day', () => {
    const prev: StreakInput = {
      currentStreak: 5,
      longestStreak: 5,
      lastWorkoutDate: '2026-06-15',
      streakFreezes: 1,
    }
    const r = applyWorkout(prev, '2026-06-17') // gap of 2 → one day skipped
    expect(r.currentStreak).toBe(6)
    expect(r.usedFreeze).toBe(true)
    expect(r.streakFreezes).toBe(0)
  })

  it('cannot use a freeze across two missed days', () => {
    const prev: StreakInput = {
      currentStreak: 5,
      longestStreak: 5,
      lastWorkoutDate: '2026-06-14',
      streakFreezes: 1,
    }
    const r = applyWorkout(prev, '2026-06-17') // gap of 3
    expect(r.currentStreak).toBe(1)
    expect(r.usedFreeze).toBe(false)
    expect(r.streakFreezes).toBe(1) // freeze untouched
  })
})

describe('streakStatus', () => {
  it('is broken with no history', () => {
    const s = streakStatus({ currentStreak: 0, lastWorkoutDate: null, streakFreezes: 0 }, '2026-06-17')
    expect(s).toMatchObject({ current: 0, alive: false, atRisk: false, workedOutToday: false })
  })

  it('is satisfied after working out today', () => {
    const s = streakStatus({ currentStreak: 4, lastWorkoutDate: '2026-06-17', streakFreezes: 0 }, '2026-06-17')
    expect(s).toMatchObject({ current: 4, alive: true, atRisk: false, workedOutToday: true })
  })

  it('is at risk when yesterday was the last workout', () => {
    const s = streakStatus({ currentStreak: 4, lastWorkoutDate: '2026-06-16', streakFreezes: 0 }, '2026-06-17')
    expect(s).toMatchObject({ current: 4, alive: true, atRisk: true, workedOutToday: false })
  })

  it('counts as broken after two idle days with no freeze', () => {
    const s = streakStatus({ currentStreak: 4, lastWorkoutDate: '2026-06-14', streakFreezes: 0 }, '2026-06-17')
    expect(s.alive).toBe(false)
    expect(s.current).toBe(0)
  })

  it('stays alive on a 2-day gap if a freeze is banked', () => {
    const s = streakStatus({ currentStreak: 4, lastWorkoutDate: '2026-06-15', streakFreezes: 1 }, '2026-06-17')
    expect(s.alive).toBe(true)
    expect(s.atRisk).toBe(true)
  })
})
