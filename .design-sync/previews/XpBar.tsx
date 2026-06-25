// XpBar — the level/experience progress bar. Prop-driven; levelProgress() derives
// the level, percentage and "XP to next" from totalXp.
import { XpBar } from 'train'

export function Large() {
  return (
    <div style={{ maxWidth: 360 }}>
      <XpBar totalXp={1450} />
    </div>
  )
}

export function HighLevel() {
  return (
    <div style={{ maxWidth: 360 }}>
      <XpBar totalXp={8400} />
    </div>
  )
}

export function Small() {
  return (
    <div style={{ maxWidth: 280 }}>
      <XpBar totalXp={1450} size="sm" />
    </div>
  )
}

export function CompactNoNumbers() {
  return (
    <div style={{ maxWidth: 220 }}>
      <XpBar totalXp={3200} size="sm" showNumbers={false} />
    </div>
  )
}
