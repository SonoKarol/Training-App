import type { ExerciseType, SessionEntry, SessionSet } from '../types'

// ── Tunable economy ──────────────────────────────────────────────────────────
export const XP = {
  perSet: 12, // flat reward for completing any set
  perSessionComplete: 40, // finishing a (non-empty) workout
  volumeDivisor: 60, // +1 XP per 60 kg of (weight × reps)
  repDivisor: 3, // bodyweight: +1 XP per 3 reps
  timeDivisor: 30, // +1 XP per 30 s held / worked
  prBonus: 60, // each personal record beaten
} as const

// Level curve: XP to advance FROM `level` to `level + 1`.
const BASE = 80
const GROWTH = 1.4

/** XP required to go from `level` → `level + 1`. */
export function xpForLevel(level: number): number {
  return Math.round(BASE * Math.pow(Math.max(1, level), GROWTH))
}

/** Cumulative XP needed to *reach* `level` (level 1 = 0). */
export function totalXpForLevel(level: number): number {
  let sum = 0
  for (let l = 1; l < level; l++) sum += xpForLevel(l)
  return sum
}

export function levelFromXp(totalXp: number): number {
  if (totalXp <= 0) return 1
  let level = 1
  while (totalXp >= totalXpForLevel(level + 1)) level++
  return level
}

export interface LevelProgress {
  level: number
  totalXp: number
  xpIntoLevel: number
  xpForThisLevel: number
  xpToNext: number
  progress: number // 0..1
}

export function levelProgress(totalXp: number): LevelProgress {
  const level = levelFromXp(totalXp)
  const floor = totalXpForLevel(level)
  const need = xpForLevel(level)
  const into = totalXp - floor
  return {
    level,
    totalXp,
    xpIntoLevel: into,
    xpForThisLevel: need,
    xpToNext: Math.max(0, need - into),
    progress: need > 0 ? Math.min(1, into / need) : 0,
  }
}

/** XP for a single completed set. Returns 0 for skipped sets. */
export function xpForSet(set: Pick<SessionSet, 'reps' | 'weight' | 'time' | 'completed'>, type: ExerciseType): number {
  if (!set.completed) return 0
  let xp = XP.perSet
  if (type === 'time') {
    xp += Math.floor((set.time ?? 0) / XP.timeDivisor)
  } else if (set.weight > 0) {
    xp += Math.floor((set.weight * set.reps) / XP.volumeDivisor)
  } else {
    xp += Math.floor(set.reps / XP.repDivisor)
  }
  return xp
}

/** Base XP for an entire session (sets + completion bonus, no meta bonuses). */
export function sessionBaseXp(entries: SessionEntry[]): number {
  let xp = 0
  for (const entry of entries) {
    for (const set of entry.sets) xp += xpForSet(set, entry.type)
  }
  return xp > 0 ? xp + XP.perSessionComplete : 0
}
