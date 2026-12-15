'use client'

import { useMemo, useRef, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useLiveQuery } from 'dexie-react-hooks'
import { Activity, ArrowUpRight, BarChart3, BookOpen, Download, Grid2X2, Search, Sprout, Zap } from 'lucide-react'
import { db, type GrowthCycle, type GrowSlot, type GrowTable } from '@/lib/cycleboard/db'
import { createBackup, downloadJson } from '@/lib/cycleboard/backup'
import { moduleNavigationItems } from '@/lib/cycleboard/module-registry'

interface CommandResult {
  id: string
  group: string
  label: string
  detail: string
  icon: typeof Search
  href?: string
  action?: () => Promise<void>
}

const knowledgeTerms = ['سعة غرفة الزراعة', 'المدة الأساسية للنمو', 'أكياس الحصاد', 'أسعار Fence', 'Fan', 'Water Pump', 'UV Lamp']
const EMPTY_TABLES: GrowTable[] = []
const EMPTY_SLOTS: GrowSlot[] = []
const EMPTY_CYCLES: GrowthCycle[] = []

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const tablesResult = useLiveQuery(() => db.growTables.toArray(), [])
  const slotsResult = useLiveQuery(() => db.slots.toArray(), [])
  const cyclesResult = useLiveQuery(() => db.cycles.toArray(), [])
  const tables = tablesResult ?? EMPTY_TABLES
  const slots = slotsResult ?? EMPTY_SLOTS
  const cycles = cyclesResult ?? EMPTY_CYCLES
  const normalizedQuery = query.trim().toLocaleLowerCase('ar')
  const results = useMemo<CommandResult[]>(() => {
    const matches = (value: string) => !normalizedQuery || value.toLocaleLowerCase('ar').includes(normalizedQuery)
    const pages: CommandResult[] = moduleNavigationItems
      .filter((item) => matches(`${item.label} ${item.id}`))
      .map((item) => ({ id: `page:${item.id}`, group: 'الصفحات', label: item.label, detail: item.href, icon: item.icon, href: item.href }))
    const tableResults: CommandResult[] = tables
      .filter((table) => matches(`${table.name} طاولة ${table.number} ${table.upgrades.join(' ')}`))
      .map((table) => ({ id: `table:${table.id}`, group: 'الطاولات', label: table.name, detail: `${table.upgrades.length ? table.upgrades.join(' · ') : 'بدون ترقيات'}`, icon: Grid2X2, href: `/grow-room?table=${encodeURIComponent(table.id)}` }))
    const slotResults: CommandResult[] = slots
      .filter((slot) => matches(`فتحة ${slot.position} ${slot.rarity ?? 'فارغة'} ${tables.find((table) => table.id === slot.tableId)?.name ?? ''}`))
      .map((slot) => ({ id: `slot:${slot.id}`, group: 'فتحات غرفة الزراعة', label: `${slot.rarity ?? 'فتحة فارغة'} · فتحة ${slot.position}`, detail: tables.find((table) => table.id === slot.tableId)?.name ?? 'Grow Room', icon: Sprout, href: `/grow-room?table=${encodeURIComponent(slot.tableId)}&slot=${encodeURIComponent(slot.id)}` }))
    const cycleResults: CommandResult[] = cycles
      .filter((cycle) => matches(`${cycle.rarity} ${cycle.status} ${cycle.slotId} ${tables.find((table) => table.id === cycle.tableId)?.name ?? ''}`))
      .map((cycle) => { const status = ({ running: 'نشطة', paused: 'متوقفة مؤقتًا', expected: 'جاهزة متوقعة', completed: 'مكتملة', cancelled: 'ملغاة' } as const)[cycle.status]; return { id: `cycle:${cycle.id}`, group: 'دورات النمو', label: `${cycle.rarity} · ${status}`, detail: `${tables.find((table) => table.id === cycle.tableId)?.name ?? 'Grow Room'} · ${cycle.slotId}`, icon: Activity, href: '/cycles' } })
    const knowledge: CommandResult[] = knowledgeTerms.filter(matches).map((label) => ({ id: `knowledge:${label}`, group: 'معرفة اللعبة', label, detail: 'المرجع والثقة والمصادر', icon: BookOpen, href: '/knowledge' }))
    const actions: CommandResult[] = [
      { id: 'action:session', group: 'إجراءات', label: 'بدء جلسة تتبع', detail: 'حفظ جلسة غرفة جديدة', icon: Activity, href: '/sessions' },
      { id: 'action:harvest', group: 'إجراءات', label: 'حاسبة المحصول', detail: 'افتح سيناريوهات الإنتاج', icon: BarChart3, href: '/harvest' },
      { id: 'action:upgrades', group: 'إجراءات', label: 'مخطط الترقيات', detail: 'قارن سرعة النمو والاستثمار', icon: Zap, href: '/upgrades' },
      { id: 'action:backup', group: 'إجراءات', label: 'تصدير نسخة احتياطية', detail: 'ملف JSON محلي كامل', icon: Download, action: async () => downloadJson(await createBackup()) },
    ].filter((item) => matches(`${item.label} ${item.detail}`))
    return [...pages, ...tableResults, ...slotResults, ...cycleResults, ...knowledge, ...actions]
  }, [cycles, normalizedQuery, slots, tables])
  const grouped = useMemo(() => [...new Set(results.map((result) => result.group))].map((group) => ({ group, items: results.filter((result) => result.group === group) })), [results])

  useEffect(() => { inputRef.current?.focus() }, [])

  async function activate(result?: CommandResult) {
    if (!result) return
    if (result.href) router.push(result.href)
    if (result.action) await result.action()
    onClose()
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') { event.preventDefault(); setActiveIndex((index) => (index + 1) % Math.max(1, results.length)) }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActiveIndex((index) => (index - 1 + results.length) % Math.max(1, results.length)) }
    if (event.key === 'Enter') { event.preventDefault(); void activate(results[activeIndex]) }
    if (event.key === 'Escape') { event.preventDefault(); onClose() }
  }

  let resultIndex = -1
  return <div className="cb-command-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="cb-command-panel" role="dialog" aria-modal="true" aria-labelledby="command-title"><div className="cb-command-input-row"><Search aria-hidden="true" /><label className="sr-only" id="command-title" htmlFor="command-search">بحث CYCLEBOARD</label><input ref={inputRef} id="command-search" role="combobox" aria-expanded="true" aria-controls="command-results" aria-autocomplete="list" value={query} onChange={(event) => { setQuery(event.target.value); setActiveIndex(0) }} onKeyDown={handleKeyDown} placeholder="ابحث في الصفحات والطاولات والدورات..." /><kbd>ESC</kbd></div><div className="cb-command-results" id="command-results" role="listbox" aria-label="نتائج البحث">{grouped.length ? grouped.map(({ group, items }) => <div className="cb-command-group" key={group}><span>{group}</span>{items.map((result) => { resultIndex += 1; const index = resultIndex; const Icon = result.icon; return <button type="button" role="option" aria-selected={activeIndex === index} className={`cb-command-result ${activeIndex === index ? 'selected' : ''}`} key={result.id} onMouseEnter={() => setActiveIndex(index)} onClick={() => void activate(result)}><Icon /><span><strong>{result.label}</strong><small>{result.detail}</small></span>{result.href && <ArrowUpRight />}</button>})}</div>) : <div className="cb-command-empty"><Search /><span>لا توجد نتائج مطابقة.</span></div>}</div><div className="cb-command-hints"><span><kbd>↑</kbd><kbd>↓</kbd> للتنقل</span><span><kbd>↵</kbd> للاختيار</span><span><kbd>ESC</kbd> للإغلاق</span></div></section></div>
}
