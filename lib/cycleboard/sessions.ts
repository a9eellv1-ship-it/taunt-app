import { rarityPrices, type GrowthCycle, type HarvestRecord, type SaleRecord } from './db'

export interface SessionReportInput {
  cycles: Pick<GrowthCycle, 'status' | 'rarity'>[]
  harvests: Pick<HarvestRecord, 'bags'>[]
  sales: Pick<SaleRecord, 'total'>[]
  averageBags?: number
}

export function calculateSessionReport({ cycles, harvests, sales, averageBags = 3 }: SessionReportInput) {
  const recordedCycles = cycles.filter((cycle) => cycle.status !== 'cancelled')
  const expectedRevenue = recordedCycles.reduce((total, cycle) => total + averageBags * rarityPrices[cycle.rarity], 0)
  return {
    cyclesRecorded: recordedCycles.length,
    harvestCount: harvests.length,
    bagsReceived: harvests.reduce((total, harvest) => total + harvest.bags, 0),
    salesRecorded: sales.length,
    expectedRevenue,
    actualRevenue: sales.reduce((total, sale) => total + sale.total, 0),
  }
}

