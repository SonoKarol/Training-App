import type { Profile } from '../types'
import { daysBetween } from '../lib/date'

export interface StreakInput {
  currentStreak: number
  longestStreak: number
  lastWorkoutDate: string | null
  streakFreezes: number
}

export interface StreakUpdate {
  currentStreak: number
  longestStreak: number
  lastWorkoutDate: string
  streakFreezes: number
  increased: boolean // streak grew (first workout of the day)
  usedFreeze: boolean // a freeze bridged a missed day
}

/**
 * Apply a workout completed on `today` to the streak state.
 *
 * Rules:
 *  - same day again → no change
 *  - consecutive day (gap 1) → +1
 *  - one day skipped (gap 2) with a freeze available → +1, consume freeze
 *  - otherwise → reset to 1
 */
export function applyWorkout(p: StreakInput, today: string): StreakUpdate {
  if (p.lastWorkoutDate === today) {
    return {
      currentStreak: p.currentStreak,
      longestStreak: p.longestStreak,
      lastWorkoutDate: today,
      streakFreezes: p.streakFreezes,
      increased: false,
      usedFreeze: false,
    }
  }

  let current: number
  let freezes = p.streakFreezes
  let usedFreeze = false

  if (p.lastWorkoutDate === null) {
    current = 1
  } else {
    const gap = daysBetween(p.lastWorkoutDate, today)
    if (gap <= 1) {
      current = p.currentStreak + 1
    } else if (gap === 2 && freezes > 0) {
      current = p.currentStreak + 1
      freezes -= 1
      usedFreeze = true
    } else {
      current = 1
    }
  }

  return {
    currentStreak: current,
    longestStreak: Math.max(p.longestStreak, current),
    lastWorkoutDate: today,
    streakFreezes: freezes,
    increased: true,
    usedFreeze,
  }
}

export interface StreakStatus {
  current: number // streak as it stands today (0 if broken)
  alive: boolean
  atRisk: boolean // alive but no workout yet today → train to keep it
  workedOutToday: boolean
}

/** Read-only view of the streak for display (does not mutate). */
export function streakStatus(p: Pick<Profile, 'currentStreak' | 'lastWorkoutDate' | 'streakFreezes'>, today: string): StreakStatus {
  if (!p.lastWorkoutDate) {
    return { current: 0, alive: false, atRisk: false, workedOutToday: false }
  }
  const gap = daysBetween(p.lastWorkoutDate, today)
  const workedOutToday = gap === 0
  const alive = gap <= 1 || (gap === 2 && p.streakFreezes > 0)
  return {
    current: alive ? p.currentStreak : 0,
    alive,
    atRisk: alive && !workedOutToday,
    workedOutToday,
  }
}
