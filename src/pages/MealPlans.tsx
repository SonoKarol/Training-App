import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db } from '../db/dexie'
import { useMealPlans, useNutritionProfile } from '../db/hooks'
import { setActivePlan } from '../services/nutrition'
import { PageHeader } from '../components/PageHeader'
import { EmptyState } from '../components/EmptyState'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { IconApple, IconArrowLeft, IconCheck, IconPencil, IconPlus, IconTrash } from '../components/icons'
import type { MealPlan } from '../types'

export function MealPlans() {
  const navigate = useNavigate()
  const plans = useMealPlans()
  const profile = useNutritionProfile()
  const [toDelete, setToDelete] = useState<MealPlan | null>(null)
  const activeId = profile?.activePlanId ?? null

  return (
    <div>
      <div className="flex items-center gap-2 pt-2">
        <button onClick={() => navigate('/')} className="btn btn-ghost grid h-9 w-9 shrink-0 place-items-center rounded-xl">
          <IconArrowLeft width={18} height={18} />
        </button>
        <div className="flex-1">
          <PageHeader
            title="Piani alimentari"
            subtitle="I tuoi obiettivi di macro"
            action={
              <button onClick={() => navigate('/meal-plans/new')} className="btn btn-primary gap-1 px-3 py-2 text-sm">
                <IconPlus width={18} height={18} /> Nuovo
              </button>
            }
          />
        </div>
      </div>

      {plans && plans.length === 0 && (
        <EmptyState
          icon={<IconApple width={26} height={26} />}
          title="Nessun piano"
          subtitle="Crea il tuo primo piano alimentare con gli obiettivi di calorie e macro."
          action={
            <button onClick={() => navigate('/meal-plans/new')} className="btn btn-primary px-4 py-2.5 text-sm">
              Crea piano
            </button>
          }
        />
      )}

      <div className="space-y-3">
        {(plans ?? []).map((p) => {
          const active = p.id === activeId
          return (
            <div key={p.id} className="card overflow-hidden" style={active ? { borderColor: `${p.color ?? '#34d399'}88` } : undefined}>
              <div className="flex items-start gap-3 p-4">
                <div
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-xl"
                  style={{ background: `${p.color ?? '#34d399'}22`, color: p.color ?? '#34d399' }}
                >
                  <IconApple width={22} height={22} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="font-bold">{p.name}</div>
                    {active && (
                      <span className="chip text-success" style={{ borderColor: 'color-mix(in srgb, var(--color-success) 45%, transparent)' }}>
                        Attivo
                      </span>
                    )}
                  </div>
                  {p.description && <div className="line-clamp-1 text-xs text-muted">{p.description}</div>}
                  <div className="mt-1 flex flex-wrap gap-1">
                    <span className="chip">{p.kcal} kcal</span>
                    <span className="chip text-faint">P {p.protein}g</span>
                    <span className="chip text-faint">C {p.carbs}g</span>
                    <span className="chip text-faint">G {p.fat}g</span>
                  </div>
                </div>
              </div>
              <div className="flex border-t border-border">
                <button
                  onClick={() => void setActivePlan(p.id)}
                  disabled={active}
                  className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm font-semibold text-success disabled:opacity-40"
                >
                  <IconCheck width={16} height={16} /> {active ? 'Attivo' : 'Imposta attivo'}
                </button>
                <button onClick={() => navigate(`/meal-plans/${p.id}/edit`)} className="flex flex-1 items-center justify-center gap-1.5 border-x border-border py-2.5 text-sm text-muted">
                  <IconPencil width={16} height={16} /> Modifica
                </button>
                <button onClick={() => setToDelete(p)} className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm text-danger">
                  <IconTrash width={16} height={16} /> Elimina
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Eliminare il piano?"
        message={toDelete ? `"${toDelete.name}" verrà rimosso. Il diario già registrato resta intatto.` : ''}
        confirmLabel="Elimina"
        danger
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) {
            if (toDelete.id === activeId) await setActivePlan(null)
            await db.mealPlans.delete(toDelete.id)
          }
          setToDelete(null)
        }}
      />
    </div>
  )
}
