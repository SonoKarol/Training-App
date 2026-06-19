import { useMemo, useState } from 'react'
import { db } from '../db/dexie'
import { useFoods } from '../db/hooks'
import { uid } from '../lib/id'
import { FOOD_CATEGORIES, type Food, type FoodCategory } from '../types'
import { IconPlus, IconSearch } from './icons'
import { Sheet } from './Sheet'

interface Props {
  open: boolean
  onClose: () => void
  onPick: (food: Food) => void
  title?: string
}

export function FoodPicker({ open, onClose, onPick, title = 'Aggiungi alimento' }: Props) {
  const foods = useFoods()
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [justAdded, setJustAdded] = useState<string | null>(null)

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = (foods ?? []).filter(
      (f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q),
    )
    const map = new Map<FoodCategory, Food[]>()
    for (const f of filtered) {
      const arr = map.get(f.category) ?? []
      arr.push(f)
      map.set(f.category, arr)
    }
    return [...map.entries()].sort(
      (a, b) => FOOD_CATEGORIES.indexOf(a[0]) - FOOD_CATEGORIES.indexOf(b[0]),
    )
  }, [foods, query])

  const pick = (food: Food) => {
    onPick(food)
    setJustAdded(food.id)
    setTimeout(() => setJustAdded((id) => (id === food.id ? null : id)), 700)
  }

  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="sticky top-0 z-10 -mx-4 -mt-4 mb-3 bg-surface/80 px-4 pb-3 pt-1 backdrop-blur">
        <div className="relative">
          <IconSearch width={16} height={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca alimento…"
            className="input w-full py-2.5 pl-9 pr-3"
          />
        </div>
        <button onClick={() => setCreating((v) => !v)} className="btn btn-ghost mt-2 w-full justify-center py-2 text-sm">
          <IconPlus width={16} height={16} /> Crea alimento personalizzato
        </button>
        {creating && <CustomFoodForm onCreated={(f) => { setCreating(false); pick(f) }} />}
      </div>

      <div className="space-y-4">
        {grouped.map(([category, items]) => (
          <div key={category}>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-faint">{category}</div>
            <div className="space-y-1.5">
              {items.map((food) => (
                <button
                  key={food.id}
                  onClick={() => pick(food)}
                  className="flex w-full items-center justify-between rounded-xl border border-border bg-white/4 px-3 py-2.5 text-left transition-colors hover:bg-white/8"
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {food.name}
                      {food.isCustom && <span className="chip text-[9px]">custom</span>}
                    </span>
                    <span className="text-[10px] text-faint">
                      {food.kcal} kcal · P {food.protein} · C {food.carbs} · G {food.fat} / 100g
                    </span>
                  </span>
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors ${
                      justAdded === food.id ? 'bg-success text-white' : 'bg-accent/15 text-accent'
                    }`}
                  >
                    {justAdded === food.id ? '✓' : <IconPlus width={16} height={16} />}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
        {grouped.length === 0 && <p className="py-8 text-center text-sm text-muted">Nessun alimento trovato.</p>}
      </div>
    </Sheet>
  )
}

function CustomFoodForm({ onCreated }: { onCreated: (food: Food) => void }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState<FoodCategory>('Proteici')
  const [kcal, setKcal] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')

  const num = (v: string) => Math.max(0, parseFloat(v) || 0)

  const save = async () => {
    const trimmed = name.trim()
    if (!trimmed) return
    const food: Food = {
      id: uid(),
      name: trimmed,
      category,
      kcal: num(kcal),
      protein: num(protein),
      carbs: num(carbs),
      fat: num(fat),
      isCustom: true,
    }
    await db.foods.add(food)
    onCreated(food)
  }

  return (
    <div className="mt-2 space-y-2 rounded-xl border border-border bg-white/4 p-3">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome alimento" className="input w-full px-3 py-2 text-sm" />
      <select value={category} onChange={(e) => setCategory(e.target.value as FoodCategory)} className="input w-full px-2 py-2 text-sm">
        {FOOD_CATEGORIES.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <div className="text-[10px] uppercase tracking-wider text-faint">Valori per 100 g</div>
      <div className="grid grid-cols-4 gap-1.5">
        <input value={kcal} onChange={(e) => setKcal(e.target.value)} inputMode="decimal" placeholder="kcal" className="input w-full px-1 py-2 text-center text-sm" />
        <input value={protein} onChange={(e) => setProtein(e.target.value)} inputMode="decimal" placeholder="Prot" className="input w-full px-1 py-2 text-center text-sm" />
        <input value={carbs} onChange={(e) => setCarbs(e.target.value)} inputMode="decimal" placeholder="Carb" className="input w-full px-1 py-2 text-center text-sm" />
        <input value={fat} onChange={(e) => setFat(e.target.value)} inputMode="decimal" placeholder="Gras" className="input w-full px-1 py-2 text-center text-sm" />
      </div>
      <button onClick={save} disabled={!name.trim()} className="btn btn-primary w-full py-2 text-sm disabled:opacity-40">
        Crea e aggiungi
      </button>
    </div>
  )
}
