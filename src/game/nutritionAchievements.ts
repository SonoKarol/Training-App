import { evaluateRules, toDef, type Rule } from './achievements'
import type { AchievementDef } from '../types'

/** Everything the nutrition achievement rules can look at after a day is closed. */
export interface NutritionAchievementContext {
  totalDaysLogged: number
  totalDaysInTarget: number
  currentStreak: number
  longestStreak: number
  level: number
  perfectDay: boolean // all four macros within band today
  proteinHitToday: boolean
  itemsToday: number
}

const RULES: Rule<NutritionAchievementContext>[] = [
  // ── Milestones ──────────────────────────────────────────────────────────
  {
    id: 'n-first-day',
    title: 'Primo Boccone',
    description: 'Registra la tua prima giornata.',
    icon: '🍽️',
    category: 'milestone',
    tier: 'bronze',
    xpReward: 50,
    condition: (c) => c.totalDaysLogged >= 1,
  },
  {
    id: 'n-days-10',
    title: 'Diario Costante',
    description: 'Registra 10 giornate.',
    icon: '📒',
    category: 'milestone',
    tier: 'bronze',
    xpReward: 100,
    condition: (c) => c.totalDaysLogged >= 10,
  },
  {
    id: 'n-days-30',
    title: 'Abitudine Sana',
    description: 'Registra 30 giornate.',
    icon: '📚',
    category: 'milestone',
    tier: 'silver',
    xpReward: 250,
    condition: (c) => c.totalDaysLogged >= 30,
  },
  {
    id: 'n-days-100',
    title: 'Stile di Vita',
    description: 'Registra 100 giornate.',
    icon: '💯',
    category: 'milestone',
    tier: 'gold',
    xpReward: 750,
    condition: (c) => c.totalDaysLogged >= 100,
  },

  // ── In target ───────────────────────────────────────────────────────────
  {
    id: 'n-target-first',
    title: 'Centro!',
    description: 'Chiudi la prima giornata in target.',
    icon: '🎯',
    category: 'special',
    tier: 'bronze',
    xpReward: 80,
    condition: (c) => c.totalDaysInTarget >= 1,
  },
  {
    id: 'n-target-10',
    title: 'Mira Precisa',
    description: 'Resta in target per 10 giornate.',
    icon: '🏹',
    category: 'special',
    tier: 'silver',
    xpReward: 220,
    condition: (c) => c.totalDaysInTarget >= 10,
  },
  {
    id: 'n-perfect',
    title: 'Giornata Perfetta',
    description: 'Tutti i macro nel range in un solo giorno.',
    icon: '✨',
    category: 'special',
    tier: 'silver',
    xpReward: 150,
    condition: (c) => c.perfectDay,
  },

  // ── Streak ──────────────────────────────────────────────────────────────
  {
    id: 'n-streak-3',
    title: 'Tre in Fila',
    description: 'Streak di 3 giorni in target.',
    icon: '🔥',
    category: 'streak',
    tier: 'bronze',
    xpReward: 80,
    condition: (c) => c.currentStreak >= 3,
  },
  {
    id: 'n-streak-7',
    title: 'Settimana Pulita',
    description: 'Streak di 7 giorni in target.',
    icon: '🔥',
    category: 'streak',
    tier: 'silver',
    xpReward: 200,
    condition: (c) => c.currentStreak >= 7,
  },
  {
    id: 'n-streak-30',
    title: 'Disciplina Totale',
    description: 'Streak di 30 giorni in target.',
    icon: '⚡',
    category: 'streak',
    tier: 'gold',
    xpReward: 600,
    condition: (c) => c.currentStreak >= 30,
  },

  // ── Level ───────────────────────────────────────────────────────────────
  {
    id: 'n-level-5',
    title: 'Nutrizionista in Erba',
    description: 'Raggiungi il livello 5 nutrizione.',
    icon: '🥉',
    category: 'milestone',
    tier: 'bronze',
    xpReward: 0,
    condition: (c) => c.level >= 5,
  },
  {
    id: 'n-level-10',
    title: 'Chef del Benessere',
    description: 'Raggiungi il livello 10 nutrizione.',
    icon: '🥈',
    category: 'milestone',
    tier: 'silver',
    xpReward: 0,
    condition: (c) => c.level >= 10,
  },
]

export const NUTRITION_ACHIEVEMENTS: AchievementDef[] = RULES.map(toDef)

export function evaluateNutritionAchievements(
  ctx: NutritionAchievementContext,
  unlockedIds: ReadonlySet<string>,
): AchievementDef[] {
  return evaluateRules(RULES, ctx, unlockedIds)
}
