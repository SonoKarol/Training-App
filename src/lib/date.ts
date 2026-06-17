// Local-time date helpers. All "keys" are 'YYYY-MM-DD' in the user's timezone,
// so a workout logged at 23:59 and another at 00:01 count as different days.

export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const todayKey = (d?: Date): string => dateKey(d ?? new Date())

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Calendar days from `aKey` to `bKey` (positive when b is later). */
export function daysBetween(aKey: string, bKey: string): number {
  const a = parseKey(aKey).getTime()
  const b = parseKey(bKey).getTime()
  return Math.round((b - a) / 86_400_000)
}

export function addDaysKey(key: string, n: number): string {
  const d = parseKey(key)
  d.setDate(d.getDate() + n)
  return dateKey(d)
}

/** ISO-8601 week key, e.g. '2026-W25'. Used to bucket weekly quests. */
export function isoWeekKey(d: Date = new Date()): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const dayNum = (date.getUTCDay() + 6) % 7 // Mon = 0
  date.setUTCDate(date.getUTCDate() - dayNum + 3) // Thursday of this week
  const year = date.getUTCFullYear()
  const firstThursday = new Date(Date.UTC(year, 0, 4))
  const firstDayNum = (firstThursday.getUTCDay() + 6) % 7
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNum + 3)
  const week = 1 + Math.round((date.getTime() - firstThursday.getTime()) / (7 * 86_400_000))
  return `${year}-W${String(week).padStart(2, '0')}`
}

const WEEKDAYS = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab']
const MONTHS = [
  'gen',
  'feb',
  'mar',
  'apr',
  'mag',
  'giu',
  'lug',
  'ago',
  'set',
  'ott',
  'nov',
  'dic',
]

export function weekdayShort(d: Date): string {
  return WEEKDAYS[d.getDay()]
}

export function formatDateShort(ts: number): string {
  const d = new Date(ts)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

export function formatDateLong(ts: number): string {
  const d = new Date(ts)
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function formatRelative(ts: number, now: number = Date.now()): string {
  const diff = daysBetween(dateKey(new Date(ts)), dateKey(new Date(now)))
  if (diff <= 0) return 'Oggi'
  if (diff === 1) return 'Ieri'
  if (diff < 7) return `${diff} giorni fa`
  if (diff < 14) return '1 settimana fa'
  if (diff < 30) return `${Math.floor(diff / 7)} settimane fa`
  return formatDateShort(ts)
}
