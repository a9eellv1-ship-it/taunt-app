import { DollarSign, Coins, Target, Users, TrendingUp } from 'lucide-react'
import { SiteNav } from '@/components/taunt/site-nav'
import { StatCard } from '@/components/taunt/stat-card'
import { EarningsChart } from '@/components/taunt/earnings-chart'
import { BountyQueue } from '@/components/taunt/dashboard/bounty-queue'
import { WithdrawPanel } from '@/components/taunt/dashboard/withdraw-panel'
import { OverlayLink } from '@/components/taunt/dashboard/overlay-link'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/lib/taunt'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function DashboardPage() {
  // جلب البيانات الحقيقية من قاعدة البيانات
  const user = await prisma.user.findFirst({
    include: {
      bounties: true,
    }
  })

  // إذا لم توجد بيانات بعد، نستخدم قيم افتراضية حتى تسجل في الداتابيز
  const userName = user?.name || "NovaBlast"
  const totalEarnings = user?.totalEarnings || 0
  const weeklyEarnings = user?.weeklyEarnings || 0
  const bountiesCleared = user?.bountiesCleared || 0
  const backersCount = user?.backersCount || 0
  const todayEarnings = user?.todayEarnings || 0
  const activeChallenges = user?.activeChallenges || 0

  return (
    <div className="min-h-screen grid-bg">
      <SiteNav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-col gap-2">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">Streamer Console</p>
          <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back, <span className="text-primary text-glow-primary">{userName}</span>
          </h1>
          <p className="text-muted-foreground">
            Your bounties earned {formatCurrency(todayEarnings)} today across {activeChallenges} active challenges.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total Earnings" value={formatCurrency(totalEarnings)} delta="18.2%" icon={DollarSign} />
          <StatCard label="This Week" value={formatCurrency(weeklyEarnings)} delta="9.4%" icon={TrendingUp} accent="neon" />
          <StatCard label="Bounties Cleared" value={bountiesCleared.toString()} delta="24" icon={Target} />
          <StatCard label="Backers" value={backersCount.toLocaleString()} delta="2.1%" icon={Users} accent="neon" />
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
                    {formatCurrency(weeklyEarnings)}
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