import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db } from '../db/dexie'
import { useExercisesById, useRoutines } from '../db/hooks'
import { useWorkoutStore } from '../store/useWorkoutStore'
import { PageHeader } from '../components/PageHeader'
import { EmptyState } from '../components/EmptyState'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { IconDumbbell, IconPencil, IconPlay, IconPlus, IconTrash } from '../components/icons'
import type { Routine } from '../types'

export function Routines() {
  const navigate = useNavigate()
  const routines = useRoutines()
  const byId = useExercisesById()
  const startRoutine = useWorkoutStore((s) => s.startRoutine)
  const [toDelete, setToDelete] = useState<Routine | null>(null)

  const begin = (r: Routine) => {
    startRoutine(r, byId)
    navigate('/session')
  }

  const muscles = (r: Routine) =>
    [...new Set(r.exercises.map((e) => byId[e.exerciseId]?.muscleGroup).filter(Boolean))]

  return (
    <div>
      <PageHeader
        title="Schede"
        subtitle="Le tue routine di allenamento"
        action={
          <button onClick={() => navigate('/routines/new')} className="btn btn-primary gap-1 px-3 py-2 text-sm">
            <IconPlus width={18} height={18} /> Nuova
          </button>
        }
      />

      {routines && routines.length === 0 && (
        <EmptyState
          icon={<IconDumbbell width={26} height={26} />}
          title="Nessuna scheda"
          subtitle="Crea la tua prima scheda per iniziare ad allenarti."
          action={
            <button onClick={() => navigate('/routines/new')} className="btn btn-primary px-4 py-2.5 text-sm">
              Crea scheda
            </button>
          }
        />
      )}

      <div className="space-y-3">
        {(routines ?? []).map((r) => (
          <div key={r.id} className="card overflow-hidden">
            <div className="flex items-start gap-3 p-4">
              <div
                className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-accent"
                style={{ background: `${r.color ?? '#7c5cff'}22`, color: r.color ?? '#7c5cff' }}
              >
                <IconDumbbell width={22} height={22} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold">{r.name}</div>
                {r.description && <div className="line-clamp-1 text-xs text-muted">{r.description}</div>}
                <div className="mt-1 flex flex-wrap gap-1">
                  <span className="chip">{r.exercises.length} esercizi</span>
                  {muscles(r).slice(0, 3).map((m) => (
                    <span key={m} className="chip text-faint">{m}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex border-t border-border">
              <button onClick={() => begin(r)} className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm font-semibold text-accent">
                <IconPlay width={16} height={16} /> Avvia
              </button>
              <button onClick={() => navigate(`/routines/${r.id}/edit`)} className="flex flex-1 items-center justify-center gap-1.5 border-x border-border py-2.5 text-sm text-muted">
                <IconPencil width={16} height={16} /> Modifica
              </button>
              <button onClick={() => setToDelete(r)} className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm text-danger">
                <IconTrash width={16} height={16} /> Elimina
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Eliminare la scheda?"
        message={toDelete ? `"${toDelete.name}" verrà rimossa. Lo storico degli allenamenti resta intatto.` : ''}
        confirmLabel="Elimina"
        danger
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await db.routines.delete(toDelete.id)
          setToDelete(null)
        }}
      />
    </div>
  )
}
