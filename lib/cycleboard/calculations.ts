import { upgradeBonus, type GrowthModel, type GrowTable, type Rarity, rarityPrices } from './db'

export function growthMinutes(baseMinutes: number, table: Pick<GrowTable, 'upgrades' | 'model' | 'customDurationMinutes'>, model: GrowthModel = table.model) {
  const bonus = table.upgrades.reduce((total, name) => total + (upgradeBonus[name] ?? 0), 0)
  if (model === 'custom') return Math.max(1, table.customDurationMinutes ?? baseMinutes)
  if (model === 'reduction') return Math.max(1, baseMinutes * (1 - bonus))
  return Math.max(1, baseMinutes / (1 + bonus))
}

export function yieldScenario(bushCount: number, minBags: number, avgBags: number, maxBags: number, rarity: Rarity, durationMinutes: number) {
  const cyclesPerHour = 60 / Math.max(1, durationMinutes)
  const floor = Math.max(0, minBags)
  const ceiling = Math.max(floor, maxBags)
  const average = Math.min(ceiling, Math.max(floor, avgBags))
  const count = Math.max(0, bushCount)
  const min = count * floor
  const expected = count * average
  const max = count * ceiling
  const price = rarityPrices[rarity]
  return {
    minBags: min, expectedBags: expected, maxBags: max,
    minRevenue: min * price, expectedRevenue: expected * price, maxRevenue: max * price,
    revenuePerHour: expected * cyclesPerHour * price,
    revenuePerDay: expected * cyclesPerHour * 24 * price,
    revenuePerWeek: expected * cyclesPerHour * 168 * price,
  }
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number.isFinite(value) ? value : 0)
}

export function remainingSeconds(readyAt: string, now = Date.now()) {
  return Math.max(0, Math.ceil((new Date(readyAt).getTime() - now) / 1000))
}

export function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return hours > 0 ? `${hours}h ${String(minutes).padStart(2, '0')}m` : `${minutes}m ${String(secs).padStart(2, '0')}s`
}
