// QuestCard — a daily/weekly quest with an XP reward and a progress bar.
import { QuestCard } from 'train'

const base = { type: 'daily', metric: 'sets', periodKey: '2026-06-25', createdAt: Date.now() }

export function InProgress() {
  return (
    <div style={{ maxWidth: 360 }}>
      <QuestCard
        quest={{ ...base, id: 'q1', title: 'Forza del giorno', description: 'Completa 3 esercizi', icon: '💪', goal: 3, progress: 2, rewardXp: 50, completed: false }}
      />
    </div>
  )
}

export function Completed() {
  return (
    <div style={{ maxWidth: 360 }}>
      <QuestCard
        quest={{ ...base, id: 'q2', title: 'Maratoneta', description: 'Allenati 4 volte', icon: '🏃', goal: 4, progress: 4, rewardXp: 120, completed: true }}
      />
    </div>
  )
}
