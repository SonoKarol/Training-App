import type { Food, LoggedItem, MealType } from '../types'

// ── Macro maths ───────────────────────────────────────────────────────────────

export interface MacroTotals {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export const EMPTY_TOTALS: MacroTotals = { kcal: 0, protein: 0, carbs: 0, fat: 0 }

/** Macros actually contributed by a logged item (per-100 g snapshot × grams). */
export function itemMacros(item: Pick<LoggedItem, 'grams' | 'kcal' | 'protein' | 'carbs' | 'fat'>): MacroTotals {
  const f = item.grams / 100
  return {
    kcal: item.kcal * f,
    protein: item.protein * f,
    carbs: item.carbs * f,
    fat: item.fat * f,
  }
}

/** Build a logged item from a food + grams + meal, snapshotting its per-100 g macros. */
export function logItem(food: Food, meal: MealType, grams: number): LoggedItem {
  return {
    foodId: food.id,
    foodName: food.name,
    category: food.category,
    meal,
    grams,
    kcal: food.kcal,
    protein: food.protein,
    carbs: food.carbs,
    fat: food.fat,
  }
}

export function sumMacros(items: ReadonlyArray<LoggedItem>): MacroTotals {
  return items.reduce<MacroTotals>((acc, it) => {
    const m = itemMacros(it)
    acc.kcal += m.kcal
    acc.protein += m.protein
    acc.carbs += m.carbs
    acc.fat += m.fat
    return acc
  }, { ...EMPTY_TOTALS })
}

/** kcal implied by macros (Atwater 4/4/9) — handy when authoring foods/plans. */
export function kcalFromMacros(protein: number, carbs: number, fat: number): number {
  return Math.round(protein * 4 + carbs * 4 + fat * 9)
}

// ── Adherence ─────────────────────────────────────────────────────────────────

/** Tolerance bands that define "in target" for a day. */
export const ADHERENCE = {
  kcalTol: 0.1, // kcal within ±10 % of target
  proteinMin: 0.9, // protein at least 90 % of target (going over is fine)
  carbsTol: 0.2, // carbs within ±20 %
  fatTol: 0.2, // fat within ±20 %
} as const

export interface Adherence {
  kcal: number // ratio consumed / target (0..∞), 0 when no target
  protein: number
  carbs: number
  fat: number
  kcalInBand: boolean
  proteinHit: boolean
  carbsInBand: boolean
  fatInBand: boolean
  inBandCount: number // 0..4
  inTarget: boolean // the two macros that matter: kcal band + protein hit
}

function ratio(value: number, target: number): number {
  return target > 0 ? value / target : 0
}

function withinTol(value: number, target: number, tol: number): boolean {
  if (target <= 0) return true // no constraint set → trivially satisfied
  return Math.abs(value - target) <= tol * target
}

export function adherence(totals: MacroTotals, targets: MacroTotals): Adherence {
  const kcalInBand = withinTol(totals.kcal, targets.kcal, ADHERENCE.kcalTol)
  const proteinHit = targets.protein <= 0 || totals.protein >= ADHERENCE.proteinMin * targets.protein
  const carbsInBand = withinTol(totals.carbs, targets.carbs, ADHERENCE.carbsTol)
  const fatInBand = withinTol(totals.fat, targets.fat, ADHERENCE.fatTol)
  const inBandCount = [kcalInBand, proteinHit, carbsInBand, fatInBand].filter(Boolean).length
  return {
    kcal: ratio(totals.kcal, targets.kcal),
    protein: ratio(totals.protein, targets.protein),
    carbs: ratio(totals.carbs, targets.carbs),
    fat: ratio(totals.fat, targets.fat),
    kcalInBand,
    proteinHit,
    carbsInBand,
    fatInBand,
    inBandCount,
    inTarget: kcalInBand && proteinHit,
  }
}

export function isPerfectDay(a: Adherence): boolean {
  return a.inBandCount === 4
}

// ── XP economy (own curve reuses src/game/xp.ts level maths via the service) ──

export const NUTRI_XP = {
  perDay: 30, // closing a day with at least one item
  perItem: 4, // each food logged…
  itemCap: 12, // …up to this many
  macroInBand: 22, // each macro within its band
  perfectBonus: 50, // all four macros within band
  targetBonus: 40, // overall in target (kcal band + protein hit)
} as const

/** Base XP earned by closing a day, from its items and adherence. */
export function dayXp(itemCount: number, a: Adherence): number {
  if (itemCount === 0) return 0
  let xp = NUTRI_XP.perDay
  xp += Math.min(itemCount, NUTRI_XP.itemCap) * NUTRI_XP.perItem
  xp += a.inBandCount * NUTRI_XP.macroInBand
  if (isPerfectDay(a)) xp += NUTRI_XP.perfectBonus
  if (a.inTarget) xp += NUTRI_XP.targetBonus
  return xp
}

// ── Per-day stats feeding quests ─────────────────────────────────────────────

export interface NutritionDayStats {
  logDay: number // 1 if the day was closed with ≥1 item
  targetDay: number // 1 if overall in target
  kcalDay: number // 1 if kcal in band
  proteinDay: number // 1 if protein target hit
  carbDay: number // 1 if carbs in band
  fatDay: number // 1 if fat in band
  items: number // foods logged
  meals: number // distinct meal slots used
  protein: number // grams of protein eaten
}

export function dayStats(items: ReadonlyArray<LoggedItem>, a: Adherence, totals: MacroTotals): NutritionDayStats {
  const meals = new Set(items.map((i) => i.meal)).size
  const logged = items.length > 0 ? 1 : 0
  return {
    logDay: logged,
    targetDay: logged && a.inTarget ? 1 : 0,
    kcalDay: logged && a.kcalInBand ? 1 : 0,
    proteinDay: logged && a.proteinHit ? 1 : 0,
    carbDay: logged && a.carbsInBand ? 1 : 0,
    fatDay: logged && a.fatInBand ? 1 : 0,
    items: items.length,
    meals,
    protein: Math.round(totals.protein),
  }
}
