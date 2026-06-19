import { create } from 'zustand'
import { uid } from '../lib/id'
import type { NutritionResult, SessionResult } from '../types'

export type ToastKind = 'achievement' | 'quest' | 'pr' | 'streak' | 'freeze' | 'info'

export interface FxToast {
  id: string
  kind: ToastKind
  icon: string
  title: string
  subtitle?: string
}

interface FxState {
  toasts: FxToast[]
  levelUp: { from: number; to: number; xp: number } | null
  push: (t: Omit<FxToast, 'id'>) => void
  dismiss: (id: string) => void
  closeLevelUp: () => void
  celebrate: (r: SessionResult) => void
  celebrateNutrition: (r: NutritionResult) => void
}

export const useFxStore = create<FxState>((set, get) => ({
  toasts: [],
  levelUp: null,

  push: (t) => set((s) => ({ toasts: [...s.toasts, { ...t, id: uid() }] })),
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  closeLevelUp: () => set({ levelUp: null }),

  celebrate: (r) => {
    const { push } = get()

    for (const pr of r.prs) {
      push({
        kind: 'pr',
        icon: '⭐',
        title: 'Nuovo record!',
        subtitle: `${pr.exerciseName} — ${pr.weight} kg × ${pr.reps}`,
      })
    }

    for (const q of r.completedQuests) {
      push({ kind: 'quest', icon: q.icon, title: 'Quest completata', subtitle: `${q.title} · +${q.rewardXp} XP` })
    }

    for (const a of r.newAchievements) {
      push({
        kind: 'achievement',
        icon: a.icon,
        title: 'Achievement sbloccato',
        subtitle: a.xpReward > 0 ? `${a.title} · +${a.xpReward} XP` : a.title,
      })
    }

    if (r.streakIncreased && r.streak > 1) {
      push({ kind: 'streak', icon: '🔥', title: `Streak di ${r.streak} giorni`, subtitle: 'Continua così!' })
    }

    if (r.freezeEarned) {
      push({ kind: 'freeze', icon: '❄️', title: 'Recupero streak ottenuto', subtitle: 'Un giorno di pausa è coperto' })
    }

    if (r.leveledUp) {
      set({ levelUp: { from: r.fromLevel, to: r.toLevel, xp: r.xpEarned } })
    }
  },

  celebrateNutrition: (r) => {
    const { push } = get()

    if (r.alreadyLogged) {
      push({ kind: 'info', icon: '✅', title: 'Giornata aggiornata', subtitle: 'I totali sono stati ricalcolati' })
      return
    }

    if (r.perfectDay) {
      push({ kind: 'pr', icon: '✨', title: 'Giornata perfetta!', subtitle: 'Tutti i macro nel range' })
    } else if (r.inTarget) {
      push({ kind: 'pr', icon: '🎯', title: 'Giornata in target', subtitle: `+${r.baseXp} XP` })
    }

    for (const q of r.completedQuests) {
      push({ kind: 'quest', icon: q.icon, title: 'Quest completata', subtitle: `${q.title} · +${q.rewardXp} XP` })
    }

    for (const a of r.newAchievements) {
      push({
        kind: 'achievement',
        icon: a.icon,
        title: 'Achievement sbloccato',
        subtitle: a.xpReward > 0 ? `${a.title} · +${a.xpReward} XP` : a.title,
      })
    }

    if (r.streakIncreased && r.streak > 1) {
      push({ kind: 'streak', icon: '🔥', title: `Streak di ${r.streak} giorni`, subtitle: 'Alimentazione on point!' })
    }

    if (r.freezeEarned) {
      push({ kind: 'freeze', icon: '❄️', title: 'Recupero streak ottenuto', subtitle: 'Un giorno di pausa è coperto' })
    }

    if (r.leveledUp) {
      set({ levelUp: { from: r.fromLevel, to: r.toLevel, xp: r.xpEarned } })
    }
  },
}))
