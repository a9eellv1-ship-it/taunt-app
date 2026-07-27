import { DollarSign, Coins, Target, Users, TrendingUp } from 'lucide-react'
import { SiteNav } from '@/components/taunt/site-nav'
import { StatCard } from '@/components/taunt/stat-card'
import { EarningsChart } from '@/components/taunt/earnings-chart'
import { BountyQueue } from '@/components/taunt/dashboard/bounty-queue'
import { WithdrawPanel } from '@/components/taunt/dashboard/withdraw-panel'
import { OverlayLink } from '@/components/taunt/dashboard/overlay-link'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/lib/taunt'

export default function DashboardPage() {
  return (
    <div className="min-h-screen grid-bg">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-col gap-2">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">Streamer Console</p>
          <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back, <span className="text-primary text-glow-primary">NovaBlast</span>
          </h1>
          <p className="text-muted-foreground">
            Your bounties earned {formatCurrency(1340)} today across 3 active challenges.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total Earnings" value={formatCurrency(24680)} delta="18.2%" icon={DollarSign} />
          <StatCard label="This Week" value={formatCurrency(6100)} delta="9.4%" icon={TrendingUp} accent="neon" />
          <StatCard label="Bounties Cleared" value="312" delta="24" icon={Target} />
          <StatCard label="Backers" value="4,821" delta="2.1%" icon={Users} accent="neon" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left: earnings + queue */}
          <div className="flex flex-col gap-6 lg:col-span-2">
            <Card className="border-border bg-card/60">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <CardTitle className="flex items-center gap-2">
                      <Coins className="size-5 text-neon" />
                      Earnings Overview
                    </CardTitle>
                    <CardDescription>Last 7 days of verified bounty payouts.</CardDescription>
                  </div>
                  <span className="font-mono text-2xl font-bold text-neon text-glow-neon">
                    {formatCurrency(6100)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <EarningsChart />
              </CardContent>
            </Card>

            <BountyQueue />
          </div>

          {/* Right: withdraw + overlay */}
          <div className="flex flex-col gap-6">
            <WithdrawPanel />
            <OverlayLink />
          </div>
        </div>
      </main>
    </div>
  )
}
