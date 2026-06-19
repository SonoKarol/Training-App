import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMealLog, useMealPlans, useNutritionProfile } from '../db/hooks'
import { useFxStore } from '../store/useFxStore'
import {
  addLoggedItem,
  closeNutritionDay,
  removeLoggedItem,
  setActivePlan,
  updateLoggedItem,
} from '../services/nutrition'
import { itemMacros } from '../game/nutrition'
import { MacroRings } from '../components/MacroRings'
import { FoodPicker } from '../components/FoodPicker'
import { Stepper } from '../components/Stepper'
import { IconApple, IconArrowLeft, IconCheck, IconPlus, IconTrash } from '../components/icons'
import { formatDateLong, todayKey } from '../lib/date'
import { MEAL_LABELS, MEAL_TYPES, type Food, type MealType } from '../types'

const MEAL_ICON: Record<MealType, string> = {
  colazione: '🥐',
  pranzo: '🍝',
  cena: '🍽️',
  spuntino: '🍎',
}

export function Diary() {
  const navigate = useNavigate()
  const today = todayKey()
  const log = useMealLog(today)
  const profile = useNutritionProfile()
  const plans = useMealPlans()
  const celebrateNutrition = useFxStore((s) => s.celebrateNutrition)
  const push = useFxStore((s) => s.push)

  const [pickerMeal, setPickerMeal] = useState<MealType | null>(null)
  const [closing, setClosing] = useState(false)

  const activePlanId = profile?.activePlanId ?? null
  const activePlan = (plans ?? []).find((p) => p.id === activePlanId)

  // Targets come from the day's snapshot once it exists, otherwise the active plan.
  const targets = log
    ? { kcal: log.targetKcal, protein: log.targetProtein, carbs: log.targetCarbs, fat: log.targetFat }
    : {
        kcal: activePlan?.kcal ?? 0,
        protein: activePlan?.protein ?? 0,
        carbs: activePlan?.carbs ?? 0,
        fat: activePlan?.fat ?? 0,
      }

  const totals = {
    kcal: log?.totalKcal ?? 0,
    protein: log?.totalProtein ?? 0,
    carbs: log?.totalCarbs ?? 0,
    fat: log?.totalFat ?? 0,
  }

  const items = log?.items ?? []
  const closed = (log?.closedAt ?? 0) > 0

  const onPick = (food: Food) => {
    if (pickerMeal) void addLoggedItem(today, food, pickerMeal, 100)
  }

  const onClose = async () => {
    if (closing) return
    setClosing(true)
    try {
      const r = await closeNutritionDay(today)
      celebrateNutrition(r)
    } catch (e) {
      push({ kind: 'info', icon: '⚠️', title: 'Impossibile chiudere', subtitle: (e as Error).message })
    } finally {
      setClosing(false)
    }
  }

  return (
    <div className="pb-4">
      <div className="flex items-center gap-2 pt-2">
        <button onClick={() => navigate('/')} className="btn btn-ghost grid h-9 w-9 shrink-0 place-items-center rounded-xl">
          <IconArrowLeft width={18} height={18} />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-black tracking-tight">Diario</h1>
          <p className="mt-0.5 text-sm capitalize text-muted">{formatDateLong(Date.now())}</p>
        </div>
        <button onClick={() => navigate('/meal-plans')} className="btn btn-ghost grid h-9 w-9 shrink-0 place-items-center rounded-xl" aria-label="Piani alimentari">
          <IconApple width={18} height={18} />
        </button>
      </div>

      {/* Active plan selector */}
      <div className="card mt-4 flex items-center gap-3 p-3">
        <span className="text-xs font-semibold text-faint">Piano</span>
        <select
          value={activePlanId ?? ''}
          onChange={(e) => void setActivePlan(e.target.value || null, today)}
          disabled={closed}
          className="input flex-1 px-2 py-2 text-sm disabled:opacity-60"
        >
          <option value="">Senza piano</option>
          {(plans ?? []).map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {/* Macro summary */}
      <div className="card mt-3 p-4">
        <MacroRings
          kcal={totals.kcal}
          protein={totals.protein}
          carbs={totals.carbs}
          fat={totals.fat}
          targetKcal={targets.kcal}
          targetProtein={targets.protein}
          targetCarbs={targets.carbs}
          targetFat={targets.fat}
        />
      </div>

      {/* Meals */}
      <div className="mt-4 space-y-3">
        {MEAL_TYPES.map((meal) => {
          const mealItems = items.map((it, index) => ({ it, index })).filter((x) => x.it.meal === meal)
          return (
            <section key={meal} className="card overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5">
                <div className="flex items-center gap-2 font-bold">
                  <span>{MEAL_ICON[meal]}</span> {MEAL_LABELS[meal]}
                </div>
                <button onClick={() => setPickerMeal(meal)} className="flex items-center gap-1 text-xs font-semibold text-accent">
                  <IconPlus width={14} height={14} /> Aggiungi
                </button>
              </div>
              {mealItems.length > 0 && (
                <div className="divide-y divide-border border-t border-border">
                  {mealItems.map(({ it, index }) => {
                    const m = itemMacros(it)
                    return (
                      <div key={index} className="flex items-center gap-2 px-3 py-2">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{it.foodName}</div>
                          <div className="text-[11px] tabular-nums text-faint">
                            {Math.round(m.kcal)} kcal · P {Math.round(m.protein)} · C {Math.round(m.carbs)} · G {Math.round(m.fat)}
                          </div>
                        </div>
                        <div className="w-28 shrink-0">
                          <Stepper value={it.grams} onChange={(v) => void updateLoggedItem(today, index, v)} step={10} min={0} max={2000} suffix="g" />
                        </div>
                        <button
                          onClick={() => void removeLoggedItem(today, index)}
                          className="btn btn-ghost grid h-8 w-8 shrink-0 place-items-center rounded-lg text-faint"
                          aria-label="Rimuovi alimento"
                        >
                          <IconTrash width={15} height={15} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          )
        })}
      </div>

      {/* Close-day CTA */}
      <div className="mt-5">
        {closed ? (
          <div className="card flex items-center justify-center gap-2 py-3.5 text-sm font-semibold text-success">
            <IconCheck width={18} height={18} /> Giornata chiusa · +{log?.xpEarned ?? 0} XP
          </div>
        ) : (
          <button
            onClick={onClose}
            disabled={items.length === 0 || closing}
            className="btn btn-primary w-full gap-2 py-3.5 text-base disabled:opacity-40"
          >
            <IconCheck width={20} height={20} />
            {closing ? 'Chiusura…' : 'Chiudi giornata'}
          </button>
        )}
      </div>

      <FoodPicker
        open={pickerMeal !== null}
        onClose={() => setPickerMeal(null)}
        onPick={onPick}
        title={pickerMeal ? `Aggiungi a ${MEAL_LABELS[pickerMeal]}` : 'Aggiungi alimento'}
      />
    </div>
  )
}
