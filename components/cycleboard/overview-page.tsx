'use client'

import Link from 'next/link'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeft, ArrowUpLeft, Clock3, Coins, Flower2, Grid2X2, Leaf, Plus, Sprout, TimerReset, TrendingUp, Zap } from 'lucide-react'
import { db, rarityList, type Rarity } from '@/lib/cycleboard/db'
import { formatMoney, remainingSeconds, formatDuration } from '@/lib/cycleboard/calculations'
import { useClock } from './use-clock'

const welcome = new Intl.DateTimeFormat('ar', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

export function OverviewPage() {
  const tables = useLiveQuery(() => db.growTables.toArray(), []) ?? []
  const slots = useLiveQuery(() => db.slots.toArray(), []) ?? []
  const cycles = useLiveQuery(() => db.cycles.toArray(), []) ?? []
  const harvests = useLiveQuery(() => db.harvests.toArray(), []) ?? []
  const sales = useLiveQuery(() => db.sales.toArray(), []) ?? []
  const now = useClock()
  const occupied = slots.filter((slot) => slot.rarity).length
  const active = cycles.filter((cycle) => cycle.status === 'running' || cycle.status === 'expected')
  const expectedReady = active.filter((cycle) => remainingSeconds(cycle.readyAt, now) === 0)
  const bags = harvests.reduce((sum, record) => sum + record.bags, 0)
  const revenue = sales.reduce((sum, sale) => sum + sale.total, 0)
  const totalEstimated = slots.reduce((sum, slot) => sum + (slot.rarity ? ({ Uncommon: 12000, Epic: 18000, Legendary: 24000 }[slot.rarity] ?? 0) : 0), 0)
  const next = active.map((cycle) => ({ cycle, left: remainingSeconds(cycle.readyAt, now) })).filter(({ left }) => left > 0).sort((a, b) => a.left - b.left)[0]
  const rareCounts = rarityList.map((rarity: Rarity) => ({ rarity, count: slots.filter((slot) => slot.rarity === rarity).length }))

  return <div className="cb-page">
    <div className="cb-page-heading cb-dashboard-heading"><div><div className="cb-eyebrow"><span className="cb-eyebrow-line" /> {welcome} <span className="cb-live-tag"><span /> LIVE SESSION</span></div><h1>اعرف غرفتك.<br className="mobile-break" /> <em>امتلك دوراتك.</em></h1><p className="cb-lede">نظرة دقيقة على الإنتاج والتوقيت والفرص القادمة في غرفة الزراعة.</p></div><Link className="cb-button cb-button-primary" href="/grow-room"><Grid2X2 /> فتح غرفة الزراعة <ArrowLeft /></Link></div>

    <section className="cb-command-strip" aria-label="ملخص الغرفة">
      <div className="cb-command-main"><div className="cb-command-kicker"><span className="cb-live-dot" /> ROOM STATUS <span className="cb-command-date">· {new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}</span></div><div className="cb-command-summary"><div><strong>{occupied}<small>/{slots.length || 36}</small></strong><span>شجيرة مسجلة</span></div><div className="cb-command-divider" /><div><strong>{active.length.toString().padStart(2, '0')}</strong><span>دورات نشطة</span></div><div className="cb-command-divider" /><div><strong>{tables.filter((table) => table.upgrades.length).length.toString().padStart(2, '0')}</strong><span>طاولات مطوّرة</span></div></div><div className="cb-capacity"><div className="cb-capacity-track"><span style={{ width: `${slots.length ? occupied / slots.length * 100 : 0}%` }} /></div><span>{slots.length ? Math.round(occupied / slots.length * 100) : 0}% إشغال الغرفة</span></div></div>
      <div className="cb-command-side"><div className="cb-side-head"><span>القادمة</span><Clock3 /></div>{next ? <><strong className="cb-next-time">{formatDuration(next.left)}</strong><span className="cb-next-caption">متبقية · طاولة {tables.find((table) => table.id === next.cycle.tableId)?.number ?? '—'}</span><div className="cb-progress-line"><span style={{ width: `${Math.min(100, Math.max(0, 100 - next.left / Math.max(1, next.cycle.durationSeconds) * 100))}%` }} /></div></> : <><strong className="cb-next-time">جاهز للبدء</strong><span className="cb-next-caption">لا توجد دورات نشطة الآن</span><Link href="/grow-room" className="cb-inline-link">ابدأ دورة <ArrowLeft /></Link></>}</div>
    </section>

    {expectedReady.length > 0 && <div className="cb-notice cb-notice-gold"><TimerReset /><div><strong>جاهز متوقع — يتطلب التحقق اليدوي</strong><span>{expectedReady.length} دورة وصلت إلى وقتها المتوقع. تحقّق داخل ROB RUN قبل تسجيل الحصاد.</span></div><Link href="/cycles">مراجعة <ArrowLeft /></Link></div>}

    <div className="cb-overview-grid">
      <section className="cb-panel cb-yield-panel"><div className="cb-panel-head"><div><span className="cb-panel-index">01 / OUTPUT</span><h2>الإنتاج المسجل</h2></div><Link href="/history" className="cb-quiet-link">عرض السجل <ArrowLeft /></Link></div><div className="cb-yield-total"><strong>{bags.toLocaleString('en-US')}</strong><span>كيس حصاد<br />تم تسجيله يدويًا</span><div className="cb-yield-icon"><Sprout /></div></div><div className="cb-yield-breakdown">{rareCounts.map(({ rarity, count }) => <div className="cb-rarity-row" key={rarity}><span className={`cb-rarity-dot ${rarity.toLowerCase()}`} /> <span>{rarity}</span><strong>{slots.filter((slot) => slot.rarity === rarity).length} شجيرة</strong><span className="cb-rarity-value">{count ? `${Math.max(2, count * 2)}–${count * 4} كيس/دورة` : '—'}</span></div>)}</div><p className="cb-footnote">تقديرات الإنتاج لا تضمن نتائج اللعب. لا تُحتسب المكافآت الاختيارية.</p></section>

      <section className="cb-panel cb-production-panel"><div className="cb-panel-head"><div><span className="cb-panel-index">02 / ECONOMY</span><h2>القيمة الاقتصادية</h2></div><Coins className="cb-heading-icon" /></div><div className="cb-value-block"><span>قيمة الأصول المقدرة</span><strong>{formatMoney(totalEstimated)}</strong><small>تقدير مرجعي · 2–4 أكياس لكل شجيرة</small></div><div className="cb-revenue-lines"><div><span><span className="cb-key-dot forecast" /> مبيعات مسجلة</span><strong>{formatMoney(revenue)}</strong></div><div><span><span className="cb-key-dot estimate" /> إنتاج متوقع/دورة</span><strong>{formatMoney(occupied * 3 * 6000)}</strong></div></div><Link href="/economy" className="cb-panel-action">تحليل الاقتصاد <ArrowUpLeft /></Link></section>

      <section className="cb-panel cb-tables-panel"><div className="cb-panel-head"><div><span className="cb-panel-index">03 / TABLES</span><h2>حالة الطاولات</h2></div><Link href="/grow-room" className="cb-quiet-link">الغرفة كاملة <ArrowLeft /></Link></div><div className="cb-table-list">{tables.slice(0, 4).map((table) => { const tableSlots = slots.filter((slot) => slot.tableId === table.id); const activeCycle = active.filter((cycle) => cycle.tableId === table.id).length; return <div className="cb-table-row" key={table.id}><span className="cb-table-num">{String(table.number).padStart(2, '0')}</span><span className="cb-table-name">{table.name}<small>{table.upgrades.length ? table.upgrades.join(' · ') : 'دون ترقيات'}</small></span><span className="cb-table-fill"><span style={{ width: `${tableSlots.filter((slot) => slot.rarity).length / Math.max(1, tableSlots.length) * 100}%` }} /></span><span className="cb-table-meta">{activeCycle} دورات</span><span className="cb-table-open"><ArrowLeft /></span></div>})}</div><Link href="/grow-room" className="cb-button cb-button-secondary cb-full-button"><Plus /> إدارة الطاولات والفتحات</Link></section>

      <section className="cb-panel cb-activity-panel"><div className="cb-panel-head"><div><span className="cb-panel-index">04 / FIELD LOG</span><h2>آخر النشاطات</h2></div><Leaf className="cb-heading-icon" /></div><RecentActivity /><div className="cb-quick-actions"><Link href="/grow-room" className="cb-quick-action"><Plus /><span>إضافة شجيرة</span></Link><Link href="/harvest" className="cb-quick-action"><TrendingUp /><span>حاسبة المحصول</span></Link><Link href="/upgrades" className="cb-quick-action"><Zap /><span>مقارنة الترقيات</span></Link></div></section>
    </div>
  </div>
}

function RecentActivity() {
  const events = useLiveQuery(() => db.events.orderBy('createdAt').reverse().limit(4).toArray(), []) ?? []
  const harvests = useLiveQuery(() => db.harvests.orderBy('recordedAt').reverse().limit(3).toArray(), []) ?? []
  const combined = [...events.map((event) => ({ id: event.id, label: event.label, date: event.createdAt, kind: event.kind })), ...harvests.map((event) => ({ id: event.id, label: `تم تسجيل حصاد ${event.bags} كيس · ${event.rarity}`, date: event.recordedAt, kind: 'harvest' }))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
  return <div className="cb-activity-list">{combined.length ? combined.map((event) => <div className="cb-activity-row" key={event.id}><span className={`cb-activity-marker ${event.kind}`} /><span>{event.label}</span><time>{new Date(event.date).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' })}</time></div>) : <div className="cb-empty-activity"><Flower2 /><span>سيظهر نشاطك هنا عند بدء تسجيل الدورات.</span></div>}</div>
}
