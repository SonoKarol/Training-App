import { motion } from 'framer-motion'
import type { Quest } from '../types'

export function QuestCard({ quest }: { quest: Quest }) {
  const pct = Math.min(100, Math.round((quest.progress / quest.goal) * 100))
  const done = quest.completed

  return (
    <div
      className={`card relative overflow-hidden px-3.5 py-3 ${done ? 'opacity-80' : ''}`}
      style={done ? { borderColor: 'color-mix(in srgb, var(--color-success) 50%, transparent)' } : undefined}
    >
      <div className="flex items-center gap-3">
        <div
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl"
          style={{ background: done ? 'color-mix(in srgb, var(--color-success) 18%, transparent)' : 'rgba(255,255,255,0.05)' }}
        >
          {done ? '✓' : quest.icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold">{quest.title}</span>
            <span className="chip shrink-0 text-xp" style={{ borderColor: 'color-mix(in srgb, var(--color-xp) 35%, transparent)' }}>
              +{quest.rewardXp} XP
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/8">
            <motion.div
              className="h-full rounded-full"
              style={{ background: done ? 'var(--color-success)' : 'linear-gradient(90deg,var(--color-accent),var(--color-accent-2))' }}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-faint">
            <span>{quest.description}</span>
            <span className="tabular-nums">
              {Math.min(quest.progress, quest.goal)}/{quest.goal}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
