'use client'

import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Activity, ArrowLeft, CalendarClock, Check, Clock3, Download, Flag, Plus, StopCircle } from 'lucide-react'
import { db, type GrowthCycle, type GrowthSession, type HarvestRecord, type SaleRecord, type SessionReport } from '@/lib/cycleboard/db'
import { calculateSessionReport } from '@/lib/cycleboard/sessions'
import { formatDuration, formatMoney } from '@/lib/cycleboard/calculations'
import { exportCsv } from '@/lib/cycleboard/backup'
import { useClock } from './use-clock'
import { PageHeader } from './page-header'

const EMPTY_CYCLES: GrowthCycle[] = []
const EMPTY_HARVESTS: HarvestRecord[] = []
const EMPTY_SALES: SaleRecord[] = []

export function SessionsPage() {
  const tables = useLiveQuery(() => db.growTables.orderBy('number').toArray(), []) ?? []
  const sessions = useLiveQuery(() => db.sessions.orderBy('startedAt').reverse().toArray(), []) ?? []
  const cyclesResult = useLiveQuery(() => db.cycles.toArray(), [])
  const harvestsResult = useLiveQuery(() => db.harvests.toArray(), [])
  const salesResult = useLiveQuery(() => db.sales.toArray(), [])
  const cycles = cyclesResult ?? EMPTY_CYCLES
  const harvests = harvestsResult ?? EMPTY_HARVESTS
  const sales = salesResult ?? EMPTY_SALES
  const events = useLiveQuery(() => db.sessionEvents.orderBy('createdAt').reverse().limit(8).toArray(), []) ?? []
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')
  const [followAllTables, setFollowAllTables] = useState(true)
  const [selectedTables, setSelectedTables] = useState<string[]>([])
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const now = useClock()
  const activeSession = sessions.find((session) => session.status === 'active')
  const completedSessions = sessions.filter((session) => session.status === 'completed')
  const selectedReport = completedSessions.find((session) => session.id === selectedReportId) ?? completedSessions[0]
  const currentTableIds = followAllTables ? tables.map((table) => table.id) : selectedTables
  const activeSummary = useMemo(() => activeSession ? calculateSessionReport({
    cycles: cycles.filter((cycle) => cycle.sessionId === activeSession.id),
    harvests: harvests.filter((record) => record.sessionId === activeSession.id),
    sales: sales.filter((record) => record.sessionId === activeSession.id),
  }) : null, [activeSession, cycles, harvests, sales])

  async function startSession(event: React.FormEvent) {
    event.preventDefault()
    const sessionName = name.trim()
    if (!sessionName) { setError('أدخل اسمًا للجلسة.'); return }
    if (!currentTableIds.length) { setError('اختر طاولة واحدة على الأقل لمتابعتها.'); return }
    const startedAt = new Date().toISOString()
    const session: GrowthSession = { id: crypto.randomUUID(), name: sessionName, status: 'active', startedAt, endedAt: null, tableIds: currentTableIds, notes: notes.trim(), report: null }
    try {
      await db.transaction('rw', db.sessions, db.sessionEvents, async () => {
        const current = await db.sessions.where('status').equals('active').first()
        if (current) throw new Error(`أنه الجلسة الحالية «${current.name}» قبل بدء جلسة أخرى.`)
        await db.sessions.add(session)
        await db.sessionEvents.add({ id: crypto.randomUUID(), sessionId: session.id, kind: 'session-start', label: `بدأت الجلسة: ${session.name}`, createdAt: startedAt })
      })
      setName('')
      setNotes('')
      setError('')
      setNotice('بدأت الجلسة. ستُربط بها الدورات والحصادات والمبيعات الجديدة.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'تعذر بدء الجلسة.')
    }
  }

  async function endSession(session: GrowthSession) {
    if (!window.confirm(`إنهاء «${session.name}» وحفظ تقريرها؟`)) return
    const endedAt = new Date().toISOString()
    try {
      await db.transaction('rw', [db.sessions, db.sessionEvents, db.cycles, db.harvests, db.sales], async () => {
        const latest = await db.sessions.get(session.id)
        if (!latest || latest.status !== 'active') throw new Error('هذه الجلسة لم تعد نشطة.')
        const report = calculateSessionReport({
          cycles: await db.cycles.where('sessionId').equals(session.id).toArray(),
          harvests: await db.harvests.where('sessionId').equals(session.id).toArray(),
          sales: await db.sales.where('sessionId').equals(session.id).toArray(),
        })
        await db.sessions.update(session.id, { status: 'completed', endedAt, report })
        await db.sessionEvents.add({ id: crypto.randomUUID(), sessionId: session.id, kind: 'session-end', label: `انتهت الجلسة: ${session.name}`, createdAt: endedAt })
      })
      setSelectedReportId(session.id)
      setError('')
      setNotice('انتهت الجلسة وحُفظ تقريرها محليًا.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'تعذر إنهاء الجلسة.')
    }
  }

  const reportRows = completedSessions.map((session) => {
    const report = session.report ?? reportFor(session, cycles, harvests, sales)
    return { 'اسم الجلسة': session.name, 'بدأت في': session.startedAt, 'انتهت في': session.endedAt ?? '', 'الطاولات': session.tableIds.map((id) => tables.find((table) => table.id === id)?.number ?? id).join(', '), 'الدورات': report.cyclesRecorded, 'الحصادات': report.harvestCount, 'الأكياس': report.bagsReceived, 'المبيعات': report.salesRecorded, 'الإيراد المتوقع': report.expectedRevenue, 'الإيراد الفعلي': report.actualRevenue }
  })

  return <div className="cb-page">
    <PageHeader kicker="LOCAL PLAY SESSION / REPORTS" title="الجلسات" accent="والتقارير" description="ابدأ جلسة تتبع يدوية، واربط بها نشاط الطاولات، ثم احفظ ملخص الإنتاج الفعلي والتقديري." />
    {notice && <div className="cb-session-notice"><Check /><span>{notice}</span></div>}
    {error && <div className="cb-error-note">{error}</div>}

    {activeSession ? <section className="cb-session-active">
      <div className="cb-session-active-head"><div><span className="cb-session-kicker"><span className="cb-live-dot" /> SESSION IN PROGRESS</span><h2>{activeSession.name}</h2><p>بدأت {new Date(activeSession.startedAt).toLocaleString('ar')} · {formatDuration(Math.max(0, Math.floor((now - new Date(activeSession.startedAt).getTime()) / 1000)))}</p></div><button type="button" className="cb-button cb-button-danger" onClick={() => endSession(activeSession)}><StopCircle /> إنهاء الجلسة وحفظ التقرير</button></div>
      <div className="cb-session-divider" />
      <div className="cb-session-follow"><span>الطاولات المتابعة</span><div>{activeSession.tableIds.map((id) => { const table = tables.find((item) => item.id === id); return <span className="cb-session-table-pill" key={id}>طاولة {table?.number ?? id}</span> })}</div></div>
      {activeSession.notes && <p className="cb-session-notes">{activeSession.notes}</p>}
      {activeSummary && <SessionMetrics report={activeSummary} />}
      <p className="cb-session-assumption">الإيراد المتوقع = الدورات المسجلة للطاولات المحددة × متوسط 3 أكياس يدوي × السعر المرجعي للندرة. الإيراد الفعلي من مبيعات مسجلة داخل هذه الجلسة فقط.</p>
      <div className="cb-session-events"><span className="cb-panel-index">LATEST SESSION EVENTS</span>{events.filter((event) => event.sessionId === activeSession.id).slice(0, 5).map((event) => <div key={event.id}><span className="cb-activity-marker" /><span>{event.label}</span><time>{new Date(event.createdAt).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' })}</time></div>)}{events.every((event) => event.sessionId !== activeSession.id) && <small>ستظهر أحداث الجلسة عند بدء دورة أو تسجيل نشاط.</small>}</div>
    </section> : <section className="cb-session-create">
      <div className="cb-session-create-copy"><span className="cb-panel-index">SESSION SETUP / LOCAL ONLY</span><h2>افتح دفتر جلسة جديد</h2><p>يبدأ التتبع عند الضغط على «بدء الجلسة». تُحتسب دورات الطاولات المحددة فقط، ولا تُرسل أي بيانات خارج هذا المتصفح.</p></div>
      <form className="cb-session-form" onSubmit={startSession}>
        <label className="cb-field"><span>اسم الجلسة</span><input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} placeholder="مثال: جلسة المساء" required /></label>
        <fieldset className="cb-session-fieldset"><legend>الطاولات التي ستتابعها</legend><label className="cb-session-check"><input type="checkbox" checked={followAllTables} onChange={(event) => { setFollowAllTables(event.target.checked); if (event.target.checked) setSelectedTables([]) }} /><span>كل الطاولات ({tables.length})</span></label>{!followAllTables && <div className="cb-session-table-picker">{tables.map((table) => <label className="cb-session-check" key={table.id}><input type="checkbox" checked={selectedTables.includes(table.id)} onChange={(event) => setSelectedTables((current) => event.target.checked ? [...current, table.id] : current.filter((id) => id !== table.id))} /><span>طاولة {table.number}</span></label>)}</div>}</fieldset>
        <label className="cb-field"><span>ملاحظات (اختياري)</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} rows={2} placeholder="هدف الجلسة أو ملاحظاتك" /></label>
        <button className="cb-button cb-button-primary" type="submit"><Plus /> بدء الجلسة</button>
      </form>
    </section>}

    <section className="cb-session-report-layout">
      <div className="cb-session-history">
        <div className="cb-session-section-head"><div><span className="cb-panel-index">SAVED SESSIONS / {String(sessions.length).padStart(2, '0')}</span><h2>سجل الجلسات</h2></div>{completedSessions.length > 0 && <button className="cb-button cb-button-secondary" type="button" onClick={() => exportCsv(reportRows, 'cycleboard-session-reports.csv')}><Download /> تصدير تقارير CSV</button>}</div>
        {sessions.length ? <div className="cb-session-list">{sessions.map((session) => { const report = session.report ?? reportFor(session, cycles, harvests, sales); return <button type="button" key={session.id} className={`cb-session-row ${selectedReport?.id === session.id ? 'selected' : ''}`} onClick={() => session.status === 'completed' && setSelectedReportId(session.id)} disabled={session.status === 'active'}><span className={`cb-session-state ${session.status}`}><CalendarClock /></span><span className="cb-session-row-copy"><strong>{session.name}</strong><small>{new Date(session.startedAt).toLocaleDateString('ar')} · {session.status === 'active' ? 'نشطة الآن' : 'اكتملت'}</small></span><span className="cb-session-row-stats">{report.cyclesRecorded} دورة · {report.harvestCount} حصاد</span><ArrowLeft /></button> })}</div> : <div className="cb-empty-state"><Flag /><strong>لا توجد جلسات محفوظة</strong><span>ابدأ جلسة لتجميع الدورات والحصادات والمبيعات في تقرير واحد.</span></div>}
      </div>

      <div className="cb-session-report">
        {selectedReport ? <SavedReport session={selectedReport} tables={tables.map((table) => ({ id: table.id, number: table.number }))} report={selectedReport.report ?? reportFor(selectedReport, cycles, harvests, sales)} events={events.filter((event) => event.sessionId === selectedReport.id)} /> : <div className="cb-session-report-empty"><Activity /><span>سيظهر التقرير المحفوظ بعد إنهاء أول جلسة.</span></div>}
      </div>
    </section>
    <div className="cb-session-disclaimer"><Clock3 /> بيانات الجلسة يدوية ومحلية. الدخل المتوقع تقدير، والمبيعات الفعلية هي ما سجلته أنت فقط.</div>
  </div>
}

function SessionMetrics({ report }: { report: ReturnType<typeof calculateSessionReport> }) {
  return <div className="cb-session-metrics"><Metric label="الدورات المسجلة" value={String(report.cyclesRecorded)} /><Metric label="الحصادات" value={String(report.harvestCount)} /><Metric label="الأكياس المستلمة" value={String(report.bagsReceived)} /><Metric label="الإيراد المتوقع" value={formatMoney(report.expectedRevenue)} /><Metric label="الإيراد الفعلي" value={formatMoney(report.actualRevenue)} /></div>
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="cb-session-metric"><span>{label}</span><strong>{value}</strong></div>
}

function SavedReport({ session, tables, report, events }: { session: GrowthSession; tables: { id: string; number: number }[]; report: SessionReport; events: { id: string; label: string; createdAt: string }[] }) {
  const followed = session.tableIds.map((id) => tables.find((table) => table.id === id)?.number).filter((number): number is number => number !== undefined)
  return <article className="cb-saved-report"><div className="cb-report-heading"><span className="cb-panel-index">SESSION REPORT / FINAL SNAPSHOT</span><Check /></div><h2>{session.name}</h2><p>{new Date(session.startedAt).toLocaleString('ar')} → {session.endedAt ? new Date(session.endedAt).toLocaleString('ar') : 'قيد التنفيذ'}</p><div className="cb-report-tables"><span>الطاولات</span><strong>{followed.length ? followed.map((number) => `#${number}`).join(' · ') : 'غير محددة'}</strong></div><SessionMetrics report={report} /><div className="cb-report-revenue"><div><span>تقدير نظري · متوسط 3 أكياس</span><strong>{formatMoney(report.expectedRevenue)}</strong></div><div><span>مبيعات مسجلة خلال الجلسة</span><strong>{formatMoney(report.actualRevenue)}</strong></div></div>{session.notes && <div className="cb-report-note"><span>ملاحظات</span><p>{session.notes}</p></div>}<div className="cb-report-timeline"><span className="cb-panel-index">SESSION TIMELINE · {events.length}</span>{events.slice(0, 6).map((event) => <div key={event.id}><span className="cb-activity-marker" /><span>{event.label}</span><time>{new Date(event.createdAt).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' })}</time></div>)}{!events.length && <small>لا توجد أحداث مسجلة في الجلسة.</small>}</div></article>
}

function reportFor(session: GrowthSession, cycles: GrowthCycle[], harvests: HarvestRecord[], sales: SaleRecord[]) {
  return calculateSessionReport({ cycles: cycles.filter((cycle) => cycle.sessionId === session.id), harvests: harvests.filter((record) => record.sessionId === session.id), sales: sales.filter((record) => record.sessionId === session.id) })
}
