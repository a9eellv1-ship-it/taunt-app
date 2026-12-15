'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Activity, BarChart3, BookOpen, Boxes, CalendarDays, CircleDollarSign, Clock3, Database, Flower2, Gauge, Grid2X2, Leaf, Menu, Settings2, Sprout, X, Zap } from 'lucide-react'
import { ensureDatabase } from '@/lib/cycleboard/db'
import { OverviewPage } from './overview-page'
import { GrowRoomPage } from './grow-room-page'
import { CyclesPage, EconomyPage, HarvestPage, HistoryPage, InventoryPage, SettingsPage, UpgradesPage } from './section-pages'
import { KnowledgePage } from './knowledge-page'
import { SessionsPage } from './sessions-page'

const items = [
  { id: 'dashboard', label: 'نظرة عامة', icon: Gauge },
  { id: 'grow-room', label: 'غرفة الزراعة', icon: Grid2X2 },
  { id: 'cycles', label: 'دورات النمو', icon: Clock3 },
  { id: 'sessions', label: 'الجلسات والتقارير', icon: CalendarDays },
  { id: 'harvest', label: 'ذكاء الحصاد', icon: BarChart3 },
  { id: 'upgrades', label: 'مخطط الترقيات', icon: Zap },
  { id: 'economy', label: 'الاقتصاد', icon: CircleDollarSign },
  { id: 'inventory', label: 'المخزون', icon: Boxes },
  { id: 'history', label: 'السجل', icon: Activity },
  { id: 'knowledge', label: 'دليل اللعبة', icon: BookOpen },
  { id: 'settings', label: 'الإعدادات والبيانات', icon: Settings2 },
]
const titles: Record<string, string> = Object.fromEntries(items.map((item) => [item.id, item.label]))

export function AppShell({ section = 'dashboard' }: { section?: string }) {
  const [ready, setReady] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => { ensureDatabase().then(() => setReady(true)).catch(() => setReady(true)) }, [])

  const current = titles[section] ? section : 'dashboard'
  return (
    <div className="cb-app" dir="rtl">
      <aside className={`cb-sidebar ${menuOpen ? 'is-open' : ''}`}>
        <Link href="/dashboard" className="cb-brand" aria-label="CYCLEBOARD الرئيسية">
          <span className="cb-brand-mark"><Sprout aria-hidden="true" /></span>
          <span><strong>CYCLEBOARD</strong><small>ROB RUN · ذكاء غرفة الزراعة</small></span>
        </Link>
        <div className="cb-side-label">مساحة العمل</div>
        <nav className="cb-nav" aria-label="التنقل الرئيسي">
          {items.map(({ id, label, icon: Icon }) => <Link key={id} href={id === 'dashboard' ? '/dashboard' : `/${id}`} className={`cb-nav-link ${current === id ? 'active' : ''}`} onClick={() => setMenuOpen(false)} aria-current={current === id ? 'page' : undefined}><Icon aria-hidden="true" /><span>{label}</span>{current === id && <span className="cb-nav-current" />}</Link>)}
        </nav>
        <div className="cb-sidebar-foot"><div className="cb-status-dot" /><span>قاعدة بيانات محلية</span><span className="cb-local-pill">على هذا الجهاز</span></div>
        <div className="cb-sidebar-note"><Leaf aria-hidden="true" /><span>بياناتك تبقى في هذا المتصفح. صدّر نسخة احتياطية لنقلها إلى جهاز آخر.</span></div>
      </aside>
      {menuOpen && <button type="button" className="cb-backdrop" aria-label="إغلاق القائمة" onClick={() => setMenuOpen(false)} />}
      <div className="cb-main-wrap">
        <header className="cb-topbar">
          <button className="cb-mobile-menu" type="button" aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
          <div className="cb-breadcrumb"><span>ROB RUN</span><span className="cb-crumb-slash">/</span><strong>{titles[current]}</strong></div>
          <div className="cb-topbar-right"><span className="cb-mode-label"><span className="cb-status-dot" /> محلي · دون اتصال</span><Link href="/settings" className="cb-icon-link" aria-label="الإعدادات"><Database /></Link></div>
        </header>
        <main className="cb-content">
          {!ready ? <div className="cb-loading"><div className="cb-loading-mark"><Sprout /></div><span>تهيئة غرفة الزراعة…</span></div> : <>
            {current === 'dashboard' && <OverviewPage />}
            {current === 'grow-room' && <GrowRoomPage />}
            {current === 'cycles' && <CyclesPage />}
            {current === 'sessions' && <SessionsPage />}
            {current === 'harvest' && <HarvestPage />}
            {current === 'upgrades' && <UpgradesPage />}
            {current === 'economy' && <EconomyPage />}
            {current === 'inventory' && <InventoryPage />}
            {current === 'history' && <HistoryPage />}
            {current === 'knowledge' && <KnowledgePage />}
            {current === 'settings' && <SettingsPage />}
          </>}
        </main>
        <footer className="cb-footer"><span><Flower2 /> CYCLEBOARD <b>1.0</b></span><span>رفيق يدوي مستقل · لا يتصل باللعبة</span></footer>
      </div>
    </div>
  )
}
