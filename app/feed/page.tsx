import { Store, Flame, Sparkles } from 'lucide-react'
import { SiteNav } from '@/components/taunt/site-nav'
import { CreateBountyForm } from '@/components/taunt/feed/create-bounty-form'
import { FundingList } from '@/components/taunt/feed/funding-list'
import { ActionStore } from '@/components/taunt/feed/action-store'

export default function FeedPage() {
  return (
    <div className="min-h-screen grid-bg">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-col gap-2">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-primary">
            <Store className="size-3.5" />
            Bounty Feed &amp; Store
          </p>
          <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Fund the chaos
          </h1>
          <p className="text-muted-foreground">
            Back live challenges, launch your own, and deploy rarity-tiered action cards.
          </p>
        </div>

        {/* Create + Fundable */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-24">
              <CreateBountyForm />
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-3">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Flame className="size-5 text-primary" />
              Active Fundable Bounties
            </h2>
            <FundingList />
          </div>
        </div>

        {/* Store */}
        <section className="mt-12 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Sparkles className="size-5 text-neon" />
              Action Card Store
            </h2>
            <p className="text-sm text-muted-foreground">
              Spend to trigger real-time effects on stream. Higher rarity, bigger chaos.
            </p>
          </div>
          <ActionStore />
        </section>
      </main>
    </div>
  )
}
