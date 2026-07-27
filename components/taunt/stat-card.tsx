import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type StatCardProps = {
  label: string
  value: string
  delta?: string
  trend?: 'up' | 'down'
  icon: LucideIcon
  accent?: 'primary' | 'neon'
}

export function StatCard({
  label,
  value,
  delta,
  trend = 'up',
  icon: Icon,
  accent = 'primary',
}: StatCardProps) {
  const Trend = trend === 'up' ? ArrowUpRight : ArrowDownRight
  return (
    <Card className="relative overflow-hidden border-border bg-card/60">
      <div
        className={cn(
          'pointer-events-none absolute -right-6 -top-6 size-24 rounded-full blur-2xl',
          accent === 'primary' ? 'bg-primary/20' : 'bg-neon/20',
        )}
      />
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </span>
          <span
            className={cn(
              'flex size-8 items-center justify-center rounded-md',
              accent === 'primary'
                ? 'bg-primary/15 text-primary'
                : 'bg-neon/15 text-neon',
            )}
          >
            <Icon className="size-4" />
          </span>
        </div>
        <div className="flex items-end justify-between gap-2">
          <span className="font-mono text-2xl font-bold text-foreground">{value}</span>
          {delta && (
            <span
              className={cn(
                'flex items-center gap-0.5 text-xs font-semibold',
                trend === 'up' ? 'text-neon' : 'text-destructive',
              )}
            >
              <Trend className="size-3" />
              {delta}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
