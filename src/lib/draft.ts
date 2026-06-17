import type { DraftEntry, DraftSet, Exercise, Routine, SessionDraft } from '../types'

export function newSet(from?: Partial<DraftSet>, fallback?: { reps: number; weight: number; time?: number }): DraftSet {
  return {
    reps: from?.reps ?? fallback?.reps ?? 10,
    weight: from?.weight ?? fallback?.weight ?? 0,
    time: from?.time ?? fallback?.time,
    completed: false,
  }
}

export function entryFromExercise(ex: Exercise): DraftEntry {
  return {
    exerciseId: ex.id,
    exerciseName: ex.name,
    muscleGroup: ex.muscleGroup,
    type: ex.type,
    restSec: 90,
    targetReps: ex.type === 'time' ? 0 : 10,
    targetWeight: 0,
    targetTime: ex.type === 'time' ? 40 : undefined,
    sets: [newSet(undefined, { reps: ex.type === 'time' ? 0 : 10, weight: 0, time: ex.type === 'time' ? 40 : undefined })],
  }
}

export function draftFromRoutine(routine: Routine, byId: Record<string, Exercise>, now: number): SessionDraft {
  const entries: DraftEntry[] = [...routine.exercises]
    .sort((a, b) => a.order - b.order)
    .map((re) => {
      const ex = byId[re.exerciseId]
      const type = ex?.type ?? 'reps'
      const sets: DraftSet[] = Array.from({ length: Math.max(1, re.sets) }, () => ({
        reps: re.targetReps,
        weight: re.targetWeight,
        time: re.targetTime,
        completed: false,
      }))
      return {
        exerciseId: re.exerciseId,
        exerciseName: ex?.name ?? 'Esercizio',
        muscleGroup: ex?.muscleGroup ?? 'Full Body',
        type,
        restSec: re.restSec,
        targetReps: re.targetReps,
        targetWeight: re.targetWeight,
        targetTime: re.targetTime,
        sets,
      }
    })

  return {
    routineId: routine.id,
    routineName: routine.name,
    startedAt: now,
    entries,
  }
}
