import type { Quest, QuestMetric, QuestType, SessionEntry } from '../types'

// ── Deterministic RNG so a given day/week always produces the same quests ─────
export function hashString(s: string): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function pickN<T>(items: readonly T[], n: number, rng: () => number): T[] {
  const pool = [...items]
  const out: T[] = []
  while (out.length < n && pool.length > 0) {
    const i = Math.floor(rng() * pool.length)
    out.push(pool.splice(i, 1)[0])
  }
  return out
}

export interface QuestTemplate {
  key: string
  title: string
  description: string
  icon: string
  metric: QuestMetric
  goal: number
  rewardXp: number
}

const DAILY_TEMPLATES: QuestTemplate[] = [
  { key: 'd-session', title: 'Presentati', description: 'Completa 1 allenamento oggi.', icon: '✅', metric: 'sessions', goal: 1, rewardXp: 60 },
  { key: 'd-sets', title: 'Macina Serie', description: 'Completa 12 serie.', icon: '🔁', metric: 'sets', goal: 12, rewardXp: 50 },
  { key: 'd-volume', title: 'Sollevatore', description: 'Solleva 2.000 kg di volume.', icon: '🪨', metric: 'volume', goal: 2000, rewardXp: 55 },
  { key: 'd-reps', title: 'Ripetizioni', description: 'Esegui 80 ripetizioni.', icon: '🔢', metric: 'reps', goal: 80, rewardXp: 45 },
  { key: 'd-duration', title: 'Resistenza', description: 'Allenati per 25 minuti.', icon: '⏳', metric: 'duration', goal: 1500, rewardXp: 50 },
  { key: 'd-exercises', title: 'Varietà', description: 'Esegui 4 esercizi diversi.', icon: '🎲', metric: 'exercises', goal: 4, rewardXp: 45 },
]

const WEEKLY_TEMPLATES: QuestTemplate[] = [
  { key: 'w-sessions', title: 'Costanza', description: 'Completa 3 allenamenti questa settimana.', icon: '📅', metric: 'sessions', goal: 3, rewardXp: 220 },
  { key: 'w-volume', title: 'Mole di Lavoro', description: 'Solleva 12.000 kg questa settimana.', icon: '🏔️', metric: 'volume', goal: 12000, rewardXp: 260 },
  { key: 'w-sets', title: 'Instancabile', description: 'Completa 60 serie questa settimana.', icon: '🔥', metric: 'sets', goal: 60, rewardXp: 200 },
  { key: 'w-exercises', title: 'Esploratore', description: 'Esegui 14 esercizi questa settimana.', icon: '🧭', metric: 'exercises', goal: 14, rewardXp: 200 },
  { key: 'w-duration', title: 'Tempo in Palestra', description: 'Accumula 2 ore di allenamento.', icon: '⌛', metric: 'duration', goal: 7200, rewardXp: 240 },
]

export function buildQuest(t: QuestTemplate, type: QuestType, periodKey: string, now: number): Quest {
  return {
    id: `${type}:${periodKey}:${t.key}`,
    type,
    title: t.title,
    description: t.description,
    icon: t.icon,
    metric: t.metric,
    goal: t.goal,
    progress: 0,
    rewardXp: t.rewardXp,
    completed: false,
    periodKey,
    createdAt: now,
  }
}

/**
 * Deterministically pick `count` quests for a period. The `seed` namespaces the
 * RNG so two modules sharing a periodKey still get independent selections.
 */
export function generateQuests(
  templates: readonly QuestTemplate[],
  type: QuestType,
  periodKey: string,
  count: number,
  seed: string,
  now: number,
): Quest[] {
  const rng = mulberry32(hashString(seed))
  return pickN(templates, count, rng).map((t) => buildQuest(t, type, periodKey, now))
}

export function generateDailyQuests(dayKey: string, now: number = Date.now()): Quest[] {
  return generateQuests(DAILY_TEMPLATES, 'daily', dayKey, 3, 'daily:' + dayKey, now)
}

export function generateWeeklyQuests(weekKey: string, now: number = Date.now()): Quest[] {
  return generateQuests(WEEKLY_TEMPLATES, 'weekly', weekKey, 2, 'weekly:' + weekKey, now)
}

// ── Per-session contribution ─────────────────────────────────────────────────

export interface SessionStats {
  sessions: number
  sets: number
  volume: number
  reps: number
  duration: number // seconds
  exercises: number // distinct exercises performed
}

export function sessionStats(entries: SessionEntry[], durationSec: number): SessionStats {
  let sets = 0
  let volume = 0
  let reps = 0
  const exerciseIds = new Set<string>()
  for (const entry of entries) {
    let entryHadSet = false
    for (const s of entry.sets) {
      if (!s.completed) continue
      sets += 1
      reps += s.reps
      if (s.weight > 0) volume += s.weight * s.reps
      entryHadSet = true
    }
    if (entryHadSet) exerciseIds.add(entry.exerciseId)
  }
  return {
    sessions: sets > 0 ? 1 : 0,
    sets,
    volume,
    reps,
    duration: durationSec,
    exercises: exerciseIds.size,
  }
}

function contribution(metric: QuestMetric, stats: Partial<Record<QuestMetric, number>>): number {
  return stats[metric] ?? 0
}

/**
 * Apply a period's stats to a quest. Returns a new quest object and whether it
 * transitioned to completed *in this call* (to fire the reward exactly once).
 * Works for any module: pass a stats record keyed by the quest's metric.
 */
export function advanceQuest(
  quest: Quest,
  stats: Partial<Record<QuestMetric, number>>,
): { quest: Quest; justCompleted: boolean } {
  if (quest.completed) return { quest, justCompleted: false }
  const progress = Math.min(quest.goal, quest.progress + contribution(quest.metric, stats))
  const completed = progress >= quest.goal
  return {
    quest: { ...quest, progress, completed },
    justCompleted: completed,
  }
}
