import { rarityPrices, type GrowthCycle, type HarvestRecord, type SaleRecord } from './db'

export interface SessionReportInput {
  cycles: Pick<GrowthCycle, 'status' | 'rarity' | 'tableId'>[]
  harvests: Pick<HarvestRecord, 'bags' | 'tableId'>[]
  sales: Pick<SaleRecord, 'total'>[]
  tableIds?: string[]
  averageBags?: number
}

export function calculateSessionReport({ cycles, harvests, sales, tableIds, averageBags = 3 }: SessionReportInput) {
  const selectedCycles = tableIds ? cycles.filter((cycle) => tableIds.includes(cycle.tableId)) : cycles
  const selectedHarvests = tableIds ? harvests.filter((harvest) => tableIds.includes(harvest.tableId)) : harvests
  const recordedCycles = selectedCycles.filter((cycle) => cycle.status !== 'cancelled')
  const expectedRevenue = recordedCycles.reduce((total, cycle) => total + averageBags * rarityPrices[cycle.rarity], 0)
  return {
    cyclesRecorded: recordedCycles.length,
    harvestCount: selectedHarvests.length,
    bagsReceived: selectedHarvests.reduce((total, harvest) => total + harvest.bags, 0),
    salesRecorded: sales.length,
    expectedRevenue,
    actualRevenue: sales.reduce((total, sale) => total + sale.total, 0),
  }
}

