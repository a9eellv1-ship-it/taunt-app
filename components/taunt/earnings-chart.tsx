import { EARNINGS, formatCurrency } from '@/lib/taunt'

export function EarningsChart() {
  const max = Math.max(...EARNINGS.map((e) => e.amount))

  return (
    <div className="flex h-40 items-stretch gap-2 sm:gap-3">
      {EARNINGS.map((e) => {
        const height = (e.amount / max) * 100
        const isPeak = e.amount === max
        return (
          <div key={e.day} className="group flex flex-1 flex-col items-center justify-end gap-2">
            <span className="font-mono text-[0.65rem] text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
              {formatCurrency(e.amount)}
            </span>
            <div className="flex w-full flex-1 items-end">
              <div className={cnBar(isPeak)} style={{ height: `${Math.max(height, 6)}%` }} />
            </div>
            <span className="font-mono text-[0.65rem] text-muted-foreground">{e.day}</span>
          </div>
        )
      })}
    </div>
  )
}

function cnBar(isPeak: boolean) {
  return [
    'w-full rounded-t-md transition-all',
    isPeak
      ? 'bg-neon shadow-[0_0_20px_-2px_var(--neon)]'
      : 'bg-primary/70 hover:bg-primary',
  ].join(' ')
}
