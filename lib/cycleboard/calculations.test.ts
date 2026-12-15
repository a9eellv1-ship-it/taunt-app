import { describe, expect, it } from 'vitest'
import { formatDuration, formatMoney, growthMinutes, remainingSeconds, yieldScenario } from './calculations'
import type { GrowTable } from './db'

const table = (upgrades: string[], model: GrowTable['model'] = 'additive', customDurationMinutes: number | null = null): GrowTable => ({ id: 't1', number: 1, name: 'Table', upgrades, model, customDurationMinutes, notes: '' })

describe('growth duration models', () => {
  it('calculates additive speed bonuses', () => {
    expect(growthMinutes(60, table(['Fan', 'Water Pump']))).toBeCloseTo(47.619, 3)
  })
  it('calculates direct duration reduction separately', () => {
    expect(growthMinutes(60, table(['Fan', 'Water Pump'], 'reduction'))).toBeCloseTo(44.4, 3)
  })
  it('uses the custom measured duration when selected', () => {
    expect(growthMinutes(60, table(['UV Lamp'], 'custom', 37))).toBe(37)
  })
  it('applies each configured booster once', () => {
    expect(growthMinutes(60, table(['UV Lamp']))).toBeCloseTo(48.387, 2)
  })
})

describe('production scenarios', () => {
  it('calculates min, expected, maximum and revenue per time window', () => {
    const result = yieldScenario(2, 2, 3, 4, 'Epic', 60)
    expect(result).toMatchObject({ minBags: 4, expectedBags: 6, maxBags: 8, minRevenue: 24000, expectedRevenue: 36000, maxRevenue: 48000, revenuePerHour: 36000, revenuePerDay: 864000, revenuePerWeek: 6048000 })
  })
  it('clamps invalid average assumptions into the entered range', () => {
    expect(yieldScenario(1, 2, 50, 4, 'Uncommon', 60).expectedBags).toBe(4)
    expect(yieldScenario(1, 3, 1, 4, 'Uncommon', 60).expectedBags).toBe(3)
  })
  it('handles non-positive bush counts without negative revenue', () => {
    expect(yieldScenario(-1, 2, 3, 4, 'Legendary', 60).expectedRevenue).toBe(0)
  })
})

describe('formatting and timer utilities', () => {
  it('formats money and remaining time', () => {
    expect(formatMoney(4000)).toBe('$4,000')
    expect(remainingSeconds(new Date(11000).toISOString(), 10000)).toBe(1)
    expect(remainingSeconds(new Date(9000).toISOString(), 10000)).toBe(0)
    expect(formatDuration(3661)).toBe('1h 01m')
  })
})
