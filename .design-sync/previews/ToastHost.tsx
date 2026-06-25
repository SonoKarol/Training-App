// ToastHost — the top-anchored toast stack for achievements/PRs/quests/streaks.
// Reads useFxStore.toasts; we seed a few. Fixed-overlay (single card mode).
import { ToastHost, useFxStore } from 'train'

useFxStore.setState({
  toasts: [
    { id: 't1', kind: 'achievement', icon: '🏆', title: 'Obiettivo sbloccato', subtitle: 'Prima settimana completata' },
    { id: 't2', kind: 'pr', icon: '💪', title: 'Nuovo record!', subtitle: 'Panca piana · 70 kg' },
    { id: 't3', kind: 'streak', icon: '🔥', title: 'Streak x12', subtitle: 'Non mollare ora!' },
  ],
})

export function Stack() {
  return <ToastHost />
}
