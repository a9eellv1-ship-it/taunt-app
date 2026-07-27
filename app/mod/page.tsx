import { ShieldCheck, Radio } from 'lucide-react'
import { SiteNav } from '@/components/taunt/site-nav'
import { ModStation } from '@/components/taunt/mod/mod-station'

export default function ModPage() {
  return (
    <div className="min-h-screen grid-bg">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-primary">
              <ShieldCheck className="size-3.5" />
              Moderator Panel
            </p>
            <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              Verification Station
            </h1>
            <p className="text-muted-foreground">
              Low-latency review deck. Fly through the queue with keyboard-only controls.
            </p>
          </div>
          <span className="flex items-center gap-2 rounded-full border border-neon/40 bg-neon/10 px-3 py-1.5 text-xs font-semibold text-neon">
            <Radio className="size-3.5 animate-pulse-glow" />
            Connected · 28ms
          </span>
        </div>

        <ModStation />
      </main>
    </div>
  )
}
