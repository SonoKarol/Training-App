import Dexie, { type Table } from 'dexie'
import type {
  AchievementState,
  Exercise,
  Profile,
  Quest,
  Routine,
  Session,
} from '../types'

export class TrainDB extends Dexie {
  exercises!: Table<Exercise, string>
  routines!: Table<Routine, string>
  sessions!: Table<Session, string>
  profile!: Table<Profile, string>
  achievements!: Table<AchievementState, string>
  quests!: Table<Quest, string>

  constructor() {
    super('train-db')
    this.version(1).stores({
      exercises: 'id, name, muscleGroup, type',
      routines: 'id, name, updatedAt',
      sessions: 'id, routineId, startedAt, endedAt',
      achievements: 'id, unlockedAt',
      quests: 'id, type, periodKey, completed',
      profile: 'id',
    })
  }
}

export const db = new TrainDB()

export const PROFILE_ID = 'profile' as const
