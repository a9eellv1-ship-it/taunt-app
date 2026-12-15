import Dexie, { type EntityTable } from 'dexie'

export type Rarity = 'Uncommon' | 'Epic' | 'Legendary'
export type GrowthModel = 'additive' | 'reduction' | 'custom'
export type CycleStatus = 'running' | 'paused' | 'expected' | 'completed' | 'cancelled'

export interface GrowTable {
  id: string
  number: number
  name: string
  upgrades: string[]
  model: GrowthModel
  customDurationMinutes: number | null
  notes: string
}
export interface GrowSlot {
  id: string
  tableId: string
  position: number
  rarity: Rarity | null
  notes: string
  createdAt: string
}
export interface SessionReport {
  cyclesRecorded: number
  harvestCount: number
  bagsReceived: number
  salesRecorded: number
  expectedRevenue: number
  actualRevenue: number
}
export interface GrowthSession {
  id: string
  name: string
  status: 'active' | 'completed'
  startedAt: string
  endedAt: string | null
  tableIds: string[]
  notes: string
  report: SessionReport | null
}
export interface SessionEvent {
  id: string
  sessionId: string
  kind: string
  label: string
  createdAt: string
  tableId?: string
  recordId?: string
}
export interface GrowthCycle {
  id: string
  tableId: string
  sessionId?: string
  slotId: string
  rarity: Rarity
  status: CycleStatus
  startedAt: string
  readyAt: string
  durationSeconds: number
  pausedRemainingSeconds: number | null
  completedAt: string | null
  notes: string
}
export interface HarvestRecord {
  id: string
  cycleId: string
  sessionId?: string
  tableId: string
  slotId: string
  rarity: Rarity
  bags: number
  growthMinutes: number
  recordedAt: string
  notes: string
}
export interface SaleRecord {
  id: string
  sessionId?: string
  itemType: string
  rarity: Rarity
  quantity: number
  pricePerUnit: number
  total: number
  destination: string
  recordedAt: string
  notes: string
}
export interface InventoryItem {
  id: string
  type: string
  rarity: Rarity
  quantity: number
}
export interface ActivityEvent {
  id: string
  sessionId?: string
  kind: string
  label: string
  createdAt: string
}
export interface AppSetting {
  id: string
  value: unknown
}

class CycleboardDatabase extends Dexie {
  growTables!: EntityTable<GrowTable, 'id'>
  slots!: EntityTable<GrowSlot, 'id'>
  cycles!: EntityTable<GrowthCycle, 'id'>
  harvests!: EntityTable<HarvestRecord, 'id'>
  sales!: EntityTable<SaleRecord, 'id'>
  inventory!: EntityTable<InventoryItem, 'id'>
  events!: EntityTable<ActivityEvent, 'id'>
  settings!: EntityTable<AppSetting, 'id'>
  sessions!: EntityTable<GrowthSession, 'id'>
  sessionEvents!: EntityTable<SessionEvent, 'id'>

  constructor() {
    super('cycleboard-local')
    this.version(1).stores({
      tables: 'id, number',
      slots: 'id, tableId, [tableId+position], rarity',
      cycles: 'id, tableId, slotId, status, readyAt, startedAt',
      harvests: 'id, cycleId, tableId, rarity, recordedAt',
      sales: 'id, rarity, recordedAt',
      inventory: 'id, type, rarity',
      events: 'id, kind, createdAt',
      settings: 'id',
    })
    this.version(2).stores({
      tables: 'id, number',
      slots: 'id, tableId, [tableId+position], rarity',
      cycles: 'id, tableId, slotId, status, readyAt, startedAt, sessionId',
      harvests: 'id, cycleId, tableId, rarity, recordedAt, sessionId',
      sales: 'id, rarity, recordedAt, sessionId',
      inventory: 'id, type, rarity',
      events: 'id, kind, createdAt, sessionId',
      settings: 'id',
      sessions: 'id, status, startedAt, endedAt',
      sessionEvents: 'id, sessionId, kind, createdAt',
    })
    this.growTables = this.table('tables') as EntityTable<GrowTable, 'id'>
    this.slots = this.table('slots') as EntityTable<GrowSlot, 'id'>
    this.cycles = this.table('cycles') as EntityTable<GrowthCycle, 'id'>
    this.harvests = this.table('harvests') as EntityTable<HarvestRecord, 'id'>
    this.sales = this.table('sales') as EntityTable<SaleRecord, 'id'>
    this.inventory = this.table('inventory') as EntityTable<InventoryItem, 'id'>
    this.events = this.table('events') as EntityTable<ActivityEvent, 'id'>
    this.settings = this.table('settings') as EntityTable<AppSetting, 'id'>
    this.sessions = this.table('sessions') as EntityTable<GrowthSession, 'id'>
    this.sessionEvents = this.table('sessionEvents') as EntityTable<SessionEvent, 'id'>
  }
}

export const db = new CycleboardDatabase()
export const rarityPrices: Record<Rarity, number> = { Uncommon: 4000, Epic: 6000, Legendary: 8000 }
export const rarityColors: Record<Rarity, string> = { Uncommon: 'uncommon', Epic: 'epic', Legendary: 'legendary' }
export const rarityList: Rarity[] = ['Uncommon', 'Epic', 'Legendary']
export const upgradeBonus: Record<string, number> = { Fan: 0.12, 'Water Pump': 0.14, 'UV Lamp': 0.24 }

export async function ensureDatabase() {
  if (await db.growTables.count()) return
  const tables: GrowTable[] = Array.from({ length: 6 }, (_, index) => ({
    id: `table-${index + 1}`, number: index + 1, name: `Grow Table ${String(index + 1).padStart(2, '0')}`,
    upgrades: [], model: 'additive', customDurationMinutes: null, notes: '',
  }))
  const slots: GrowSlot[] = tables.flatMap((table) => Array.from({ length: 6 }, (_, index) => ({
    id: `${table.id}-slot-${index + 1}`, tableId: table.id, position: index + 1,
    rarity: null,
    notes: '', createdAt: new Date().toISOString(),
  })))
  await db.transaction('rw', db.growTables, db.slots, db.inventory, db.settings, async () => {
    await db.growTables.bulkAdd(tables)
    await db.slots.bulkAdd(slots)
    await db.inventory.bulkAdd(rarityList.map((rarity) => ({ id: `bags-${rarity.toLowerCase()}`, type: 'Harvest Bags', rarity, quantity: 0 })))
    await db.settings.bulkAdd([
      { id: 'baseDurationMinutes', value: 60 }, { id: 'yieldMin', value: 2 }, { id: 'yieldMax', value: 4 },
      { id: 'yieldAverage', value: 3 }, { id: 'preferredModel', value: 'additive' }, { id: 'repeatingCycles', value: true },
    ])
  })
}

export async function logEvent(kind: string, label: string) {
  await db.events.add({ id: crypto.randomUUID(), kind, label, createdAt: new Date().toISOString() })
}
