'use client'

import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Activity, Download, FileDown, Leaf, Search, ShoppingBag, Sprout, X } from 'lucide-react'
import { db, rarityList, type HarvestRecord, type Rarity } from '@/lib/cycleboard/db'
import { exportCsv } from '@/lib/cycleboard/backup'
import { filterHarvestHistory } from '@/lib/cycleboard/history'
import { formatMoney } from '@/lib/cycleboard/calculations'
import { PageHeader } from './page-header'

const EMPTY_HARVESTS: HarvestRecord[] = []

export function HistoryPage() {
  const harvestsResult = useLiveQuery(() => db.harvests.orderBy('recordedAt').toArray(), [])
  const harvests = harvestsResult ?? EMPTY_HARVESTS
  const sales = useLiveQuery(() => db.sales.orderBy('recordedAt').reverse().toArray(), []) ?? []
  const events = useLiveQuery(() => db.events.orderBy('createdAt').reverse().limit(40).toArray(), []) ?? []
  const tables = useLiveQuery(() => db.growTables.orderBy('number').toArray(), []) ?? []
  const [search, setSearch] = useState('')
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'all'>('all')
  const [tableFilter, setTableFilter] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
  const filteredHarvests = useMemo(() => filterHarvestHistory(harvests, { search, rarity: rarityFilter, tableId: tableFilter, fromDate, toDate, sortOrder }), [harvests, search, rarityFilter, tableFilter, fromDate, toDate, sortOrder])
  const totalBags = filteredHarvests.reduce((total, record) => total + record.bags, 0)
  const hasFilters = Boolean(search || rarityFilter !== 'all' || tableFilter || fromDate || toDate || sortOrder !== 'newest')

  function clearFilters() {
    setSearch('')
    setRarityFilter('all')
    setTableFilter('')
    setFromDate('')
    setToDate('')
    setSortOrder('newest')
  }

  const harvestRows = filteredHarvests.map((record) => ({
    'Date': record.recordedAt,
    'Table': tables.find((table) => table.id === record.tableId)?.number ?? record.tableId,
    'Slot': record.slotId,
    'Rarity': record.rarity,
    'Bags': record.bags,
    'Growth minutes': record.growthMinutes,
    'Notes': record.notes,
  }))

  return <div className="cb-page">
    <PageHeader kicker="FIELD LOG / RECORDED ACTUALS" title="السجل" accent="التاريخي" description="ابحث وصَفِّ حصاداتك المسجلة يدويًا حسب الندرة والطاولة والتاريخ؛ التوقعات لا تختلط بالحقائق." />
    <div className="cb-history-actions"><div><span>حصادات مطابقة</span><strong>{filteredHarvests.length} / {harvests.length}</strong></div><div><span>أكياس ضمن النتائج</span><strong>{totalBags}</strong></div><div><span>مبيعات مسجلة</span><strong>{sales.length}</strong></div><button className="cb-button cb-button-secondary" type="button" disabled={!filteredHarvests.length} onClick={() => exportCsv(harvestRows, 'cycleboard-filtered-harvests.csv')}><FileDown /> تصدير النتائج CSV</button><button className="cb-button cb-button-secondary" type="button" disabled={!sales.length} onClick={() => exportCsv(sales as unknown as Array<Record<string, string | number>>, 'cycleboard-sales.csv')}><Download /> تصدير المبيعات CSV</button></div>

    <section className="cb-panel cb-module-panel">
      <div className="cb-panel-head"><div><span className="cb-panel-index">01 / HARVEST RECORDS</span><h2>سجل الحصاد</h2></div><Leaf className="cb-heading-icon" /></div>
      <div className="cb-session-filter-bar cb-history-filters" role="search" aria-label="مرشحات سجل الحصاد">
        <label className="cb-session-search"><Search aria-hidden="true" /><span className="sr-only">بحث في الحصادات</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="بحث بالندرة أو رقم الفتحة أو الملاحظات" /></label>
        <label className="cb-session-filter"><span>الندرة</span><select value={rarityFilter} onChange={(event) => setRarityFilter(event.target.value as Rarity | 'all')}><option value="all">كل الندرات</option>{rarityList.map((rarity) => <option key={rarity} value={rarity}>{rarity}</option>)}</select></label>
        <label className="cb-session-filter"><span>الطاولة</span><select value={tableFilter} onChange={(event) => setTableFilter(event.target.value)}><option value="">كل الطاولات</option>{tables.map((table) => <option key={table.id} value={table.id}>طاولة {table.number}</option>)}</select></label>
        <label className="cb-session-filter"><span>من تاريخ</span><input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label>
        <label className="cb-session-filter"><span>إلى تاريخ</span><input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} /></label>
        <label className="cb-session-filter"><span>الترتيب</span><select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as 'newest' | 'oldest')}><option value="newest">الأحدث أولًا</option><option value="oldest">الأقدم أولًا</option></select></label>
        <button className="cb-button cb-button-ghost cb-session-clear-filters" type="button" disabled={!hasFilters} onClick={clearFilters}><X /> مسح المرشحات</button>
      </div>
      <div className="cb-history-table"><div className="cb-history-head"><span>الندرة / الموقع</span><span>الأكياس</span><span>مدة النمو</span><span>التاريخ</span></div>{filteredHarvests.length ? filteredHarvests.map((record) => <div className="cb-history-row" key={record.id}><span>{record.rarity} · طاولة {tables.find((table) => table.id === record.tableId)?.number ?? '—'} / فتحة {Number(record.slotId.split('-').at(-1))}</span><span>{record.bags}</span><span>{record.growthMinutes.toFixed(0)} دقيقة</span><span>{new Date(record.recordedAt).toLocaleString('ar')}</span></div>) : <div className="cb-empty-state"><Sprout /><strong>{harvests.length ? 'لا توجد حصادات تطابق المرشحات' : 'لم تسجل حصادًا بعد'}</strong><span>{harvests.length ? 'جرّب تعديل الندرة أو الطاولة أو نطاق التاريخ.' : 'تظهر السجلات بعد تأكيد الحصاد يدويًا من تفاصيل الفتحة.'}</span></div>}</div>
    </section>

    <section className="cb-panel cb-module-panel"><div className="cb-panel-head"><div><span className="cb-panel-index">02 / SALES RECORDS</span><h2>سجلات البيع</h2></div><ShoppingBag className="cb-heading-icon" /></div><div className="cb-history-table"><div className="cb-history-head"><span>الوجهة / الندرة</span><span>الكمية</span><span>سعر الوحدة</span><span>الإجمالي</span></div>{sales.length ? sales.map((record) => <div className="cb-history-row" key={record.id}><span>{record.destination} · {record.rarity}</span><span>{record.quantity}</span><span>{formatMoney(record.pricePerUnit)}</span><span>{formatMoney(record.total)}</span></div>) : <div className="cb-empty-state"><ShoppingBag /><strong>لا توجد مبيعات مسجلة</strong><span>سجّل المعاملات يدويًا في صفحة الاقتصاد.</span></div>}</div></section>

    <section className="cb-panel cb-module-panel"><div className="cb-panel-head"><div><span className="cb-panel-index">03 / AUDIT EVENTS</span><h2>آخر الأحداث</h2></div><Activity className="cb-heading-icon" /></div><div className="cb-event-list">{events.map((event) => <div key={event.id}><span className="cb-activity-marker" /><span>{event.label}</span><time>{new Date(event.createdAt).toLocaleString('ar')}</time></div>)}{!events.length && <p className="cb-empty-copy">ستظهر تغييراتك هنا.</p>}</div></section>
  </div>
}
