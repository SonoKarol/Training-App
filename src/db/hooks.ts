import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, PROFILE_ID } from './dexie'
import { ACHIEVEMENTS } from '../game/achievements'
import { personalRecords } from '../lib/records'
import { isoWeekKey, todayKey } from '../lib/date'
import type {
  AchievementView,
  Exercise,
  PersonalRecord,
  Profile,
  Quest,
  Routine,
  Session,
} from '../types'

export function useProfile(): Profile | undefined {
  return useLiveQuery(() => db.profile.get(PROFILE_ID), [])
}

export function useExercises(): Exercise[] | undefined {
  return useLiveQuery(() => db.exercises.orderBy('name').toArray(), [])
}

export function useExercisesById(): Record<string, Exercise> {
  const list = useExercises()
  return useMemo(() => Object.fromEntries((list ?? []).map((e) => [e.id, e])), [list])
}

export function useRoutines(): Routine[] | undefined {
  return useLiveQuery(() => db.routines.orderBy('updatedAt').reverse().toArray(), [])
}

export function useRoutine(id?: string): Routine | undefined {
  return useLiveQuery(() => (id ? db.routines.get(id) : undefined), [id])
}

export function useSessions(limit?: number): Session[] | undefined {
  return useLiveQuery(() => {
    const coll = db.sessions.orderBy('endedAt').reverse()
    return (limit ? coll.limit(limit) : coll).toArray()
  }, [limit])
}

export function useQuests(): Quest[] | undefined {
  const day = todayKey()
  const week = isoWeekKey()
  return useLiveQuery(async () => {
    const all = await db.quests.toArray()
    return all
      .filter((q) => (q.type === 'daily' ? q.periodKey === day : q.periodKey === week))
      .sort((a, b) => (a.type === b.type ? 0 : a.type === 'daily' ? -1 : 1))
  }, [day, week])
}

export function useAchievements(): AchievementView[] | undefined {
  return useLiveQuery(async () => {
    const states = await db.achievements.toArray()
    const byId = new Map(states.map((s) => [s.id, s.unlockedAt]))
    return ACHIEVEMENTS.map((a) => ({ ...a, unlockedAt: byId.get(a.id) ?? null }))
  }, [])
}

export function usePersonalRecords(): Map<string, PersonalRecord> | undefined {
  return useLiveQuery(async () => personalRecords(await db.sessions.toArray()), [])
}
