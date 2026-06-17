import type { CharacterStats } from '../types'

export interface StatsInput {
  totalVolume: number
  totalWorkouts: number
  currentStreak: number
  longestStreak: number
}

/**
 * Character stats derived from real activity. Purely cosmetic but monotonic:
 * they only ever grow as the player trains more.
 */
export function computeStats(i: StatsInput): CharacterStats {
  return {
    strength: Math.round(i.totalVolume / 750),
    endurance: Math.round(i.totalVolume / 1500 + i.totalWorkouts * 1.5),
    consistency: Math.round(i.longestStreak * 3 + i.currentStreak * 2 + i.totalWorkouts),
  }
}
