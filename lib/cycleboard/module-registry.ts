import type { LucideIcon } from 'lucide-react'
import { Activity, BarChart3, BookOpen, Boxes, CalendarDays, CircleDollarSign, Clock3, Gauge, Grid2X2, Settings2, Zap } from 'lucide-react'

export interface ModuleNavigationItem {
  id: string
  label: string
  href: string
  icon: LucideIcon
}

export interface ModuleNavigationGroup {
  id: string
  label: string
  items: ModuleNavigationItem[]
}

export interface ModuleDefinition {
  id: string
  name: string
  shortName: string
  accentColor: string
  accentForeground: string
  baseRoute: string
  entryRoute: string
  domainPackage: string
  enabled: boolean
  moduleVersion: string
  featureFlags: string[]
  icon: LucideIcon
  navigationGroups: ModuleNavigationGroup[]
}

export const moduleRegistry: ModuleDefinition[] = [
  {
    id: 'grow-room',
    name: 'Grow Room',
    shortName: 'GROW ROOM',
    accentColor: '#B8E58E',
    accentForeground: '#090F0B',
    baseRoute: '/grow-room',
    entryRoute: '/dashboard',
    domainPackage: 'lib/cycleboard',
    enabled: true,
    moduleVersion: '1.0.0',
    featureFlags: ['localSessions', 'sessionReports', 'sessionFilters', 'commandPalette'],
    icon: Grid2X2,
    navigationGroups: [
      { id: 'operate', label: 'OPERATE', items: [
        { id: 'dashboard', label: 'نظرة عامة', href: '/dashboard', icon: Gauge },
        { id: 'grow-room', label: 'غرفة الزراعة', href: '/grow-room', icon: Grid2X2 },
        { id: 'cycles', label: 'دورات النمو', href: '/cycles', icon: Clock3 },
        { id: 'sessions', label: 'الجلسات والتقارير', href: '/sessions', icon: CalendarDays },
      ] },
      { id: 'optimize', label: 'OPTIMIZE', items: [
        { id: 'harvest', label: 'ذكاء الحصاد', href: '/harvest', icon: BarChart3 },
        { id: 'upgrades', label: 'مخطط الترقيات', href: '/upgrades', icon: Zap },
        { id: 'economy', label: 'الاقتصاد', href: '/economy', icon: CircleDollarSign },
      ] },
      { id: 'records', label: 'RECORDS', items: [
        { id: 'inventory', label: 'المخزون', href: '/inventory', icon: Boxes },
        { id: 'history', label: 'السجل', href: '/history', icon: Activity },
        { id: 'knowledge', label: 'دليل اللعبة', href: '/knowledge', icon: BookOpen },
        { id: 'settings', label: 'الإعدادات والبيانات', href: '/settings', icon: Settings2 },
      ] },
    ],
  },
]

export const enabledModules = moduleRegistry.filter((module) => module.enabled)
export const activeModule = enabledModules[0]!
export const moduleNavigationItems = activeModule.navigationGroups.flatMap((group) => group.items)
export const modulePageTitles = Object.fromEntries(moduleNavigationItems.map((item) => [item.id, item.label])) as Record<string, string>
