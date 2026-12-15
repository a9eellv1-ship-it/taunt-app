'use client'

import { useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, ChevronDown, Clock3, Fan, Leaf, Pause, Play, Plus, RotateCcw, Settings2, Sprout, Trash2, Zap, X } from 'lucide-react'
import { db, rarityList, upgradeBonus, type GrowthCycle, type GrowthModel, type GrowSlot, type GrowTable, type Rarity } from '@/lib/cycleboard/db'
import { formatDuration, growthMinutes, remainingSeconds } from '@/lib/cycleboard/calculations'
import { useClock } from './use-clock'

const EMPTY_SLOTS: GrowSlot[] = []

export function GrowRoomPage() {
  const tables = useLiveQuery(() => db.growTables.orderBy('number').toArray(), []) ?? []
  const slotsResult = useLiveQuery(() => db.slots.toArray(), [])
  const slots = slotsResult ?? EMPTY_SLOTS
  const cycles = useLiveQuery(() => db.cycles.toArray(), []) ?? []
  const searchParams = useSearchParams()
  const [selectedTable, setSelectedTable] = useState(() => searchParams.get('table') ?? 'table-1')
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(() => searchParams.get('slot'))
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId) ?? null
  const now = useClock()
  const currentTable = tables.find((table) => table.id === selectedTable) ?? tables[0]
  const currentSlots = useMemo(() => slots.filter((slot) => slot.tableId === currentTable?.id).sort((a, b) => a.position - b.position), [slots, currentTable])
  const totalOccupied = slots.filter((slot) => slot.rarity).length

  async function assignRarity(slot: GrowSlot, rarity: Rarity | null) {
    await db.slots.update(slot.id, { rarity })
    await db.events.add({ id: crypto.randomUUID(), kind: 'configuration', label: rarity ? `تم تعيين ${rarity} في الفتحة ${slot.position}` : `تم إفراغ الفتحة ${slot.position}`, createdAt: new Date().toISOString() })
  }

  return <div className="cb-page">
    <div className="cb-page-heading"><div><div className="cb-eyebrow"><span className="cb-eyebrow-line" /> ROOM LAYOUT / 01</div><h1>غرفة <em>الزراعة</em></h1><p className="cb-lede">ست طاولات. ست وثلاثون فتحة. كل دورة موثقة يدويًا.</p></div><div className="cb-room-total"><span>إجمالي الإشغال</span><strong>{totalOccupied}<small>/{slots.length || 36}</small></strong><div className="cb-capacity-track"><span style={{ width: `${slots.length ? totalOccupied / slots.length * 100 : 0}%` }} /></div></div></div>
    <div className="cb-room-toolbar"><div className="cb-room-legend"><span><i className="legend-growing" /> تنمو</span><span><i className="legend-ready" /> جاهز متوقع</span><span><i className="legend-empty" /> فارغ</span></div><span className="cb-room-guard"><Leaf /> تحكم يدوي فقط · لا تفاعل مع اللعبة</span></div>
    <div className="cb-room-layout">
      <div className="cb-table-selector" role="tablist" aria-label="اختيار الطاولة">{tables.map((table) => { const count = slots.filter((slot) => slot.tableId === table.id && slot.rarity).length; return <button role="tab" aria-selected={currentTable?.id === table.id} key={table.id} type="button" className={`cb-table-tab ${currentTable?.id === table.id ? 'selected' : ''}`} onClick={() => setSelectedTable(table.id)}><span className="cb-table-tab-num">{String(table.number).padStart(2, '0')}</span><span><strong>طاولة {table.number}</strong><small>{count}/6 مشغولة</small></span><ChevronDown /></button>})}</div>
      <div className="cb-room-stage"><div className="cb-stage-top"><div><span className="cb-panel-index">GROW UNIT · {String(currentTable?.number ?? 1).padStart(2, '0')}</span><h2>{currentTable?.name ?? 'Grow Table'}</h2></div><button type="button" className="cb-subtle-button" onClick={() => document.getElementById('table-config')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}><Settings2 /> إعداد الطاولة</button></div>
        <div className="cb-room-meta"><span><b>{currentSlots.filter((slot) => slot.rarity).length}</b> مشغولة</span><span className="cb-vline" /><span><b>{currentSlots.filter((slot) => !slot.rarity).length}</b> متاحة</span><span className="cb-vline" /><span><Zap /> {currentTable?.upgrades.length ? currentTable.upgrades.join(' · ') : 'لا ترقيات'}</span><span className="cb-vline" /><span>{currentTable ? growthMinutes(60, currentTable).toFixed(1) : '60'} دقيقة متوقعة</span></div>
        <div className="cb-slots-grid">{currentSlots.map((slot) => { const cycle = cycles.find((item) => item.slotId === slot.id && ['running', 'paused', 'expected'].includes(item.status)); const remaining = cycle?.status === 'paused' ? cycle.pausedRemainingSeconds ?? 0 : cycle ? remainingSeconds(cycle.readyAt, now) : -1; const ready = Boolean(cycle && cycle.status !== 'paused' && remaining === 0); const state = !slot.rarity ? 'empty' : !cycle ? 'planted' : cycle.status === 'paused' ? 'paused' : ready ? 'ready' : 'growing'; return <button key={slot.id} type="button" className={`cb-grow-slot ${state} ${slot.rarity?.toLowerCase() ?? ''}`} aria-label={`الفتحة ${slot.position}${slot.rarity ? `، ${slot.rarity}` : '، فارغة'}${ready ? '، جاهز متوقع' : ''}`} onClick={() => setSelectedSlotId(slot.id)}><span className="cb-slot-topline"><span className="cb-slot-id">S{String(slot.position).padStart(2, '0')}</span><span className={`cb-state-mark ${state}`} /></span><span className="cb-slot-plant">{slot.rarity ? <Sprout /> : <Plus />}</span><strong>{slot.rarity ?? 'فتحة فارغة'}</strong><span className="cb-slot-state">{!slot.rarity ? 'متاح' : !cycle ? 'مسجل · غير نشط' : cycle.status === 'paused' ? 'متوقف مؤقتًا' : ready ? 'جاهز متوقع' : 'في طور النمو'}</span>{cycle && <span className="cb-slot-timer">{cycle.status === 'paused' ? <Pause /> : <Clock3 />}{ready ? 'تحقق يدوي' : formatDuration(remaining)}</span>}</button>})}</div>
        <div className="cb-slot-help"><span><b>اختر فتحة</b> لعرض التفاصيل وتسجيل دورة نمو.</span><span>المؤقت تقديري، ولا يؤكد نضج النبات داخل اللعبة.</span></div>
      </div>
    </div>
    <TableConfiguration table={currentTable} />
    {selectedSlot && <SlotInspector slot={selectedSlot} table={currentTable} cycle={cycles.find((item) => item.slotId === selectedSlot.id && ['running', 'paused', 'expected'].includes(item.status))} now={now} onClose={() => setSelectedSlotId(null)} onAssign={assignRarity} />}
  </div>
}

function TableConfiguration({ table }: { table?: GrowTable }) {
  if (!table) return null
  const allUpgrades = ['Fan', 'Water Pump', 'UV Lamp']
  const bonuses = table.upgrades.reduce((sum, name) => sum + (upgradeBonus[name] ?? 0), 0)
  return <section id="table-config" className="cb-table-config"><div className="cb-config-heading"><div><span className="cb-panel-index">TABLE PARAMETERS</span><h2>إعدادات الطاولة</h2></div><span className="cb-config-note">تغييراتك تحفظ تلقائيًا على هذا الجهاز</span></div><div className="cb-config-grid"><div className="cb-config-item"><span>نموذج الحساب</span><select aria-label="نموذج حساب النمو" value={table.model} onChange={(event) => db.growTables.update(table.id, { model: event.target.value as GrowthModel })}><option value="additive">A · سرعة إضافية</option><option value="reduction">B · تقليل المدة</option><option value="custom">C · مدة مقاسة</option></select><small>اختلاف النماذج موثق في دليل اللعبة.</small></div><div className="cb-config-item"><span>مدة مخصصة بالدقائق</span><input type="number" min="1" max="10000" placeholder="حسب النموذج" value={table.customDurationMinutes ?? ''} onChange={(event) => db.growTables.update(table.id, { customDurationMinutes: event.target.value ? Number(event.target.value) : null })} /><small>تُستخدم عند اختيار النموذج C.</small></div><div className="cb-config-item cb-config-upgrades"><span>الترقيات المثبتة</span><div className="cb-upgrade-toggles">{allUpgrades.map((upgrade) => <label key={upgrade} className={`cb-upgrade-toggle ${table.upgrades.includes(upgrade) ? 'checked' : ''}`}><input type="checkbox" checked={table.upgrades.includes(upgrade)} onChange={(event) => { const upgrades = event.target.checked ? [...table.upgrades, upgrade] : table.upgrades.filter((value) => value !== upgrade); db.growTables.update(table.id, { upgrades }) }} /><span>{upgrade === 'Fan' ? <Fan /> : <Zap />}{upgrade}</span><small>+{Math.round((upgradeBonus[upgrade] ?? 0) * 100)}%</small></label>)}</div><small>المجموع المرجعي: +{Math.round(bonuses * 100)}% · تكلفة الشراء والبحث غير محددة.</small></div></div>
  </section>
}

function SlotInspector({ slot, table, cycle, now, onClose, onAssign }: { slot: GrowSlot; table?: GrowTable; cycle?: GrowthCycle; now: number; onClose: () => void; onAssign: (slot: GrowSlot, rarity: Rarity | null) => void }) {
  const [bags, setBags] = useState('3')
  const [notes, setNotes] = useState(slot.notes)
  const remaining = cycle?.status === 'paused' ? cycle.pausedRemainingSeconds ?? 0 : cycle ? remainingSeconds(cycle.readyAt, now) : 0
  const ready = Boolean(cycle && remaining === 0 && cycle.status !== 'paused')
  async function start() {
    if (!slot.rarity || !table) return
    const seconds = Math.round(growthMinutes(60, table) * 60)
    const startedAt = new Date().toISOString()
    await db.transaction('rw', [db.cycles, db.events, db.sessions, db.sessionEvents], async () => {
      const session = await db.sessions.where('status').equals('active').first()
      const trackedSession = session?.tableIds.includes(table.id) ? session : undefined
      const cycle: GrowthCycle = { id: crypto.randomUUID(), tableId: table.id, slotId: slot.id, sessionId: trackedSession?.id, rarity: slot.rarity!, status: 'running', startedAt, readyAt: new Date(Date.now() + seconds * 1000).toISOString(), durationSeconds: seconds, pausedRemainingSeconds: null, completedAt: null, notes: '' }
      const label = `بدأت دورة ${slot.rarity} · طاولة ${table.number} / فتحة ${slot.position}`
      await db.cycles.add(cycle)
      await db.events.add({ id: crypto.randomUUID(), sessionId: trackedSession?.id, kind: 'cycle', label, createdAt: startedAt })
      if (trackedSession) await db.sessionEvents.add({ id: crypto.randomUUID(), sessionId: trackedSession.id, kind: 'cycle-start', label, createdAt: startedAt, tableId: table.id, recordId: cycle.id })
    })
  }
  async function pauseResume() {
    if (!cycle) return
    const isPaused = cycle.status === 'paused'
    const label = isPaused ? `استئناف دورة ${cycle.rarity} · فتحة ${slot.position}` : `إيقاف دورة ${cycle.rarity} مؤقتًا · فتحة ${slot.position}`
    const createdAt = new Date().toISOString()
    await db.transaction('rw', [db.cycles, db.sessions, db.sessionEvents], async () => {
      if (isPaused) await db.cycles.update(cycle.id, { status: 'running', readyAt: new Date(Date.now() + (cycle.pausedRemainingSeconds ?? 0) * 1000).toISOString(), pausedRemainingSeconds: null })
      else await db.cycles.update(cycle.id, { status: 'paused', pausedRemainingSeconds: remaining })
      const session = cycle.sessionId ? await db.sessions.get(cycle.sessionId) : null
      if (session?.status === 'active') await db.sessionEvents.add({ id: crypto.randomUUID(), sessionId: session.id, kind: isPaused ? 'cycle-resume' : 'cycle-pause', label, createdAt, tableId: cycle.tableId, recordId: cycle.id })
    })
  }
  async function recordHarvest() {
    if (!cycle || !slot.rarity) return
    const count = Math.max(0, Math.floor(Number(bags)))
    const recordedAt = new Date().toISOString()
    const alreadyExists = await db.harvests.where('cycleId').equals(cycle.id).count()
    if (alreadyExists) return
    await db.transaction('rw', [db.cycles, db.harvests, db.inventory, db.events, db.sessions, db.sessionEvents], async () => {
      const harvestId = crypto.randomUUID()
      const label = `تسجيل حصاد ${count} كيس · ${slot.rarity}`
      const linkedSession = cycle.sessionId ? await db.sessions.get(cycle.sessionId) : null
      const sessionId = linkedSession?.status === 'active' ? linkedSession.id : undefined
      await db.harvests.add({ id: harvestId, cycleId: cycle.id, sessionId, tableId: cycle.tableId, slotId: cycle.slotId, rarity: slot.rarity!, bags: count, growthMinutes: cycle.durationSeconds / 60, recordedAt, notes })
      await db.cycles.update(cycle.id, { status: 'completed', completedAt: recordedAt })
      const item = await db.inventory.get(`bags-${slot.rarity!.toLowerCase()}`)
      if (item) await db.inventory.update(item.id, { quantity: item.quantity + count })
      else await db.inventory.add({ id: `bags-${slot.rarity!.toLowerCase()}`, type: 'Harvest Bags', rarity: slot.rarity!, quantity: count })
      await db.events.add({ id: crypto.randomUUID(), sessionId, kind: 'harvest', label, createdAt: recordedAt })
      if (sessionId) await db.sessionEvents.add({ id: crypto.randomUUID(), sessionId, kind: 'harvest', label, createdAt: recordedAt, tableId: cycle.tableId, recordId: harvestId })
    })
    onClose()
  }
  return <div className="cb-inspector-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="cb-inspector" role="dialog" aria-modal="true" aria-labelledby="inspector-title"><div className="cb-inspector-head"><div><span className="cb-panel-index">SLOT INSPECTOR · {String(slot.position).padStart(2, '0')}</span><h2 id="inspector-title">{table?.name} <span>/</span> فتحة {slot.position}</h2></div><button className="cb-icon-button" type="button" aria-label="إغلاق التفاصيل" onClick={onClose}><X /></button></div><div className="cb-inspector-body"><label className="cb-field"><span>ندرة الشجيرة</span><select value={slot.rarity ?? ''} onChange={(event) => onAssign(slot, (event.target.value || null) as Rarity | null)}><option value="">فتحة فارغة</option>{rarityList.map((rarity) => <option key={rarity} value={rarity}>{rarity}</option>)}</select></label>{slot.rarity && <><div className="cb-inspector-stat"><span>الحالة الحالية</span><strong>{!cycle ? 'لم تبدأ دورة' : cycle.status === 'paused' ? 'متوقفة مؤقتًا' : ready ? 'جاهز متوقع — تحقق يدوي' : 'تنمو'}</strong></div>{cycle ? <div className={`cb-inspector-timer ${ready ? 'ready' : ''}`}><Clock3 /><strong>{ready ? 'تحقق يدوي' : formatDuration(remaining)}</strong><span>{ready ? 'المؤقت لا يؤكد نضج الشجيرة داخل اللعبة.' : `نموذج ${cycle.durationSeconds} ثانية · نهاية متوقعة ${new Date(cycle.readyAt).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' })}`}</span></div> : <div className="cb-estimate-note"><span>مدة متوقعة</span><strong>{table ? growthMinutes(60, table).toFixed(1) : 60} دقيقة</strong><small>الأساس المرجعي: 60 دقيقة قبل الترقيات.</small></div>}{!cycle && <button className="cb-button cb-button-primary cb-full-button" type="button" onClick={start}><Play /> بدء مؤقت داخلي</button>}{cycle && <div className="cb-action-row"><button className="cb-button cb-button-secondary" type="button" onClick={pauseResume}>{cycle.status === 'paused' ? <Play /> : <Pause />}{cycle.status === 'paused' ? 'استئناف' : 'إيقاف مؤقت'}</button><button className="cb-button cb-button-ghost" type="button" onClick={async () => { if (window.confirm('إلغاء هذه الدورة الداخلية؟')) { await db.cycles.update(cycle.id, { status: 'cancelled' }); onClose() } }}><RotateCcw /> إلغاء الدورة</button></div>}{cycle && <div className="cb-harvest-form"><label className="cb-field"><span>الأكياس المستلمة فعليًا</span><input type="number" min="0" max="999" value={bags} onChange={(event) => setBags(event.target.value)} /></label><label className="cb-field"><span>ملاحظات الحصاد</span><textarea rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="اختياري" /></label><button className="cb-button cb-button-primary cb-full-button" type="button" disabled={cycle.status !== 'completed' && !ready} onClick={recordHarvest}><Check /> تأكيد الحصاد يدويًا</button><small className="cb-harvest-caution">يتطلب التأكيد أن تكون قد حصّدت داخل اللعبة بنفسك.</small></div>}</>}</div><div className="cb-inspector-foot"><button className="cb-danger-link" type="button" onClick={async () => { if (window.confirm('إفراغ هذه الفتحة وإزالة بيانات الشجيرة؟')) { await db.transaction('rw', db.slots, db.cycles, async () => { await db.slots.update(slot.id, { rarity: null, notes: '' }); if (cycle) await db.cycles.update(cycle.id, { status: 'cancelled' }) }); onClose() } }}><Trash2 /> إزالة الشجيرة</button><span>كل السجلات محفوظة محليًا.</span></div></section></div>
}
