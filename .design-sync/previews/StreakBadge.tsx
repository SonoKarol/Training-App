// StreakBadge — the daily-streak flame. Derives its status from a StreakProfile
// (currentStreak / lastWorkoutDate / streakFreezes) against today's date, so we
// build live date keys (local YYYY-MM-DD, matching the app's dateKey()).
import { StreakBadge } from 'train'

const key = (offset = 0) => {
  const d = new Date()
  d.setDate(d.getDate() - offset)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function ActiveToday() {
  return (
    <div style={{ maxWidth: 300 }}>
      <StreakBadge profile={{ currentStreak: 12, lastWorkoutDate: key(0), streakFreezes: 1 }} />
    </div>
  )
}

export function AtRisk() {
  return (
    <div style={{ maxWidth: 300 }}>
      <StreakBadge profile={{ currentStreak: 7, lastWorkoutDate: key(1), streakFreezes: 0 }} />
    </div>
  )
}

export function Compact() {
  return <StreakBadge profile={{ currentStreak: 23, lastWorkoutDate: key(0), streakFreezes: 2 }} compact />
}
