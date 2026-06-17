import type { PersonalRecord, Session } from '../types'

/** Epley estimated 1-rep-max. Bodyweight sets (weight 0) don't produce a 1RM. */
export function est1rm(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0
  return weight * (1 + reps / 30)
}

/** Aggregate best lifts per exercise across the given sessions. */
export function personalRecords(sessions: Session[]): Map<string, PersonalRecord> {
  const map = new Map<string, PersonalRecord>()

  for (const session of sessions) {
    for (const entry of session.entries) {
      // Per-session volume for this exercise (for the bestVolume record).
      let sessionVolume = 0

      for (const set of entry.sets) {
        if (!set.completed) continue
        const setVolume = set.weight > 0 ? set.weight * set.reps : 0
        sessionVolume += setVolume
        const oneRm = est1rm(set.weight, set.reps)

        const rec = map.get(entry.exerciseId)
        if (!rec) {
          map.set(entry.exerciseId, {
            exerciseId: entry.exerciseId,
            exerciseName: entry.exerciseName,
            bestWeight: set.weight,
            bestReps: set.reps,
            best1rm: oneRm,
            bestVolume: setVolume,
            bestSetVolume: setVolume,
            updatedAt: session.endedAt,
          })
        } else {
          if (oneRm > rec.best1rm) {
            rec.best1rm = oneRm
            rec.bestWeight = set.weight
            rec.bestReps = set.reps
            rec.updatedAt = session.endedAt
          } else if (set.weight > rec.bestWeight) {
            rec.bestWeight = set.weight
          }
          if (setVolume > rec.bestSetVolume) rec.bestSetVolume = setVolume
          rec.exerciseName = entry.exerciseName
        }
      }

      const rec = map.get(entry.exerciseId)
      if (rec && sessionVolume > rec.bestVolume) rec.bestVolume = sessionVolume
    }
  }

  return map
}
