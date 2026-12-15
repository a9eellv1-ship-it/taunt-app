import { notFound } from 'next/navigation'
import { AppShell } from '@/components/cycleboard/app-shell'

const sections = ['dashboard', 'grow-room', 'cycles', 'sessions', 'harvest', 'upgrades', 'economy', 'inventory', 'history', 'knowledge', 'settings']

export function generateStaticParams() {
  return sections.filter((section) => section !== 'dashboard').map((section) => ({ section }))
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  if (!sections.includes(section)) notFound()
  return <AppShell section={section} />
}
