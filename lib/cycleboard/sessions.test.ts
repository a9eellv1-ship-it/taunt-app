import { describe, expect, it } from 'vitest'
import { calculateSessionReport } from './sessions'

describe('saved session report calculations', () => {
  it('summarizes cycles, manual harvests, bags, and actual sales', () => {
    const report = calculateSessionReport({
      cycles: [{ status: 'completed', rarity: 'Epic', tableId: 'table-1' }, { status: 'running', rarity: 'Uncommon', tableId: 'table-1' }],
      harvests: [{ bags: 4, tableId: 'table-1' }, { bags: 3, tableId: 'table-1' }],
      sales: [{ total: 12000 }, { total: 4000 }],
    })
    expect(report).toEqual({ cyclesRecorded: 2, harvestCount: 2, bagsReceived: 7, salesRecorded: 2, expectedRevenue: 30000, actualRevenue: 16000 })
  })

  it('does not count cancelled cycles in expected revenue', () => {
    const report = calculateSessionReport({
      cycles: [{ status: 'cancelled', rarity: 'Legendary', tableId: 'table-1' }, { status: 'completed', rarity: 'Uncommon', tableId: 'table-1' }],
      harvests: [], sales: [], averageBags: 2,
    })
    expect(report.cyclesRecorded).toBe(1)
    expect(report.expectedRevenue).toBe(8000)
  })

  it('recalculates a saved report only for its selected tables', () => {
    const report = calculateSessionReport({
      cycles: [{ status: 'completed', rarity: 'Uncommon', tableId: 'table-1' }, { status: 'completed', rarity: 'Epic', tableId: 'table-2' }],
      harvests: [{ bags: 4, tableId: 'table-1' }, { bags: 3, tableId: 'table-2' }],
      sales: [{ total: 8000 }],
      tableIds: ['table-1'],
    })
    expect(report).toEqual({ cyclesRecorded: 1, harvestCount: 1, bagsReceived: 4, salesRecorded: 1, expectedRevenue: 12000, actualRevenue: 8000 })
  })

  it('returns zeroed totals for a session without activity', () => {
    expect(calculateSessionReport({ cycles: [], harvests: [], sales: [] })).toEqual({ cyclesRecorded: 0, harvestCount: 0, bagsReceived: 0, salesRecorded: 0, expectedRevenue: 0, actualRevenue: 0 })
  })
})
