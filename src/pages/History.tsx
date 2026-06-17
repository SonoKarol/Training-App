import { useMemo, useState } from 'react'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { usePersonalRecords, useProfile, useSessions } from '../db/hooks'
import { PageHeader } from '../components/PageHeader'
import { EmptyState } from '../components/EmptyState'
import { IconBolt, IconCalendar, IconChart, IconStar } from '../components/icons'
import { dateKey, formatDateLong, formatDateShort, isoWeekKey, parseKey, todayKey, weekdayShort } from '../lib/date'
import { formatDuration, formatNumber, formatVolume, formatWeight } from '../lib/format'
import type { Session } from '../types'

const WEEKS = 14

export function History() {
  const profile = useProfile()
  const sessions = useSessions()
  const prs = usePersonalRecords()
  const [expanded, setExpanded] = useState<string | null>(null)

  const heatmap = useMemo(() => {
    const set = new Set(profile?.workoutDays ?? [])
    const start = parseKey(todayKey())
    start.setDate(start.getDate() - (WEEKS - 1) * 7 - ((start.getDay() + 6) % 7))
    const todayTs = parseKey(todayKey()).getTime()
    return Array.from({ length: WEEKS * 7 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      const key = dateKey(d)
      return { key, active: set.has(key), future: d.getTime() > todayTs }
    })
  }, [profile?.workoutDays])

  const chartData = useMemo(() => {
    const list = [...(sessions ?? [])].reverse().slice(-14)
    return list.map((s) => ({ label: formatDateShort(s.endedAt), volume: Math.round(s.totalVolume) }))
  }, [sessions])

  const topPrs = useMemo(
    () => [...(prs?.values() ?? [])].filter((r) => r.best1rm > 0).sort((a, b) => b.best1rm - a.best1rm).slice(0, 6),
    [prs],
  )

  if (!profile) return null

  const week = isoWeekKey()
  const thisWeek = profile.workoutDays.filter((d) => isoWeekKey(parseKey(d)) === week).length
  const hasData = (sessions?.length ?? 0) > 0

  return (
    <div>
      <PageHeader title="Progressi" subtitle="Storico, costanza e record" />

      <div className="mb-4 grid grid-cols-3 gap-2">
        <Stat label="Allenamenti" value={String(profile.totalWorkouts)} />
        <Stat label="Volume totale" value={formatVolume(profile.totalVolume)} />
        <Stat label="Record streak" value={`${profile.longestStreak}g`} />
      </div>

      {/* Calendar heatmap */}
      <section className="card mb-4 p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
          <IconCalendar width={16} height={16} /> Costanza · {thisWeek} questa settimana
        </h2>
        <div className="flex gap-2">
          <div className="grid grid-rows-7 gap-1 pr-1 text-[9px] leading-3 text-faint">
            {['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((d, i) => (
              <span key={i} className="h-3">{d}</span>
            ))}
          </div>
          <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto">
            {heatmap.map((c) => (
              <div
                key={c.key}
                title={c.key}
                className="h-3 w-3 rounded-[3px]"
                style={{
                  background: c.future
                    ? 'transparent'
                    : c.active
                      ? 'var(--color-streak)'
                      : 'rgba(255,255,255,0.06)',
                  boxShadow: c.active ? '0 0 6px rgba(255,107,53,0.5)' : undefined,
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {!hasData && (
        <EmptyState
          icon={<IconChart width={26} height={26} />}
          title="Ancora nessun allenamento"
          subtitle="Completa il tuo primo allenamento per vedere qui i tuoi progressi."
        />
      )}

      {/* Volume chart */}
      {chartData.length > 1 && (
        <section className="card mb-4 p-4">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold">
            <IconChart width={16} height={16} /> Volume per allenamento
          </h2>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
                <defs>
                  <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c5cff" stopOpacity={0.7} />
                    <stop offset="100%" stopColor="#7c5cff" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#5f6b91' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <Tooltip
                  cursor={{ stroke: '#7c5cff', strokeOpacity: 0.3 }}
                  contentStyle={{ background: '#131a2e', border: '1px solid #283354', borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ color: '#94a0c4' }}
                  formatter={(value) => [`${formatNumber(Number(value))} kg`, 'Volume']}
                />
                <Area type="monotone" dataKey="volume" stroke="#7c5cff" strokeWidth={2} fill="url(#vol)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* PRs */}
      {topPrs.length > 0 && (
        <section className="mb-4">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold">
            <IconStar width={16} height={16} className="text-xp" /> Record personali
          </h2>
          <div className="space-y-2">
            {topPrs.map((r) => (
              <div key={r.exerciseId} className="card flex items-center justify-between px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{r.exerciseName}</div>
                  <div className="text-[11px] text-faint">{formatWeight(r.bestWeight)} × {r.bestReps} rip.</div>
                </div>
                <div className="text-right">
                  <div className="text-glow font-bold text-xp">{Math.round(r.best1rm)} kg</div>
                  <div className="text-[10px] text-faint">1RM stimato</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent sessions */}
      {hasData && (
        <section>
          <h2 className="mb-2 text-sm font-bold">Allenamenti recenti</h2>
          <div className="space-y-2">
            {(sessions ?? []).map((s) => (
              <SessionRow key={s.id} session={s} open={expanded === s.id} onToggle={() => setExpanded(expanded === s.id ? null : s.id)} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card px-3 py-3 text-center">
      <div className="text-glow text-xl font-black text-accent">{value}</div>
      <div className="mt-0.5 text-[10px] text-faint">{label}</div>
    </div>
  )
}

function SessionRow({ session, open, onToggle }: { session: Session; open: boolean; onToggle: () => void }) {
  const d = new Date(session.endedAt)
  return (
    <div className="card overflow-hidden">
      <button onClick={onToggle} className="flex w-full items-center gap-3 px-3.5 py-3 text-left">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/12 text-center leading-none text-accent">
          <div>
            <div className="text-base font-black">{d.getDate()}</div>
            <div className="text-[9px] uppercase">{weekdayShort(d)}</div>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">{session.routineName}</div>
          <div className="text-[11px] text-faint">
            {formatDuration(session.durationSec)} · {session.totalSets} serie · {formatVolume(session.totalVolume)}
          </div>
        </div>
        <span className="chip shrink-0 text-xp">
          <IconBolt width={12} height={12} /> {session.xpEarned}
        </span>
      </button>
      {open && (
        <div className="space-y-2 border-t border-border px-3.5 py-3 text-sm">
          <div className="text-[11px] text-faint">{formatDateLong(session.endedAt)}</div>
          {session.entries.map((e, i) => (
            <div key={i} className="flex items-start justify-between gap-2">
              <span className="font-medium">{e.exerciseName}</span>
              <span className="shrink-0 text-right text-xs text-muted">
                {e.sets.map((s, j) => (
                  <span key={j} className="ml-1">
                    {e.type === 'time' ? `${s.time}s` : `${s.weight ? `${s.weight}×` : ''}${s.reps}`}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
