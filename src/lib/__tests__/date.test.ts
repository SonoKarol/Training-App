import { describe, expect, it } from 'vitest'
import { addDaysKey, dateKey, daysBetween, isoWeekKey, parseKey } from '../date'

describe('date keys', () => {
  it('formats local Y-M-D with zero padding', () => {
    expect(dateKey(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(dateKey(new Date(2026, 11, 31))).toBe('2026-12-31')
  })

  it('round-trips through parseKey', () => {
    const key = '2026-06-17'
    expect(dateKey(parseKey(key))).toBe(key)
  })

  it('computes signed day gaps', () => {
    expect(daysBetween('2026-06-15', '2026-06-17')).toBe(2)
    expect(daysBetween('2026-06-17', '2026-06-15')).toBe(-2)
    expect(daysBetween('2026-06-17', '2026-06-17')).toBe(0)
  })

  it('crosses month boundaries correctly', () => {
    expect(daysBetween('2026-01-31', '2026-02-01')).toBe(1)
    expect(addDaysKey('2026-02-28', 1)).toBe('2026-03-01') // 2026 not a leap year
  })

  it('produces stable ISO week keys', () => {
    expect(isoWeekKey(new Date(2026, 0, 1))).toMatch(/^\d{4}-W\d{2}$/)
    // Same week → same key
    expect(isoWeekKey(new Date(2026, 5, 15))).toBe(isoWeekKey(new Date(2026, 5, 18)))
  })
})
