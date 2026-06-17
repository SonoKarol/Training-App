import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { db } from '../db/dexie'
import { useExercisesById } from '../db/hooks'
import { uid } from '../lib/id'
import { Stepper } from '../components/Stepper'
import { ExercisePicker } from '../components/ExercisePicker'
import { IconArrowLeft, IconChevronLeft, IconChevronRight, IconPlus, IconTrash } from '../components/icons'
import type { Exercise, ExerciseType, Routine } from '../types'

interface EditItem {
  exerciseId: string
  name: string
  type: ExerciseType
  sets: number
  targetReps: number
  targetWeight: number
  targetTime?: number
  restSec: number
}

const COLORS = ['#7c5cff', '#00e5cf', '#ff6b35', '#34d399', '#f0506e', '#ffd23f']

export function RoutineEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const byId = useExercisesById()

  const [loaded, setLoaded] = useState(!editing)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [items, setItems] = useState<EditItem[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)

  useEffect(() => {
    if (!editing || loaded) return
    db.routines.get(id!).then((r) => {
      if (!r) {
        navigate('/routines')
        return
      }
      setName(r.name)
      setDescription(r.description ?? '')
      setColor(r.color ?? COLORS[0])
      setItems(
        [...r.exercises]
          .sort((a, b) => a.order - b.order)
          .map((e) => ({
            exerciseId: e.exerciseId,
            name: byId[e.exerciseId]?.name ?? 'Esercizio',
            type: byId[e.exerciseId]?.type ?? 'reps',
            sets: e.sets,
            targetReps: e.targetReps,
            targetWeight: e.targetWeight,
            targetTime: e.targetTime,
            restSec: e.restSec,
          })),
      )
      setLoaded(true)
    })
  }, [editing, loaded, id, byId, navigate])

  const patch = (idx: number, p: Partial<EditItem>) =>
    setItems((arr) => arr.map((it, i) => (i === idx ? { ...it, ...p } : it)))

  const move = (idx: number, dir: -1 | 1) =>
    setItems((arr) => {
      const j = idx + dir
      if (j < 0 || j >= arr.length) return arr
      const copy = [...arr]
      ;[copy[idx], copy[j]] = [copy[j], copy[idx]]
      return copy
    })

  const addExercise = (ex: Exercise) =>
    setItems((arr) => [
      ...arr,
      {
        exerciseId: ex.id,
        name: ex.name,
        type: ex.type,
        sets: 3,
        targetReps: ex.type === 'time' ? 0 : 10,
        targetWeight: 0,
        targetTime: ex.type === 'time' ? 40 : undefined,
        restSec: 90,
      },
    ])

  const save = async () => {
    const trimmed = name.trim()
    if (!trimmed || items.length === 0) return
    const now = Date.now()
    const existing = editing ? await db.routines.get(id!) : undefined
    const routine: Routine = {
      id: editing ? id! : uid(),
      name: trimmed,
      description: description.trim() || undefined,
      color,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      exercises: items.map((it, order) => ({
        exerciseId: it.exerciseId,
        sets: it.sets,
        targetReps: it.targetReps,
        targetWeight: it.targetWeight,
        targetTime: it.type === 'time' ? it.targetTime : undefined,
        restSec: it.restSec,
        order,
      })),
    }
    await db.routines.put(routine)
    navigate('/routines')
  }

  const canSave = name.trim().length > 0 && items.length > 0

  return (
    <div className="min-h-[100dvh] pb-28">
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-bg/85 px-3 py-3 pt-safe backdrop-blur-xl">
        <button onClick={() => navigate('/routines')} className="btn btn-ghost grid h-10 w-10 place-items-center rounded-xl">
          <IconArrowLeft width={20} height={20} />
        </button>
        <h1 className="flex-1 truncate text-lg font-bold">{editing ? 'Modifica scheda' : 'Nuova scheda'}</h1>
        <button onClick={save} disabled={!canSave} className="btn btn-primary px-4 py-2 text-sm disabled:opacity-40">
          Salva
        </button>
      </header>

      <div className="mx-auto max-w-xl space-y-4 px-4 py-4">
        <div className="card space-y-3 p-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome della scheda" className="input w-full px-3 py-2.5 text-base font-semibold" />
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrizione (opzionale)" className="input w-full px-3 py-2 text-sm" />
          <div className="flex items-center gap-2">
            <span className="text-xs text-faint">Colore</span>
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`h-7 w-7 rounded-full border-2 transition-transform ${color === c ? 'scale-110 border-white' : 'border-transparent'}`}
                style={{ background: c }}
                aria-label={`Colore ${c}`}
              />
            ))}
          </div>
        </div>

        {items.map((it, idx) => (
          <div key={`${it.exerciseId}-${idx}`} className="card p-4">
            <div className="mb-3 flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{it.name}</div>
                <div className="text-[11px] text-faint">{it.type === 'time' ? 'A tempo' : 'A ripetizioni'}</div>
              </div>
              <button onClick={() => move(idx, -1)} disabled={idx === 0} className="btn btn-ghost grid h-8 w-8 place-items-center rounded-lg disabled:opacity-30">
                <IconChevronLeft className="rotate-90" width={16} height={16} />
              </button>
              <button onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="btn btn-ghost grid h-8 w-8 place-items-center rounded-lg disabled:opacity-30">
                <IconChevronRight className="rotate-90" width={16} height={16} />
              </button>
              <button onClick={() => setItems((a) => a.filter((_, i) => i !== idx))} className="btn btn-ghost grid h-8 w-8 place-items-center rounded-lg text-danger">
                <IconTrash width={16} height={16} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Stepper label="Serie" value={it.sets} onChange={(v) => patch(idx, { sets: v })} min={1} max={20} />
              {it.type === 'time' ? (
                <Stepper label="Secondi" value={it.targetTime ?? 0} onChange={(v) => patch(idx, { targetTime: v })} step={5} min={0} suffix="s" />
              ) : (
                <Stepper label="Reps" value={it.targetReps} onChange={(v) => patch(idx, { targetReps: v })} min={0} max={100} />
              )}
              <Stepper label="Peso" value={it.targetWeight} onChange={(v) => patch(idx, { targetWeight: v })} step={2.5} min={0} suffix="kg" />
            </div>
            <div className="mt-2">
              <Stepper label="Recupero" value={it.restSec} onChange={(v) => patch(idx, { restSec: v })} step={15} min={0} max={600} suffix="s" />
            </div>
          </div>
        ))}

        <button onClick={() => setPickerOpen(true)} className="btn btn-ghost w-full gap-2 py-4">
          <IconPlus width={18} height={18} /> Aggiungi esercizio
        </button>
      </div>

      <ExercisePicker open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={addExercise} />
    </div>
  )
}
