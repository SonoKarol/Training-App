import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useAchievements, useNutritionAchievements } from '../db/hooks'
import { PageHeader } from '../components/PageHeader'
import { formatDateShort } from '../lib/date'
import type { AchievementCategory, AchievementView, Tier } from '../types'

const TIER_COLOR: Record<Tier, string> = {
  bronze: 'var(--color-bronze)',
  silver: 'var(--color-silver)',
  gold: 'var(--color-gold)',
}

type Mode = 'workout' | 'nutrition'

const FILTERS: Record<Mode, { key: AchievementCategory | 'all'; label: string }[]> = {
  workout: [
    { key: 'all', label: 'Tutti' },
    { key: 'milestone', label: 'Traguardi' },
    { key: 'streak', label: 'Streak' },
    { key: 'strength', label: 'Forza' },
    { key: 'volume', label: 'Volume' },
    { key: 'special', label: 'Speciali' },
  ],
  nutrition: [
    { key: 'all', label: 'Tutti' },
    { key: 'milestone', label: 'Traguardi' },
    { key: 'streak', label: 'Streak' },
    { key: 'special', label: 'Speciali' },
  ],
}

export function Achievements() {
  const workout = useAchievements()
  const nutrition = useNutritionAchievements()
  const [mode, setMode] = useState<Mode>('workout')
  const [filter, setFilter] = useState<AchievementCategory | 'all'>('all')

  const all = mode === 'workout' ? workout : nutrition
  const unlocked = (all ?? []).filter((a) => a.unlockedAt !== null).length
  const total = all?.length ?? 0

  const list = useMemo(() => {
    const items = all ?? []
    const filtered = filter === 'all' ? items : items.filter((a) => a.category === filter)
    return [...filtered].sort((a, b) => Number(b.unlockedAt !== null) - Number(a.unlockedAt !== null))
  }, [all, filter])

  const switchMode = (m: Mode) => {
    setMode(m)
    setFilter('all')
  }

  return (
    <div>
      <PageHeader title="Achievement" subtitle={`${unlocked} / ${total} sbloccati`} />

      {/* Workout / Diet toggle */}
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-white/4 p-1">
        {(['workout', 'nutrition'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={`rounded-xl py-2 text-sm font-semibold transition-colors ${
              mode === m ? 'bg-accent/20 text-accent' : 'text-muted'
            }`}
          >
            {m === 'workout' ? '🏋️ Allenamento' : '🥗 Dieta'}
          </button>
        ))}
      </div>

      <div className="mb-3 h-2.5 w-full overflow-hidden rounded-full bg-white/8">
        <div
          className="h-full rounded-full bg-gradient-to-r from-bronze via-silver to-gold transition-all"
          style={{ width: `${total ? (unlocked / total) * 100 : 0}%` }}
        />
      </div>

      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {FILTERS[mode].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`chip shrink-0 px-3 py-1.5 ${filter === f.key ? 'bg-accent/20 text-accent' : 'text-muted'}`}
            style={filter === f.key ? { borderColor: 'color-mix(in srgb, var(--color-accent) 45%, transparent)' } : undefined}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {list.map((a, i) => (
          <Badge key={a.id} a={a} index={i} />
        ))}
      </div>
    </div>
  )
}

function Badge({ a, index }: { a: AchievementView; index: number }) {
  const locked = a.unlockedAt === null
  const color = TIER_COLOR[a.tier]
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index * 0.03, 0.3) }}
      className="card flex flex-col items-center p-4 text-center"
      style={locked ? undefined : { borderColor: `color-mix(in srgb, ${color} 50%, transparent)` }}
    >
      <div
        className={`grid h-14 w-14 place-items-center rounded-2xl text-3xl ${locked ? 'grayscale' : ''}`}
        style={{
          background: locked ? 'rgba(255,255,255,0.04)' : `color-mix(in srgb, ${color} 18%, transparent)`,
          opacity: locked ? 0.5 : 1,
          boxShadow: locked ? undefined : `0 0 18px color-mix(in srgb, ${color} 30%, transparent)`,
        }}
      >
        {locked ? '🔒' : a.icon}
      </div>
      <div className={`mt-2 text-sm font-bold ${locked ? 'text-muted' : ''}`}>{a.title}</div>
      <div className="mt-0.5 text-[11px] leading-tight text-faint">{a.description}</div>
      <div className="mt-2">
        {locked ? (
          a.xpReward > 0 && <span className="chip text-faint">+{a.xpReward} XP</span>
        ) : (
          <span className="chip" style={{ color, borderColor: `color-mix(in srgb, ${color} 45%, transparent)` }}>
            {formatDateShort(a.unlockedAt!)}
          </span>
        )}
      </div>
    </motion.div>
  )
}
