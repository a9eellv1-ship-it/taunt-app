'use client'

import Link from 'next/link'
import { Suspense, useEffect, useState, type CSSProperties } from 'react'
import { ChevronDown, Flower2, Leaf, Menu, Search, Sprout, X } from 'lucide-react'
import { ensureDatabase } from '@/lib/cycleboard/db'
import { activeModule, enabledModules, moduleNavigationItems, modulePageTitles } from '@/lib/cycleboard/module-registry'
import { OverviewPage } from './overview-page'
import { GrowRoomPage } from './grow-room-page'
import { CyclesPage, EconomyPage, HarvestPage, InventoryPage, SettingsPage, UpgradesPage } from './section-pages'
import { HistoryPage } from './history-page'
import { KnowledgePage } from './knowledge-page'
import { SessionsPage } from './sessions-page'
import { CommandPalette } from './command-palette'

const mobilePrimaryIds = ['dashboard', 'grow-room', 'cycles', 'harvest']

export function AppShell({ section = 'dashboard' }: { section?: string }) {
  const [ready, setReady] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [moduleSheetOpen, setModuleSheetOpen] = useState(false)
  const current = modulePageTitles[section] ? section : 'dashboard'
  const currentTitle = modulePageTitles[current] ?? modulePageTitles.dashboard
  const ModuleIcon = activeModule.icon
  const moduleStyle = { '--module-accent': activeModule.accentColor, '--module-accent-foreground': activeModule.accentForeground } as CSSProperties

  useEffect(() => { ensureDatabase().then(() => setReady(true)).catch(() => setReady(true)) }, [])
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen(true)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  return <div className="cb-app" dir="rtl" style={moduleStyle}>
    <nav className="cb-module-rail" aria-label="وحدات ROB RUN">
      <span className="cb-rail-wordmark">CB</span>
      <button className="cb-rail-module active" type="button" title={`فتح الوحدات المسجلة · ${activeModule.name}`} aria-label={`فتح الوحدات المسجلة · ${activeModule.name}`} onClick={() => setModuleSheetOpen(true)}><ModuleIcon aria-hidden="true" /><span className="cb-rail-active-mark" /></button>
      <span className="cb-rail-spacer" />
      <span className="cb-rail-index">01</span>
    </nav>

    <aside className={`cb-sidebar ${menuOpen ? 'is-open' : ''}`}>
      <Link href={activeModule.entryRoute} className="cb-brand" aria-label="CYCLEBOARD الرئيسية">
        <span className="cb-brand-mark"><Sprout aria-hidden="true" /></span>
        <span><strong>CYCLEBOARD</strong><small>ROB RUN · COMMAND CENTER</small></span>
      </Link>
      <div className="cb-sidebar-module"><span>ACTIVE MODULE / 01</span><strong>{activeModule.name}</strong><small>{activeModule.shortName}</small></div>
      <nav className="cb-nav" aria-label={`التنقل داخل ${activeModule.name}`}>
        {activeModule.navigationGroups.map((group) => <div className="cb-nav-group" key={group.id}><div className="cb-side-label">{group.label}</div>{group.items.map(({ id, label, icon: Icon, href }) => <Link key={id} href={href} className={`cb-nav-link ${current === id ? 'active' : ''}`} onClick={() => setMenuOpen(false)} aria-current={current === id ? 'page' : undefined}><Icon aria-hidden="true" /><span>{label}</span>{current === id && <span className="cb-nav-current" />}</Link>)}</div>)}
      </nav>
      <div className="cb-sidebar-foot"><div className="cb-status-dot" /><span>قاعدة بيانات محلية</span><span className="cb-local-pill">على هذا الجهاز</span></div>
      <div className="cb-sidebar-note"><Leaf aria-hidden="true" /><span>بياناتك تبقى في هذا المتصفح. صدّر نسخة احتياطية لنقلها إلى جهاز آخر.</span></div>
      <button type="button" className="cb-sidebar-module-switch" onClick={() => setModuleSheetOpen(true)}><ModuleIcon /><span><small>الوحدات المسجلة</small><strong>{activeModule.name}</strong></span><ChevronDown /></button>
    </aside>
    {menuOpen && <button type="button" className="cb-backdrop" aria-label="إغلاق القائمة" onClick={() => setMenuOpen(false)} />}

    <div className="cb-main-wrap">
      <header className="cb-topbar">
        <button className="cb-mobile-menu" type="button" aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح المزيد'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        <div className="cb-breadcrumb"><span>{activeModule.name}</span><span className="cb-crumb-slash">/</span><strong>{currentTitle}</strong></div>
        <button className="cb-search-trigger" type="button" onClick={() => setCommandOpen(true)} aria-label="بحث سريع · Ctrl K"><Search /><span>بحث سريع</span><kbd>⌘K</kbd></button>
        <div className="cb-topbar-right"><span className="cb-mode-label"><span className="cb-status-dot" /> محلي · دون اتصال</span><button className="cb-icon-link" type="button" aria-label="فتح الوحدات المسجلة" onClick={() => setModuleSheetOpen(true)}><ModuleIcon /></button></div>
      </header>
      <main className="cb-content">
        {!ready ? <div className="cb-loading"><div className="cb-loading-mark"><Sprout /></div><span>تهيئة غرفة الزراعة…</span></div> : <>
          {current === 'dashboard' && <OverviewPage />}
          {current === 'grow-room' && <Suspense fallback={<div className="cb-loading"><div className="cb-loading-mark"><Sprout /></div><span>تحميل غرفة الزراعة…</span></div>}><GrowRoomPage /></Suspense>}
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

    <nav className="cb-bottom-nav" aria-label="التنقل السريع">
      {moduleNavigationItems.filter((item) => mobilePrimaryIds.includes(item.id)).map(({ id, href, icon: Icon }) => <Link key={id} href={href} className={`cb-bottom-nav-item ${current === id ? 'active' : ''}`} aria-current={current === id ? 'page' : undefined} onClick={() => setMenuOpen(false)}><Icon aria-hidden="true" /><span>{id === 'dashboard' ? 'نظرة' : id === 'grow-room' ? 'الغرفة' : id === 'cycles' ? 'الدورات' : 'الحصاد'}</span></Link>)}
      <button className={`cb-bottom-nav-item ${menuOpen ? 'active' : ''}`} type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}><Menu aria-hidden="true" /><span>المزيد</span></button>
    </nav>
    {commandOpen && <CommandPalette onClose={() => setCommandOpen(false)} />}
    {moduleSheetOpen && <ModuleSwitcherSheet onClose={() => setModuleSheetOpen(false)} />}
  </div>
}

function ModuleSwitcherSheet({ onClose }: { onClose: () => void }) {
  return <div className="cb-module-sheet-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="cb-module-sheet" role="dialog" aria-modal="true" aria-labelledby="module-sheet-title"><div className="cb-module-sheet-head"><div><span className="cb-panel-index">REGISTERED ROB RUN MODULES</span><h2 id="module-sheet-title">اختر وحدة العمل</h2></div><button type="button" className="cb-icon-button" aria-label="إغلاق" onClick={onClose}><X /></button></div><div className="cb-module-sheet-list">{enabledModules.map((module, index) => { const Icon = module.icon; return <Link className="cb-module-sheet-item active" key={module.id} href={module.entryRoute} onClick={onClose} aria-current="page"><span className="cb-module-sheet-icon"><Icon /></span><span><strong>{module.name}</strong><small>{module.shortName} · v{module.moduleVersion}</small></span><span className="cb-module-sheet-status">{String(index + 1).padStart(2, '0')} · ACTIVE</span></Link> })}</div><p className="cb-module-sheet-note">تظهر هنا الوحدات المسجلة والمتاحة فقط.</p></section></div>
}
