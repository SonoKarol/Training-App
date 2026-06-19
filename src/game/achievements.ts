import type { AchievementDef } from '../types'

/** A rule = an achievement definition plus the predicate that unlocks it. */
export type Rule<C> = AchievementDef & { condition: (c: C) => boolean }

export function toDef(r: AchievementDef): AchievementDef {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    icon: r.icon,
    category: r.category,
    tier: r.tier,
    xpReward: r.xpReward,
  }
}

/**
 * Generic rule evaluator shared by the workout and nutrition modules: returns
 * the definitions whose condition is now met and that aren't already unlocked.
 */
export function evaluateRules<C>(
  rules: ReadonlyArray<Rule<C>>,
  ctx: C,
  unlockedIds: ReadonlySet<string>,
): AchievementDef[] {
  const result: AchievementDef[] = []
  for (const rule of rules) {
    if (unlockedIds.has(rule.id)) continue
    if (rule.condition(ctx)) result.push(toDef(rule))
  }
  return result
}

/** Everything the achievement rules can look at after a session is finished. */
export interface AchievementContext {
  totalWorkouts: number
  totalVolume: number // lifetime kg
  currentStreak: number
  longestStreak: number
  level: number
  prCountThisSession: number
  sessionVolume: number
  sessionDurationSec: number
  distinctMuscleGroups: number
  distinctExercises: number
  startHour: number // local hour the session started (0–23)
}

const RULES: Rule<AchievementContext>[] = [
  // ── Milestones ──────────────────────────────────────────────────────────
  {
    id: 'first-workout',
    title: 'Primo Passo',
    description: 'Completa il tuo primo allenamento.',
    icon: '🎯',
    category: 'milestone',
    tier: 'bronze',
    xpReward: 50,
    condition: (c) => c.totalWorkouts >= 1,
  },
  {
    id: 'workouts-10',
    title: 'Si Comincia',
    description: 'Completa 10 allenamenti.',
    icon: '🔟',
    category: 'milestone',
    tier: 'bronze',
    xpReward: 100,
    condition: (c) => c.totalWorkouts >= 10,
  },
  {
    id: 'workouts-25',
    title: 'Habitué',
    description: 'Completa 25 allenamenti.',
    icon: '🏋️',
    category: 'milestone',
    tier: 'silver',
    xpReward: 200,
    condition: (c) => c.totalWorkouts >= 25,
  },
  {
    id: 'workouts-50',
    title: 'Veterano',
    description: 'Completa 50 allenamenti.',
    icon: '🎖️',
    category: 'milestone',
    tier: 'silver',
    xpReward: 350,
    condition: (c) => c.totalWorkouts >= 50,
  },
  {
    id: 'workouts-100',
    title: 'Centurione',
    description: 'Completa 100 allenamenti.',
    icon: '💯',
    category: 'milestone',
    tier: 'gold',
    xpReward: 750,
    condition: (c) => c.totalWorkouts >= 100,
  },

  // ── Streak ──────────────────────────────────────────────────────────────
  {
    id: 'streak-3',
    title: 'In Carreggiata',
    description: 'Raggiungi una streak di 3 giorni.',
    icon: '🔥',
    category: 'streak',
    tier: 'bronze',
    xpReward: 80,
    condition: (c) => c.currentStreak >= 3,
  },
  {
    id: 'streak-7',
    title: 'Settimana di Fuoco',
    description: 'Raggiungi una streak di 7 giorni.',
    icon: '🔥',
    category: 'streak',
    tier: 'silver',
    xpReward: 200,
    condition: (c) => c.currentStreak >= 7,
  },
  {
    id: 'streak-30',
    title: 'Inarrestabile',
    description: 'Raggiungi una streak di 30 giorni.',
    icon: '⚡',
    category: 'streak',
    tier: 'gold',
    xpReward: 600,
    condition: (c) => c.currentStreak >= 30,
  },

  // ── Volume ──────────────────────────────────────────────────────────────
  {
    id: 'volume-1t',
    title: 'Una Tonnellata',
    description: 'Solleva 1.000 kg in totale.',
    icon: '🪨',
    category: 'volume',
    tier: 'bronze',
    xpReward: 80,
    condition: (c) => c.totalVolume >= 1_000,
  },
  {
    id: 'volume-10t',
    title: 'Forza della Natura',
    description: 'Solleva 10.000 kg in totale.',
    icon: '🏔️',
    category: 'volume',
    tier: 'silver',
    xpReward: 250,
    condition: (c) => c.totalVolume >= 10_000,
  },
  {
    id: 'volume-50t',
    title: 'Titano',
    description: 'Solleva 50.000 kg in totale.',
    icon: '🌋',
    category: 'volume',
    tier: 'gold',
    xpReward: 700,
    condition: (c) => c.totalVolume >= 50_000,
  },
  {
    id: 'big-session',
    title: 'Sessione Epica',
    description: 'Solleva 5.000 kg in un solo allenamento.',
    icon: '💪',
    category: 'volume',
    tier: 'silver',
    xpReward: 150,
    condition: (c) => c.sessionVolume >= 5_000,
  },

  // ── Strength / PR ─────────────────────────────────────────────────────────
  {
    id: 'first-pr',
    title: 'Nuovo Record',
    description: 'Stabilisci il tuo primo record personale.',
    icon: '⭐',
    category: 'strength',
    tier: 'bronze',
    xpReward: 80,
    condition: (c) => c.prCountThisSession >= 1,
  },
  {
    id: 'pr-machine',
    title: 'Macchina da PR',
    description: 'Batti 3 record personali in un solo allenamento.',
    icon: '🌟',
    category: 'strength',
    tier: 'gold',
    xpReward: 300,
    condition: (c) => c.prCountThisSession >= 3,
  },
  {
    id: 'level-5',
    title: 'Apprendista',
    description: 'Raggiungi il livello 5.',
    icon: '🥉',
    category: 'milestone',
    tier: 'bronze',
    xpReward: 0,
    condition: (c) => c.level >= 5,
  },
  {
    id: 'level-10',
    title: 'Guerriero',
    description: 'Raggiungi il livello 10.',
    icon: '🥈',
    category: 'milestone',
    tier: 'silver',
    xpReward: 0,
    condition: (c) => c.level >= 10,
  },
  {
    id: 'level-20',
    title: 'Leggenda',
    description: 'Raggiungi il livello 20.',
    icon: '🥇',
    category: 'milestone',
    tier: 'gold',
    xpReward: 0,
    condition: (c) => c.level >= 20,
  },

  // ── Special ─────────────────────────────────────────────────────────────
  {
    id: 'full-body',
    title: 'Tutto il Corpo',
    description: 'Allena 5 gruppi muscolari diversi in un allenamento.',
    icon: '🧬',
    category: 'special',
    tier: 'silver',
    xpReward: 150,
    condition: (c) => c.distinctMuscleGroups >= 5,
  },
  {
    id: 'early-bird',
    title: 'Mattiniero',
    description: "Inizia un allenamento prima delle 7 del mattino.",
    icon: '🌅',
    category: 'special',
    tier: 'bronze',
    xpReward: 100,
    condition: (c) => c.startHour < 7,
  },
  {
    id: 'night-owl',
    title: 'Gufo Notturno',
    description: 'Inizia un allenamento dopo le 22.',
    icon: '🌙',
    category: 'special',
    tier: 'bronze',
    xpReward: 100,
    condition: (c) => c.startHour >= 22,
  },
  {
    id: 'marathon',
    title: 'Maratoneta',
    description: 'Completa un allenamento di almeno 1 ora.',
    icon: '⏱️',
    category: 'special',
    tier: 'silver',
    xpReward: 150,
    condition: (c) => c.sessionDurationSec >= 3600,
  },
]

export const ACHIEVEMENTS: AchievementDef[] = RULES.map(toDef)

export const ACHIEVEMENTS_BY_ID: Record<string, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
)

/**
 * Returns the achievement definitions newly unlocked by this session
 * (condition met AND not already unlocked).
 */
export function evaluateAchievements(ctx: AchievementContext, unlockedIds: ReadonlySet<string>): AchievementDef[] {
  return evaluateRules(RULES, ctx, unlockedIds)
}
