import { motion } from 'framer-motion'
import { streakStatus } from '../game/streak'
import { todayKey } from '../lib/date'
import type { Profile } from '../types'
import { IconFlame } from './icons'

type StreakProfile = Pick<Profile, 'currentStreak' | 'lastWorkoutDate' | 'streakFreezes'>

export function StreakBadge({ profile, compact = false }: { profile: StreakProfile; compact?: boolean }) {
  const s = streakStatus(profile, todayKey())
  const active = s.current > 0
  const color = active ? 'var(--color-streak)' : 'var(--color-faint)'

  if (compact) {
    return (
      <div className="chip" style={{ color, borderColor: active ? 'color-mix(in srgb, var(--color-streak) 40%, transparent)' : undefined }}>
        <IconFlame width={14} height={14} />
        <span className="font-bold">{s.current}</span>
      </div>
    )
  }

  return (
    <div className="card flex items-center gap-3 px-3.5 py-3">
      <motion.div
        className="grid h-11 w-11 place-items-center rounded-xl"
        style={{ background: 'color-mix(in srgb, var(--color-streak) 16%, transparent)', color }}
        animate={active ? { scale: [1, 1.12, 1] } : {}}
        transition={{ repeat: Infinity, duration: 2.4 }}
      >
        <IconFlame width={22} height={22} />
      </motion.div>
      <div className="leading-tight">
        <div className="text-2xl font-black" style={{ color }}>
          {s.current}
          <span className="ml-1 text-sm font-medium text-muted">
            {s.current === 1 ? 'giorno' : 'giorni'}
          </span>
        </div>
        <div className="text-[11px] text-faint">
          {s.workedOutToday
            ? 'Streak al sicuro oggi ✓'
            : s.atRisk
              ? 'Allenati oggi per non perderla!'
              : active
                ? 'Streak attiva'
                : 'Inizia una nuova streak'}
        </div>
      </div>
    </div>
  )
}
