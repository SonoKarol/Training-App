import { describe, expect, it } from 'vitest'
import { ACHIEVEMENTS, evaluateAchievements, type AchievementContext } from '../achievements'

const ctx = (over: Partial<AchievementContext> = {}): AchievementContext => ({
  totalWorkouts: 0,
  totalVolume: 0,
  currentStreak: 0,
  longestStreak: 0,
  level: 1,
  prCountThisSession: 0,
  sessionVolume: 0,
  sessionDurationSec: 0,
  distinctMuscleGroups: 0,
  distinctExercises: 0,
  startHour: 12,
  ...over,
})

describe('achievement definitions', () => {
  it('has unique ids', () => {
    const ids = ACHIEVEMENTS.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('evaluateAchievements', () => {
  it('unlocks the first-workout milestone after one session', () => {
    const got = evaluateAchievements(ctx({ totalWorkouts: 1 }), new Set())
    expect(got.map((a) => a.id)).toContain('first-workout')
  })

  it('does not re-award an already unlocked achievement', () => {
    const got = evaluateAchievements(ctx({ totalWorkouts: 1 }), new Set(['first-workout']))
    expect(got.map((a) => a.id)).not.toContain('first-workout')
  })

  it('can unlock several achievements at once', () => {
    const got = evaluateAchievements(
      ctx({ totalWorkouts: 10, currentStreak: 7, level: 5, totalVolume: 1200 }),
      new Set(),
    )
    const ids = got.map((a) => a.id)
    expect(ids).toEqual(expect.arrayContaining(['first-workout', 'workouts-10', 'streak-7', 'level-5', 'volume-1t']))
  })

  it('respects time-of-day specials', () => {
    expect(evaluateAchievements(ctx({ startHour: 5 }), new Set()).map((a) => a.id)).toContain('early-bird')
    expect(evaluateAchievements(ctx({ startHour: 23 }), new Set()).map((a) => a.id)).toContain('night-owl')
    expect(evaluateAchievements(ctx({ startHour: 12 }), new Set()).map((a) => a.id)).not.toContain('early-bird')
  })

  it('awards pr-machine only for 3+ PRs in one session', () => {
    expect(evaluateAchievements(ctx({ prCountThisSession: 2 }), new Set()).map((a) => a.id)).not.toContain('pr-machine')
    expect(evaluateAchievements(ctx({ prCountThisSession: 3 }), new Set()).map((a) => a.id)).toContain('pr-machine')
  })
})
