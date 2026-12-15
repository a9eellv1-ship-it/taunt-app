import { z } from 'zod'
import { db, type ActivityEvent, type AppSetting, type GrowSlot, type GrowTable, type GrowthCycle, type GrowthSession, type HarvestRecord, type InventoryItem, type SaleRecord, type SessionEvent } from './db'

const iso = z.string().datetime()
const rarity = z.enum(['Uncommon', 'Epic', 'Legendary'])
const backupSchema = z.object({
  formatVersion: z.literal(1), appVersion: z.string(), exportedAt: iso, schemaVersion: z.number().int(),
  data: z.object({
    tables: z.array(z.object({ id: z.string().min(1), number: z.number().int().min(1).max(24), name: z.string().max(80), upgrades: z.array(z.string().max(40)).max(8), model: z.enum(['additive', 'reduction', 'custom']), customDurationMinutes: z.number().positive().nullable(), notes: z.string().max(2000) })),
    slots: z.array(z.object({ id: z.string().min(1), tableId: z.string().min(1), position: z.number().int().min(1).max(24), rarity: rarity.nullable(), notes: z.string().max(2000), createdAt: iso })),
    cycles: z.array(z.object({ id: z.string(), tableId: z.string(), slotId: z.string(), sessionId: z.string().optional(), rarity, status: z.enum(['running', 'paused', 'expected', 'completed', 'cancelled']), startedAt: iso, readyAt: iso, durationSeconds: z.number().nonnegative(), pausedRemainingSeconds: z.number().nonnegative().nullable(), completedAt: iso.nullable(), notes: z.string().max(2000) })),
    harvests: z.array(z.object({ id: z.string(), cycleId: z.string(), sessionId: z.string().optional(), tableId: z.string(), slotId: z.string(), rarity, bags: z.number().int().nonnegative(), growthMinutes: z.number().nonnegative(), recordedAt: iso, notes: z.string().max(2000) })),
    sales: z.array(z.object({ id: z.string(), sessionId: z.string().optional(), itemType: z.string().max(80), rarity, quantity: z.number().positive(), pricePerUnit: z.number().nonnegative(), total: z.number().nonnegative(), destination: z.string().max(80), recordedAt: iso, notes: z.string().max(2000) })),
    inventory: z.array(z.object({ id: z.string(), type: z.string().max(80), rarity, quantity: z.number().nonnegative() })),
    events: z.array(z.object({ id: z.string(), sessionId: z.string().optional(), kind: z.string().max(80), label: z.string().max(300), createdAt: iso })),
    settings: z.array(z.object({ id: z.string().max(100), value: z.unknown() })),
    sessions: z.array(z.object({ id: z.string(), name: z.string().min(1).max(80), status: z.enum(['active', 'completed']), startedAt: iso, endedAt: iso.nullable(), tableIds: z.array(z.string()), notes: z.string().max(1000), report: z.object({ cyclesRecorded: z.number().int().nonnegative(), harvestCount: z.number().int().nonnegative(), bagsReceived: z.number().int().nonnegative(), salesRecorded: z.number().int().nonnegative(), expectedRevenue: z.number().nonnegative(), actualRevenue: z.number().nonnegative() }).nullable() })).optional().default([]),
    sessionEvents: z.array(z.object({ id: z.string(), sessionId: z.string(), kind: z.string().max(80), label: z.string().max(300), createdAt: iso, tableId: z.string().optional(), recordId: z.string().optional() })).optional().default([]),
  }),
})

export type BackupData = { tables: GrowTable[]; slots: GrowSlot[]; cycles: GrowthCycle[]; harvests: HarvestRecord[]; sales: SaleRecord[]; inventory: InventoryItem[]; events: ActivityEvent[]; settings: AppSetting[]; sessions: GrowthSession[]; sessionEvents: SessionEvent[] }
const storeNames = ['tables', 'slots', 'cycles', 'harvests', 'sales', 'inventory', 'events', 'settings', 'sessions', 'sessionEvents'] as const

export async function createBackup() {
  return {
    formatVersion: 1 as const, appVersion: '1.0.0', exportedAt: new Date().toISOString(), schemaVersion: 2,
    data: {
      tables: await db.growTables.toArray(), slots: await db.slots.toArray(), cycles: await db.cycles.toArray(),
      harvests: await db.harvests.toArray(), sales: await db.sales.toArray(), inventory: await db.inventory.toArray(),
      events: await db.events.toArray(), settings: await db.settings.toArray(),
      sessions: await db.sessions.toArray(), sessionEvents: await db.sessionEvents.toArray(),
    },
  }
}

export function validateBackup(input: unknown): BackupData {
  const parsed = backupSchema.safeParse(input)
  if (!parsed.success) throw new Error('النسخة الاحتياطية غير صالحة أو لا تتوافق مع CYCLEBOARD.')
  const data = parsed.data.data as BackupData
  const totalRecords = storeNames.reduce((sum, name) => sum + data[name].length, 0)
  if (totalRecords > 50000 || data.tables.length > 24 || data.slots.length > 576) throw new Error('النسخة تتجاوز حدود الحجم الآمن.')
  const tableIds = new Set(data.tables.map((table) => table.id))
  const slotIds = new Set(data.slots.map((slot) => slot.id))
  const sessionIds = new Set(data.sessions.map((session) => session.id))
  if (data.sessions.filter((session) => session.status === 'active').length > 1) throw new Error('تحتوي النسخة على أكثر من جلسة نشطة.')
  if (data.sessions.some((session) => session.tableIds.some((tableId) => !tableIds.has(tableId)))) throw new Error('تحتوي جلسة على طاولة غير موجودة.')
  if (data.slots.some((slot) => !tableIds.has(slot.tableId)) || data.cycles.some((cycle) => !tableIds.has(cycle.tableId) || !slotIds.has(cycle.slotId))) throw new Error('تحتوي النسخة على مراجع طاولات أو فتحات غير موجودة.')
  if (data.cycles.some((record) => record.sessionId && !sessionIds.has(record.sessionId)) || data.harvests.some((record) => record.sessionId && !sessionIds.has(record.sessionId)) || data.sales.some((record) => record.sessionId && !sessionIds.has(record.sessionId)) || data.events.some((record) => record.sessionId && !sessionIds.has(record.sessionId)) || data.sessionEvents.some((record) => !sessionIds.has(record.sessionId))) throw new Error('تحتوي النسخة على نشاط مرتبط بجلسة غير موجودة.')
  for (const name of storeNames) {
    const ids = data[name].map((record) => record.id)
    if (new Set(ids).size !== ids.length) throw new Error('تحتوي النسخة على سجلات مكررة ضمن مجموعة واحدة.')
  }
  return data
}

export async function previewBackup(data: BackupData) {
  const existing = await Promise.all([
    db.growTables.toCollection().primaryKeys(), db.slots.toCollection().primaryKeys(), db.cycles.toCollection().primaryKeys(),
    db.harvests.toCollection().primaryKeys(), db.sales.toCollection().primaryKeys(), db.inventory.toCollection().primaryKeys(),
    db.events.toCollection().primaryKeys(), db.settings.toCollection().primaryKeys(),
    db.sessions.toCollection().primaryKeys(), db.sessionEvents.toCollection().primaryKeys(),
  ])
  const existingIds = existing.map((ids) => new Set(ids.map(String)))
  const duplicates = storeNames.reduce((sum, name, index) => sum + data[name].filter((record) => existingIds[index]!.has(record.id)).length, 0)
  return { counts: Object.fromEntries(storeNames.map((name) => [name, data[name].length])), duplicates, total: storeNames.reduce((sum, name) => sum + data[name].length, 0) }
}

export async function restoreBackup(data: BackupData, mode: 'merge' | 'replace') {
  const existing = await Promise.all([
    db.growTables.toCollection().primaryKeys(), db.slots.toCollection().primaryKeys(), db.cycles.toCollection().primaryKeys(),
    db.harvests.toCollection().primaryKeys(), db.sales.toCollection().primaryKeys(), db.inventory.toCollection().primaryKeys(),
    db.events.toCollection().primaryKeys(), db.settings.toCollection().primaryKeys(),
    db.sessions.toCollection().primaryKeys(), db.sessionEvents.toCollection().primaryKeys(),
  ])
  const existingIds = existing.map((ids) => new Set(ids.map(String)))
  const duplicates = storeNames.reduce((sum, name, index) => sum + data[name].filter((record) => existingIds[index]!.has(record.id)).length, 0)
  const fresh = storeNames.map((name) => data[name])
  await db.transaction('rw', [db.growTables, db.slots, db.cycles, db.harvests, db.sales, db.inventory, db.events, db.settings, db.sessions, db.sessionEvents], async () => {
    const incomingActive = data.sessions.find((session) => session.status === 'active')
    const localActive = await db.sessions.where('status').equals('active').first()
    if (mode === 'merge' && incomingActive && localActive && incomingActive.id !== localActive.id) throw new Error('أنه الجلسة النشطة الحالية قبل دمج نسخة تحتوي جلسة نشطة أخرى.')
    if (mode === 'replace') await Promise.all([db.growTables.clear(), db.slots.clear(), db.cycles.clear(), db.harvests.clear(), db.sales.clear(), db.inventory.clear(), db.events.clear(), db.settings.clear(), db.sessions.clear(), db.sessionEvents.clear()])
    if (fresh[0]!.length) await db.growTables.bulkPut(fresh[0] as GrowTable[])
    if (fresh[1]!.length) await db.slots.bulkPut(fresh[1] as GrowSlot[])
    if (fresh[2]!.length) await db.cycles.bulkPut(fresh[2] as GrowthCycle[])
    if (fresh[3]!.length) await db.harvests.bulkPut(fresh[3] as HarvestRecord[])
    if (fresh[4]!.length) await db.sales.bulkPut(fresh[4] as SaleRecord[])
    if (fresh[5]!.length) await db.inventory.bulkPut(fresh[5] as InventoryItem[])
    if (fresh[6]!.length) await db.events.bulkPut(fresh[6] as ActivityEvent[])
    if (fresh[7]!.length) await db.settings.bulkPut(fresh[7] as AppSetting[])
    if (fresh[8]!.length) await db.sessions.bulkPut(fresh[8] as GrowthSession[])
    if (fresh[9]!.length) await db.sessionEvents.bulkPut(fresh[9] as SessionEvent[])
  })
  const total = fresh.reduce((sum, records) => sum + records.length, 0)
  return { duplicates, added: total - duplicates, updated: mode === 'merge' ? duplicates : 0, total, mode }

}

export function exportCsv(records: Array<Record<string, string | number>>, filename: string) {
  const headers = [...new Set(records.flatMap((record) => Object.keys(record)))]
  const quote = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`
  const csv = [headers.map(quote).join(','), ...records.map((record) => headers.map((key) => quote(record[key] ?? '')).join(','))].join('\r\n')
  download(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }), filename)
}

export function downloadJson(value: unknown) {
  download(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }), `cycleboard-backup-${new Date().toISOString().slice(0, 10)}.json`)
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
