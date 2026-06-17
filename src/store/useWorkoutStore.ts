import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DraftEntry, DraftSet, Exercise, Routine, SessionDraft } from '../types'
import { draftFromRoutine, entryFromExercise, newSet } from '../lib/draft'

interface WorkoutState {
  active: boolean
  routineId: string | null
  routineName: string
  startedAt: number | null
  entries: DraftEntry[]
  currentIndex: number
  restEndsAt: number | null
  restTotal: number

  startRoutine: (routine: Routine, byId: Record<string, Exercise>) => void
  startEmpty: () => void
  setCurrent: (i: number) => void
  toggleSet: (entryIdx: number, setIdx: number) => void
  updateSet: (entryIdx: number, setIdx: number, patch: Partial<DraftSet>) => void
  addSet: (entryIdx: number) => void
  removeSet: (entryIdx: number, setIdx: number) => void
  addExercise: (ex: Exercise) => void
  removeEntry: (entryIdx: number) => void
  startRest: (sec: number) => void
  adjustRest: (delta: number) => void
  stopRest: () => void
  cancel: () => void
  draft: () => SessionDraft
}

const initial = {
  active: false,
  routineId: null as string | null,
  routineName: '',
  startedAt: null as number | null,
  entries: [] as DraftEntry[],
  currentIndex: 0,
  restEndsAt: null as number | null,
  restTotal: 0,
}

function mutateEntries(entries: DraftEntry[], idx: number, fn: (e: DraftEntry) => DraftEntry): DraftEntry[] {
  return entries.map((e, i) => (i === idx ? fn(e) : e))
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      ...initial,

      startRoutine: (routine, byId) => {
        const d = draftFromRoutine(routine, byId, Date.now())
        set({
          active: true,
          routineId: d.routineId,
          routineName: d.routineName,
          startedAt: d.startedAt,
          entries: d.entries,
          currentIndex: 0,
          restEndsAt: null,
          restTotal: 0,
        })
      },

      startEmpty: () => {
        set({
          ...initial,
          active: true,
          routineName: 'Allenamento libero',
          startedAt: Date.now(),
        })
      },

      setCurrent: (i) => set({ currentIndex: i }),

      toggleSet: (entryIdx, setIdx) =>
        set((state) => {
          let shouldRest = false
          let restSec = 0
          const entries = mutateEntries(state.entries, entryIdx, (e) => {
            const sets = e.sets.map((s, i) => {
              if (i !== setIdx) return s
              const completed = !s.completed
              if (completed) {
                shouldRest = true
                restSec = e.restSec
              }
              return { ...s, completed }
            })
            return { ...e, sets }
          })
          if (shouldRest && restSec > 0) {
            return { entries, restEndsAt: Date.now() + restSec * 1000, restTotal: restSec }
          }
          return { entries }
        }),

      updateSet: (entryIdx, setIdx, patch) =>
        set((state) => ({
          entries: mutateEntries(state.entries, entryIdx, (e) => ({
            ...e,
            sets: e.sets.map((s, i) => (i === setIdx ? { ...s, ...patch } : s)),
          })),
        })),

      addSet: (entryIdx) =>
        set((state) => ({
          entries: mutateEntries(state.entries, entryIdx, (e) => {
            const last = e.sets[e.sets.length - 1]
            return { ...e, sets: [...e.sets, newSet(last, { reps: e.targetReps, weight: e.targetWeight, time: e.targetTime })] }
          }),
        })),

      removeSet: (entryIdx, setIdx) =>
        set((state) => ({
          entries: mutateEntries(state.entries, entryIdx, (e) => ({
            ...e,
            sets: e.sets.length > 1 ? e.sets.filter((_, i) => i !== setIdx) : e.sets,
          })),
        })),

      addExercise: (ex) =>
        set((state) => ({
          entries: [...state.entries, entryFromExercise(ex)],
          currentIndex: state.entries.length,
        })),

      removeEntry: (entryIdx) =>
        set((state) => {
          const entries = state.entries.filter((_, i) => i !== entryIdx)
          return { entries, currentIndex: Math.max(0, Math.min(state.currentIndex, entries.length - 1)) }
        }),

      startRest: (sec) => set({ restEndsAt: Date.now() + sec * 1000, restTotal: sec }),
      adjustRest: (delta) =>
        set((state) => {
          if (!state.restEndsAt) return {}
          const ends = Math.max(Date.now(), state.restEndsAt + delta * 1000)
          return { restEndsAt: ends, restTotal: Math.max(1, state.restTotal + delta) }
        }),
      stopRest: () => set({ restEndsAt: null, restTotal: 0 }),

      cancel: () => set({ ...initial }),

      draft: () => {
        const s = get()
        return {
          routineId: s.routineId,
          routineName: s.routineName,
          startedAt: s.startedAt ?? Date.now(),
          entries: s.entries,
        }
      },
    }),
    {
      name: 'train-active-session',
      partialize: (s) => ({
        active: s.active,
        routineId: s.routineId,
        routineName: s.routineName,
        startedAt: s.startedAt,
        entries: s.entries,
        currentIndex: s.currentIndex,
        restEndsAt: s.restEndsAt,
        restTotal: s.restTotal,
      }),
    },
  ),
)
