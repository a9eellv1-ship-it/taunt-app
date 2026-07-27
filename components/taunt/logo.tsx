import { Crosshair } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="relative flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground glow-primary">
        <Crosshair className="size-5" strokeWidth={2.5} />
      </span>
      <span className="font-mono text-lg font-bold tracking-[0.2em] text-foreground">
        TAUNT
      </span>
    </div>
  )
}
