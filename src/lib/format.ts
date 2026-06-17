export function formatWeight(kg: number): string {
  if (!kg) return 'Corpo libero'
  return `${trimNum(kg)} kg`
}

/** Big lifetime volumes read better in tonnes. */
export function formatVolume(kg: number): string {
  if (kg >= 1000) return `${trimNum(Math.round((kg / 1000) * 10) / 10)} t`
  return `${trimNum(Math.round(kg))} kg`
}

export function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`
  return `${m}:${String(sec).padStart(2, '0')}`
}

/** Compact mm:ss used by the rest timer. */
export function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec))
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('it-IT').format(Math.round(n))
}

function trimNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1)
}
