import { useRef, useState } from 'react'
import { useAchievements, useProfile, useSessions } from '../db/hooks'
import { useFxStore } from '../store/useFxStore'
import { downloadBackup, exportData, importData, resetData } from '../services/data'
import { XpBar } from '../components/XpBar'
import { PageHeader } from '../components/PageHeader'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { IconDownload, IconHeart, IconTrash, IconUpload } from '../components/icons'
import { formatNumber, formatVolume } from '../lib/format'

const STAT_META = [
  { key: 'strength', label: 'Forza', icon: '💪', color: '#f0506e' },
  { key: 'endurance', label: 'Resistenza', icon: '🫁', color: '#00e5cf' },
  { key: 'consistency', label: 'Costanza', icon: '🔥', color: '#ff6b35' },
] as const

export function Profile() {
  const profile = useProfile()
  const sessions = useSessions()
  const achievements = useAchievements()
  const push = useFxStore((s) => s.push)
  const fileRef = useRef<HTMLInputElement>(null)
  const [resetOpen, setResetOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!profile) return null

  const maxStat = Math.max(1, profile.stats.strength, profile.stats.endurance, profile.stats.consistency)
  const unlocked = (achievements ?? []).filter((a) => a.unlockedAt !== null).length

  const onExport = async () => {
    downloadBackup(await exportData())
    push({ kind: 'info', icon: '💾', title: 'Backup esportato', subtitle: 'File JSON salvato' })
  }

  const onImportFile = async (file: File) => {
    setBusy(true)
    try {
      const raw = JSON.parse(await file.text())
      await importData(raw)
      window.location.reload()
    } catch (err) {
      setBusy(false)
      push({ kind: 'info', icon: '⚠️', title: 'Import fallito', subtitle: (err as Error).message })
    }
  }

  return (
    <div>
      <PageHeader title="Profilo" subtitle="Il tuo personaggio e i tuoi dati" />

      <div className="card mb-4 p-5">
        <div className="mb-4 flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-accent/30 to-accent-2/20 text-4xl">🏋️</div>
          <div>
            <div className="text-lg font-black">Atleta</div>
            <div className="text-sm text-muted">Livello {profile.level} · {formatNumber(profile.totalXp)} XP totali</div>
          </div>
        </div>
        <XpBar totalXp={profile.totalXp} />
      </div>

      {/* Character stats */}
      <section className="card mb-4 p-4">
        <h2 className="mb-3 text-sm font-bold">Statistiche personaggio</h2>
        <div className="space-y-3">
          {STAT_META.map((s) => {
            const value = profile.stats[s.key]
            return (
              <div key={s.key}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1.5">
                    <span>{s.icon}</span> {s.label}
                  </span>
                  <span className="font-bold tabular-nums" style={{ color: s.color }}>{value}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${(value / maxStat) * 100}%`, background: s.color, boxShadow: `0 0 10px ${s.color}80` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-3 text-[11px] text-faint">Le statistiche crescono in base a volume, allenamenti e costanza reali.</p>
      </section>

      {/* Summary */}
      <section className="mb-4 grid grid-cols-2 gap-2">
        <Summary label="Allenamenti" value={String(profile.totalWorkouts)} />
        <Summary label="Volume sollevato" value={formatVolume(profile.totalVolume)} />
        <Summary label="Streak record" value={`${profile.longestStreak} giorni`} />
        <Summary label="Achievement" value={`${unlocked}/${achievements?.length ?? 0}`} />
        <Summary label="Serie totali" value={String((sessions ?? []).reduce((n, s) => n + s.totalSets, 0))} />
        <Summary label="Recuperi streak" value={String(profile.streakFreezes)} />
      </section>

      {/* Data management */}
      <section className="card divide-y divide-border">
        <button onClick={onExport} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
          <IconDownload width={20} height={20} className="text-accent-2" />
          <div className="flex-1">
            <div className="text-sm font-semibold">Esporta dati (backup)</div>
            <div className="text-[11px] text-faint">Scarica tutto in un file JSON</div>
          </div>
        </button>
        <button onClick={() => fileRef.current?.click()} disabled={busy} className="flex w-full items-center gap-3 px-4 py-3.5 text-left disabled:opacity-50">
          <IconUpload width={20} height={20} className="text-accent" />
          <div className="flex-1">
            <div className="text-sm font-semibold">Importa dati</div>
            <div className="text-[11px] text-faint">Ripristina da un backup (sostituisce i dati attuali)</div>
          </div>
        </button>
        <button onClick={() => setResetOpen(true)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
          <IconTrash width={20} height={20} className="text-danger" />
          <div className="flex-1">
            <div className="text-sm font-semibold text-danger">Azzera tutti i dati</div>
            <div className="text-[11px] text-faint">Ricomincia da capo</div>
          </div>
        </button>
      </section>

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) void onImportFile(f)
          e.target.value = ''
        }}
      />

      <div className="mt-6 flex items-center justify-center gap-1.5 pb-2 text-[11px] text-faint">
        Fatto con <IconHeart width={12} height={12} className="text-danger" /> · 100% offline · i dati restano sul tuo dispositivo
      </div>

      <ConfirmDialog
        open={resetOpen}
        title="Azzerare tutti i dati?"
        message="Profilo, schede, diario alimentare e tutti i progressi verranno eliminati definitivamente. Considera prima un backup."
        confirmLabel="Azzera tutto"
        danger
        onCancel={() => setResetOpen(false)}
        onConfirm={async () => {
          await resetData()
          window.location.reload()
        }}
      />
    </div>
  )
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="card px-3.5 py-3">
      <div className="text-lg font-black">{value}</div>
      <div className="text-[11px] text-faint">{label}</div>
    </div>
  )
}
