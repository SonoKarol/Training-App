import { db } from '../db/dexie'
import type {
  AchievementState,
  Exercise,
  Profile,
  Quest,
  Routine,
  Session,
} from '../types'

export interface Backup {
  app: 'train'
  version: 1
  exportedAt: number
  profile: Profile | undefined
  exercises: Exercise[]
  routines: Routine[]
  sessions: Session[]
  achievements: AchievementState[]
  quests: Quest[]
}

export async function exportData(): Promise<Backup> {
  const [profile, exercises, routines, sessions, achievements, quests] = await Promise.all([
    db.profile.get('profile'),
    db.exercises.toArray(),
    db.routines.toArray(),
    db.sessions.toArray(),
    db.achievements.toArray(),
    db.quests.toArray(),
  ])
  return {
    app: 'train',
    version: 1,
    exportedAt: Date.now(),
    profile,
    exercises,
    routines,
    sessions,
    achievements,
    quests,
  }
}

export function downloadBackup(backup: Backup): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const stamp = new Date(backup.exportedAt).toISOString().slice(0, 10)
  a.href = url
  a.download = `train-backup-${stamp}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function isBackup(x: unknown): x is Backup {
  return !!x && typeof x === 'object' && (x as Backup).app === 'train' && (x as Backup).version === 1
}

/** Replace all local data with the backup contents. Caller should reload after. */
export async function importData(raw: unknown): Promise<void> {
  if (!isBackup(raw)) {
    throw new Error('File di backup non valido.')
  }
  await db.transaction(
    'rw',
    [db.profile, db.exercises, db.routines, db.sessions, db.achievements, db.quests],
    async () => {
      await Promise.all([
        db.profile.clear(),
        db.exercises.clear(),
        db.routines.clear(),
        db.sessions.clear(),
        db.achievements.clear(),
        db.quests.clear(),
      ])
      if (raw.profile) await db.profile.put(raw.profile)
      await db.exercises.bulkPut(raw.exercises ?? [])
      await db.routines.bulkPut(raw.routines ?? [])
      await db.sessions.bulkPut(raw.sessions ?? [])
      await db.achievements.bulkPut(raw.achievements ?? [])
      await db.quests.bulkPut(raw.quests ?? [])
    },
  )
}

/** Wipe everything. Caller should reload so the DB re-seeds defaults. */
export async function resetData(): Promise<void> {
  await Promise.all([
    db.profile.clear(),
    db.routines.clear(),
    db.sessions.clear(),
    db.achievements.clear(),
    db.quests.clear(),
    db.exercises.clear(),
  ])
}
