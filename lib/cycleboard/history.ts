import type { HarvestRecord, Rarity } from './db'

export interface HarvestHistoryFilters {
  search: string
  rarity: Rarity | 'all'
  tableId: string
  fromDate: string
  toDate: string
  sortOrder: 'newest' | 'oldest'
}

export function filterHarvestHistory(records: HarvestRecord[], filters: HarvestHistoryFilters) {
  const query = filters.search.trim().toLocaleLowerCase('ar')
  return records.filter((record) => {
    const date = record.recordedAt.slice(0, 10)
    const searchable = `${record.rarity} ${record.tableId} ${record.slotId} ${record.bags} ${record.notes}`.toLocaleLowerCase('ar')
    return (!query || searchable.includes(query))
      && (filters.rarity === 'all' || record.rarity === filters.rarity)
      && (!filters.tableId || record.tableId === filters.tableId)
      && (!filters.fromDate || date >= filters.fromDate)
      && (!filters.toDate || date <= filters.toDate)
  }).sort((first, second) => filters.sortOrder === 'newest'
    ? second.recordedAt.localeCompare(first.recordedAt)
    : first.recordedAt.localeCompare(second.recordedAt))
}
