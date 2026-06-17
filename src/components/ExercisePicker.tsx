import { useMemo, useState } from 'react'
import { db } from '../db/dexie'
import { useExercises } from '../db/hooks'
import { uid } from '../lib/id'
import { MUSCLE_GROUPS, type Exercise, type ExerciseType, type MuscleGroup } from '../types'
import { IconPlus, IconSearch } from './icons'
import { Sheet } from './Sheet'

interface Props {
  open: boolean
  onClose: () => void
  onPick: (ex: Exercise) => void
}

export function ExercisePicker({ open, onClose, onPick }: Props) {
  const exercises = useExercises()
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [justAdded, setJustAdded] = useState<string | null>(null)

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = (exercises ?? []).filter((e) => e.name.toLowerCase().includes(q))
    const map = new Map<MuscleGroup, Exercise[]>()
    for (const e of filtered) {
      const arr = map.get(e.muscleGroup) ?? []
      arr.push(e)
      map.set(e.muscleGroup, arr)
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [exercises, query])

  const pick = (ex: Exercise) => {
    onPick(ex)
    setJustAdded(ex.id)
    setTimeout(() => setJustAdded((id) => (id === ex.id ? null : id)), 700)
  }

  return (
    <Sheet open={open} onClose={onClose} title="Aggiungi esercizio">
      <div className="sticky top-0 z-10 -mx-4 -mt-4 mb-3 bg-surface/80 px-4 pb-3 pt-1 backdrop-blur">
        <div className="relative">
          <IconSearch width={16} height={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca esercizio…"
            className="input w-full py-2.5 pl-9 pr-3"
          />
        </div>
        <button onClick={() => setCreating((v) => !v)} className="btn btn-ghost mt-2 w-full justify-center py-2 text-sm">
          <IconPlus width={16} height={16} /> Crea esercizio personalizzato
        </button>
        {creating && <CustomExerciseForm onCreated={(ex) => { setCreating(false); pick(ex) }} />}
      </div>

      <div className="space-y-4">
        {grouped.map(([group, items]) => (
          <div key={group}>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-faint">{group}</div>
            <div className="space-y-1.5">
              {items.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => pick(ex)}
                  className="flex w-full items-center justify-between rounded-xl border border-border bg-white/4 px-3 py-2.5 text-left transition-colors hover:bg-white/8"
                >
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {ex.name}
                    {ex.isCustom && <span className="chip text-[9px]">custom</span>}
                    <span className="text-[10px] text-faint">{ex.type === 'time' ? '· tempo' : ''}</span>
                  </span>
                  <span
                    className={`grid h-7 w-7 place-items-center rounded-lg transition-colors ${
                      justAdded === ex.id ? 'bg-success text-white' : 'bg-accent/15 text-accent'
                    }`}
                  >
                    {justAdded === ex.id ? '✓' : <IconPlus width={16} height={16} />}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
        {grouped.length === 0 && <p className="py-8 text-center text-sm text-muted">Nessun esercizio trovato.</p>}
      </div>
    </Sheet>
  )
}

function CustomExerciseForm({ onCreated }: { onCreated: (ex: Exercise) => void }) {
  const [name, setName] = useState('')
  const [group, setGroup] = useState<MuscleGroup>('Petto')
  const [type, setType] = useState<ExerciseType>('reps')

  const save = async () => {
    const trimmed = name.trim()
    if (!trimmed) return
    const ex: Exercise = { id: uid(), name: trimmed, muscleGroup: group, type, isCustom: true }
    await db.exercises.add(ex)
    setName('')
    onCreated(ex)
  }

  return (
    <div className="mt-2 space-y-2 rounded-xl border border-border bg-white/4 p-3">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome esercizio" className="input w-full px-3 py-2 text-sm" />
      <div className="flex gap-2">
        <select value={group} onChange={(e) => setGroup(e.target.value as MuscleGroup)} className="input flex-1 px-2 py-2 text-sm">
          {MUSCLE_GROUPS.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value as ExerciseType)} className="input px-2 py-2 text-sm">
          <option value="reps">Ripetizioni</option>
          <option value="time">Tempo</option>
        </select>
      </div>
      <button onClick={save} disabled={!name.trim()} className="btn btn-primary w-full py-2 text-sm disabled:opacity-40">
        Crea e aggiungi
      </button>
    </div>
  )
}
