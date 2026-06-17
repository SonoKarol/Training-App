import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useWorkoutStore } from '../store/useWorkoutStore'
import { useFxStore } from '../store/useFxStore'
import { finishSession } from '../services/session'
import { XP, xpForSet } from '../game/xp'
import { formatDuration, formatWeight } from '../lib/format'
import { buzz } from '../lib/sound'
import { Stepper } from '../components/Stepper'
import { RestTimer } from '../components/RestTimer'
import { ExercisePicker } from '../components/ExercisePicker'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { IconBolt, IconCheck, IconPlus, IconTrash, IconX } from '../components/icons'
import type { DraftEntry } from '../types'

export function SessionPlayer() {
  const navigate = useNavigate()
  const active = useWorkoutStore((s) => s.active)
  const routineName = useWorkoutStore((s) => s.routineName)
  const startedAt = useWorkoutStore((s) => s.startedAt)
  const entries = useWorkoutStore((s) => s.entries)
  const toggleSet = useWorkoutStore((s) => s.toggleSet)
  const updateSet = useWorkoutStore((s) => s.updateSet)
  const addSet = useWorkoutStore((s) => s.addSet)
  const removeSet = useWorkoutStore((s) => s.removeSet)
  const addExercise = useWorkoutStore((s) => s.addExercise)
  const removeEntry = useWorkoutStore((s) => s.removeEntry)
  const cancel = useWorkoutStore((s) => s.cancel)

  const celebrate = useFxStore((s) => s.celebrate)
  const pushFx = useFxStore((s) => s.push)

  const [now, setNow] = useState(() => Date.now())
  const [pickerOpen, setPickerOpen] = useState(false)
  const [discardOpen, setDiscardOpen] = useState(false)
  const [finishOpen, setFinishOpen] = useState(false)
  const [finishing, setFinishing] = useState(false)

  useEffect(() => {
    if (!active) navigate('/', { replace: true })
  }, [active, navigate])

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const liveXp = useMemo(() => {
    let xp = 0
    for (const e of entries) for (const s of e.sets) xp += xpForSet(s, e.type)
    return xp > 0 ? xp + XP.perSessionComplete : 0
  }, [entries])

  const { done, total } = useMemo(() => {
    let d = 0
    let t = 0
    for (const e of entries) for (const s of e.sets) (t += 1), s.completed && (d += 1)
    return { done: d, total: t }
  }, [entries])

  if (!active) return null

  const elapsed = startedAt ? Math.floor((now - startedAt) / 1000) : 0
  const canFinish = done > 0

  const onFinish = async () => {
    if (finishing) return
    setFinishing(true)
    try {
      const draft = useWorkoutStore.getState().draft()
      const result = await finishSession(draft)
      cancel()
      navigate('/', { replace: true })
      celebrate(result)
    } catch (err) {
      setFinishing(false)
      setFinishOpen(false)
      pushFx({ kind: 'info', icon: '⚠️', title: 'Impossibile salvare', subtitle: (err as Error).message })
    }
  }

  return (
    <div className="min-h-[100dvh] pb-44">
      <header className="sticky top-0 z-30 border-b border-border bg-bg/85 px-3 py-3 pt-safe backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <button onClick={() => setDiscardOpen(true)} className="btn btn-ghost grid h-10 w-10 place-items-center rounded-xl">
            <IconX width={20} height={20} />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <div className="truncate text-sm font-bold">{routineName || 'Allenamento'}</div>
            <div className="text-xs tabular-nums text-muted">{formatDuration(elapsed)}</div>
          </div>
          <motion.div
            key={liveXp}
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.18, 1] }}
            transition={{ duration: 0.3 }}
            className="chip h-10 gap-1 px-2.5 text-xp"
            style={{ borderColor: 'color-mix(in srgb, var(--color-xp) 35%, transparent)' }}
          >
            <IconBolt width={14} height={14} />
            <span className="font-bold tabular-nums">{liveXp}</span>
          </motion.div>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2 transition-all"
            style={{ width: `${total ? (done / total) * 100 : 0}%` }}
          />
        </div>
        <div className="mt-1 text-center text-[11px] text-faint">{done}/{total} serie completate</div>
      </header>

      <div className="mx-auto max-w-xl space-y-3 px-3 py-3">
        {entries.map((entry, ei) => (
          <ExerciseCard
            key={`${entry.exerciseId}-${ei}`}
            entry={entry}
            onToggle={(si) => {
              toggleSet(ei, si)
              buzz(15)
            }}
            onUpdate={(si, patch) => updateSet(ei, si, patch)}
            onAddSet={() => addSet(ei)}
            onRemoveSet={(si) => removeSet(ei, si)}
            onRemove={() => removeEntry(ei)}
          />
        ))}

        <button onClick={() => setPickerOpen(true)} className="btn btn-ghost w-full gap-2 py-3.5">
          <IconPlus width={18} height={18} /> Aggiungi esercizio
        </button>
      </div>

      {/* Bottom action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/90 px-3 py-3 pb-safe backdrop-blur-xl">
        <div className="mx-auto max-w-xl space-y-2">
          <RestTimer />
          <button
            onClick={() => setFinishOpen(true)}
            disabled={!canFinish || finishing}
            className="btn btn-primary w-full gap-2 py-3.5 text-base disabled:opacity-40"
          >
            <IconCheck width={20} height={20} />
            {finishing ? 'Salvataggio…' : 'Termina allenamento'}
          </button>
        </div>
      </div>

      <ExercisePicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={addExercise} />

      <ConfirmDialog
        open={discardOpen}
        title="Uscire dall'allenamento?"
        message="I progressi di questa sessione andranno persi."
        confirmLabel="Esci"
        danger
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          cancel()
          navigate('/', { replace: true })
        }}
      />

      <ConfirmDialog
        open={finishOpen}
        title="Terminare l'allenamento?"
        message={`${done} serie completate · +${liveXp} XP`}
        confirmLabel="Termina"
        onCancel={() => setFinishOpen(false)}
        onConfirm={onFinish}
      />
    </div>
  )
}

interface CardProps {
  entry: DraftEntry
  onToggle: (setIdx: number) => void
  onUpdate: (setIdx: number, patch: { reps?: number; weight?: number; time?: number }) => void
  onAddSet: () => void
  onRemoveSet: (setIdx: number) => void
  onRemove: () => void
}

function ExerciseCard({ entry, onToggle, onUpdate, onAddSet, onRemoveSet, onRemove }: CardProps) {
  const isTime = entry.type === 'time'
  const target = isTime
    ? `${entry.sets.length}× ${entry.targetTime ?? 0}s`
    : `${entry.sets.length}× ${entry.targetReps}${entry.targetWeight ? ` @ ${formatWeight(entry.targetWeight)}` : ''}`

  return (
    <div className="card p-3.5">
      <div className="mb-2 flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="truncate font-bold">{entry.exerciseName}</div>
          <div className="flex items-center gap-2 text-[11px] text-faint">
            <span className="chip py-0">{entry.muscleGroup}</span>
            <span>Obiettivo {target}</span>
          </div>
        </div>
        <button onClick={onRemove} className="btn btn-ghost grid h-8 w-8 place-items-center rounded-lg text-faint">
          <IconTrash width={15} height={15} />
        </button>
      </div>

      <div className="space-y-1.5">
        {entry.sets.map((set, si) => (
          <div
            key={si}
            className={`flex items-center gap-2 rounded-xl p-1.5 transition-colors ${set.completed ? 'bg-success/10' : 'bg-white/3'}`}
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/5 text-xs font-bold text-faint">
              {si + 1}
            </span>

            {isTime ? (
              <div className="flex-1">
                <Stepper value={set.time ?? 0} onChange={(v) => onUpdate(si, { time: v })} step={5} min={0} suffix="s" />
              </div>
            ) : (
              <>
                <div className="flex-1">
                  <Stepper value={set.reps} onChange={(v) => onUpdate(si, { reps: v })} min={0} max={100} suffix="rep" />
                </div>
                <div className="flex-1">
                  <Stepper value={set.weight} onChange={(v) => onUpdate(si, { weight: v })} step={2.5} min={0} suffix="kg" />
                </div>
              </>
            )}

            <button
              onClick={() => onToggle(si)}
              aria-label={set.completed ? 'Annulla serie' : 'Completa serie'}
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-all active:scale-90 ${
                set.completed ? 'bg-success text-white' : 'border border-border bg-white/5 text-muted'
              }`}
            >
              <IconCheck width={20} height={20} />
            </button>
            {entry.sets.length > 1 && (
              <button onClick={() => onRemoveSet(si)} className="grid h-7 w-6 shrink-0 place-items-center text-faint" aria-label="Rimuovi serie">
                <IconX width={14} height={14} />
              </button>
            )}
          </div>
        ))}
      </div>

      <button onClick={onAddSet} className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-border py-1.5 text-xs font-semibold text-muted">
        <IconPlus width={14} height={14} /> Aggiungi serie
      </button>
    </div>
  )
}
