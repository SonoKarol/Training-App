import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { db } from '../db/dexie'
import { kcalFromMacros } from '../game/nutrition'
import { uid } from '../lib/id'
import { Stepper } from '../components/Stepper'
import { IconApple, IconArrowLeft, IconBolt } from '../components/icons'
import type { MealPlan } from '../types'

const COLORS = ['#34d399', '#7c5cff', '#00e5cf', '#ff6b35', '#f0506e', '#ffd23f']

export function MealPlanEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const editing = Boolean(id)

  const [loaded, setLoaded] = useState(!editing)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [kcal, setKcal] = useState(2000)
  const [protein, setProtein] = useState(140)
  const [carbs, setCarbs] = useState(200)
  const [fat, setFat] = useState(65)

  useEffect(() => {
    if (!editing || loaded) return
    db.mealPlans.get(id!).then((p) => {
      if (!p) {
        navigate('/meal-plans')
        return
      }
      setName(p.name)
      setDescription(p.description ?? '')
      setColor(p.color ?? COLORS[0])
      setKcal(p.kcal)
      setProtein(p.protein)
      setCarbs(p.carbs)
      setFat(p.fat)
      setLoaded(true)
    })
  }, [editing, loaded, id, navigate])

  const impliedKcal = kcalFromMacros(protein, carbs, fat)

  const save = async () => {
    const trimmed = name.trim()
    if (!trimmed) return
    const now = Date.now()
    const existing = editing ? await db.mealPlans.get(id!) : undefined
    const plan: MealPlan = {
      id: editing ? id! : uid(),
      name: trimmed,
      description: description.trim() || undefined,
      color,
      kcal,
      protein,
      carbs,
      fat,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }
    await db.mealPlans.put(plan)
    navigate('/meal-plans')
  }

  const canSave = name.trim().length > 0

  return (
    <div className="min-h-[100dvh] pb-28">
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-bg/85 px-3 py-3 pt-safe backdrop-blur-xl">
        <button onClick={() => navigate('/meal-plans')} className="btn btn-ghost grid h-10 w-10 place-items-center rounded-xl">
          <IconArrowLeft width={20} height={20} />
        </button>
        <h1 className="flex-1 truncate text-lg font-bold">{editing ? 'Modifica piano' : 'Nuovo piano'}</h1>
        <button onClick={save} disabled={!canSave} className="btn btn-primary px-4 py-2 text-sm disabled:opacity-40">
          Salva
        </button>
      </header>

      <div className="mx-auto max-w-xl space-y-4 px-4 py-4">
        <div className="card space-y-3 p-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome del piano" className="input w-full px-3 py-2.5 text-base font-semibold" />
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

        <div className="card space-y-3 p-4">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-accent/15 text-accent">
              <IconApple width={18} height={18} />
            </div>
            <div className="text-sm font-bold">Obiettivi giornalieri</div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Stepper label="Calorie" value={kcal} onChange={setKcal} step={50} min={0} max={10000} suffix="kcal" />
            <Stepper label="Proteine" value={protein} onChange={setProtein} step={5} min={0} max={500} suffix="g" />
            <Stepper label="Carboidrati" value={carbs} onChange={setCarbs} step={5} min={0} max={800} suffix="g" />
            <Stepper label="Grassi" value={fat} onChange={setFat} step={5} min={0} max={400} suffix="g" />
          </div>

          <button
            onClick={() => setKcal(impliedKcal)}
            className="btn btn-ghost w-full justify-center gap-2 py-2 text-xs"
          >
            <IconBolt width={14} height={14} />
            Calcola calorie dai macro · {impliedKcal} kcal
          </button>
        </div>
      </div>
    </div>
  )
}
