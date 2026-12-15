import { describe, expect, it } from 'vitest'
import { filterHarvestHistory, type HarvestHistoryFilters } from './history'
import type { HarvestRecord } from './db'

const filters: HarvestHistoryFilters = { search: '', rarity: 'all', tableId: '', fromDate: '', toDate: '', sortOrder: 'newest' }
const records: HarvestRecord[] = [
  { id: 'h1', cycleId: 'c1', tableId: 'table-1', slotId: 'table-1-slot-1', rarity: 'Uncommon', bags: 2, growthMinutes: 60, recordedAt: '2026-12-14T12:00:00.000Z', notes: 'morning run' },
  { id: 'h2', cycleId: 'c2', tableId: 'table-2', slotId: 'table-2-slot-3', rarity: 'Epic', bags: 4, growthMinutes: 48, recordedAt: '2026-12-15T12:00:00.000Z', notes: 'late run' },
  { id: 'h3', cycleId: 'c3', tableId: 'table-1', slotId: 'table-1-slot-2', rarity: 'Uncommon', bags: 3, growthMinutes: 60, recordedAt: '2026-12-15T15:00:00.000Z', notes: 'evening' },
]

describe('harvest history filters', () => {
  it('combines search, rarity, table, and inclusive date filters', () => {
    const result = filterHarvestHistory(records, { ...filters, search: 'evening', rarity: 'Uncommon', tableId: 'table-1', fromDate: '2026-12-15', toDate: '2026-12-15' })
    expect(result.map((record) => record.id)).toEqual(['h3'])
  })

  it('sorts dates in both directions', () => {
    expect(filterHarvestHistory(records, filters).map((record) => record.id)).toEqual(['h3', 'h2', 'h1'])
    expect(filterHarvestHistory(records, { ...filters, sortOrder: 'oldest' }).map((record) => record.id)).toEqual(['h1', 'h2', 'h3'])
  })

  it('returns an empty result when no records match', () => {
    expect(filterHarvestHistory(records, { ...filters, rarity: 'Legendary' })).toEqual([])
  })
})
