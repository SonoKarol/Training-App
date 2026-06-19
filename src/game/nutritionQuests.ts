import { generateQuests, type QuestTemplate } from './quests'
import type { Quest } from '../types'

// Nutrition quests reuse the workout quest engine (deterministic generation +
// advanceQuest) but with their own templates and metrics. They live in a
// separate Dexie table so the two modules never share progress.

const DAILY_TEMPLATES: QuestTemplate[] = [
  { key: 'n-log', title: 'Diario di oggi', description: 'Registra almeno 3 alimenti.', icon: '📝', metric: 'items', goal: 3, rewardXp: 40 },
  { key: 'n-meals', title: 'Tre pasti', description: 'Registra 3 pasti diversi.', icon: '🍽️', metric: 'meals', goal: 3, rewardXp: 45 },
  { key: 'n-protein', title: 'Quota proteica', description: 'Raggiungi il target di proteine.', icon: '🍗', metric: 'proteinDay', goal: 1, rewardXp: 55 },
  { key: 'n-kcal', title: 'Calorie a segno', description: 'Resta nel range calorico.', icon: '🔥', metric: 'kcalDay', goal: 1, rewardXp: 55 },
  { key: 'n-target', title: 'Giornata in target', description: 'Chiudi la giornata rispettando i target.', icon: '🎯', metric: 'targetDay', goal: 1, rewardXp: 70 },
]

const WEEKLY_TEMPLATES: QuestTemplate[] = [
  { key: 'wn-logdays', title: 'Costanza alimentare', description: 'Registra 5 giorni questa settimana.', icon: '📅', metric: 'logDay', goal: 5, rewardXp: 220 },
  { key: 'wn-targetdays', title: 'Settimana in target', description: 'Resta in target per 3 giorni.', icon: '✅', metric: 'targetDay', goal: 3, rewardXp: 240 },
  { key: 'wn-proteindays', title: 'Proteine OK', description: 'Raggiungi le proteine in 4 giorni.', icon: '🥩', metric: 'proteinDay', goal: 4, rewardXp: 230 },
  { key: 'wn-kcaldays', title: 'Calorie sotto controllo', description: '5 giorni nel range calorico.', icon: '⚖️', metric: 'kcalDay', goal: 5, rewardXp: 240 },
]

export function generateNutritionDailyQuests(dayKey: string, now: number = Date.now()): Quest[] {
  return generateQuests(DAILY_TEMPLATES, 'daily', dayKey, 2, 'n-daily:' + dayKey, now)
}

export function generateNutritionWeeklyQuests(weekKey: string, now: number = Date.now()): Quest[] {
  return generateQuests(WEEKLY_TEMPLATES, 'weekly', weekKey, 2, 'n-weekly:' + weekKey, now)
}
