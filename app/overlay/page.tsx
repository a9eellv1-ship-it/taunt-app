'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Vibrate,
  Palette,
  Skull,
  Megaphone,
  Hourglass,
  Zap,
  Target,
  Coins,
  Eye,
  EyeOff,
  Play,
  type LucideIcon,
} from 'lucide-react'
import { Logo } from '@/components/taunt/logo'
import { Button } from '@/components/ui/button'
import { RARITY_META, formatCurrency, type Rarity } from '@/lib/taunt'
import { cn } from '@/lib/utils'

type Alert = {
  id: number
  name: string
  user: string
  icon: LucideIcon
  rarity: Rarity
  amount: number
}

const ALERT_POOL: Omit<Alert, 'id'>[] = [
  { name: 'Screen Shake', user: 'v0id_runner', icon: Vibrate, rarity: 'common', amount: 5 },
  { name: 'Rainbow Vision', user: 'glitch_queen', icon: Palette, rarity: 'epic', amount: 20 },
  { name: 'Boss Rush', user: 'neon_wolf', icon: Skull, rarity: 'legendary', amount: 75 },
  { name: 'Air Horn Blast', user: 'kirogamer', icon: Megaphone, rarity: 'common', amount: 8 },
  { name: 'Slow Motion', user: 'aria_lux', icon: Hourglass, rarity: 'epic', amount: 35 },
]

export default function OverlayPage() {
  const [showBackdrop, setShowBackdrop] = useState(true)
  const [alert, setAlert] = useState<Alert | null>(null)
  const [funded, setFunded] = useState(840)
  const goal = 1200
  const pct = Math.min(100, Math.round((funded / goal) * 100))

  // Auto-fill bounty progress toward goal
  useEffect(() => {
    const t = setInterval(() => {
      setFunded((f) => (f >= goal ? 840 : f + Math.floor(Math.random() * 30) + 5))
    }, 2500)
    return () => clearInterval(t)
  }, [])

  // Cycle action-card alerts
  useEffect(() => {
    let counter = 0
    function fire() {
      const base = ALERT_POOL[counter % ALERT_POOL.length]
      counter += 1
      setAlert({ ...base, id: Date.now() })
    }
    fire()
    const t = setInterval(fire, 6500)
    return () => clearInterval(t)
  }, [])

  function triggerTest() {
    const base = ALERT_POOL[Math.floor(Math.random() * ALERT_POOL.length)]
    setAlert({ ...base, id: Date.now() })
  }

  const meta = useMemo(() => (alert ? RARITY_META[alert.rarity] : null), [alert])

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Backdrop (preview only — transparent in OBS) */}
      {showBackdrop ? (
        <img
          src="/stream-backdrop.png"
          alt="Stream gameplay preview"
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(45deg, #14121c 25%, transparent 25%), linear-gradient(-45deg, #14121c 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #14121c 75%), linear-gradient(-45deg, transparent 75%, #14121c 75%)',
            backgroundSize: '32px 32px',
            backgroundPosition: '0 0, 0 16px, 16px -16px, -16px 0',
            backgroundColor: '#0e0c15',
          }}
        />
      )}

      {/* ===== BROADCAST HUD (this is what OBS captures) ===== */}

      {/* Top bar: brand + live goal ticker */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-3 rounded-lg border border-primary/40 bg-background/70 px-3 py-2 backdrop-blur-md glow-primary">
          <Logo />
          <span className="hidden font-mono text-xs text-neon sm:inline">/ live bounties</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-2 font-mono text-xs text-foreground backdrop-blur-md">
          <span className="flex size-2 animate-pulse-glow rounded-full bg-destructive" />
          REC · 12,480 watching
        </div>
      </div>

      {/* Action card alert (top-right) */}
      {alert && meta && (
        <div key={alert.id} className="absolute right-6 top-20 origin-right animate-alert">
          <div
            className={cn(
              'flex items-center gap-3 rounded-xl border bg-background/85 p-4 pr-6 backdrop-blur-md',
            )}
            style={{ borderColor: meta.color, boxShadow: `0 0 30px -6px ${meta.color}` }}
          >
            <span
              className="flex size-12 items-center justify-center rounded-lg"
              style={{ color: meta.color, backgroundColor: `${meta.color}22` }}
            >
              <alert.icon className="size-6" />
            </span>
            <div className="flex flex-col">
              <span
                className="font-mono text-[0.65rem] font-bold uppercase tracking-widest"
                style={{ color: meta.color }}
              >
                {meta.label} · Action Card
              </span>
              <span className="text-lg font-bold leading-tight text-foreground">{alert.name}</span>
              <span className="font-mono text-xs text-muted-foreground">
                @{alert.user} · {formatCurrency(alert.amount)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Bounty progress HUD (bottom-left) */}
      <div className="absolute bottom-6 left-6 w-[min(92vw,420px)]">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-background/80 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-[0.65rem] font-bold uppercase tracking-widest text-primary">
              <Target className="size-3.5" />
              Community Bounty
            </span>
            <span className="rounded-full bg-rarity-legendary/15 px-2 py-0.5 font-mono text-[0.6rem] font-bold uppercase tracking-widest text-rarity-legendary">
              Legendary
            </span>
          </div>

          <p className="text-pretty text-sm font-semibold leading-snug text-foreground">
            Beat the final boss with a dance pad controller
          </p>

          <div className="flex flex-col gap-2">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-neon transition-all duration-700 ease-out"
                style={{ width: `${pct}%`, boxShadow: '0 0 14px var(--neon)' }}
              />
            </div>
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="flex items-center gap-1 font-bold text-neon">
                <Coins className="size-3.5" />
                {formatCurrency(funded)}
              </span>
              <span className="text-muted-foreground">
                {pct}% of {formatCurrency(goal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Latest deploy chip (bottom-right) */}
      <div className="absolute bottom-6 right-6 hidden items-center gap-2 rounded-full border border-neon/40 bg-background/80 px-3 py-2 font-mono text-xs text-neon backdrop-blur-md sm:flex">
        <Zap className="size-3.5" />
        cards deployed today: 148
      </div>

      {/* ===== PREVIEW CONTROLS (hidden in OBS capture) ===== */}
      <div className="absolute left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-background/90 px-2 py-1.5 shadow-lg backdrop-blur-md">
        <span className="px-2 font-mono text-[0.6rem] uppercase tracking-widest text-muted-foreground">
          Preview
        </span>
        <Button size="sm" variant="outline" onClick={() => setShowBackdrop((s) => !s)}>
          {showBackdrop ? <EyeOff data-icon="inline-start" /> : <Eye data-icon="inline-start" />}
          {showBackdrop ? 'Transparency' : 'Gameplay'}
        </Button>
        <Button size="sm" onClick={triggerTest}>
          <Play data-icon="inline-start" />
          Test alert
        </Button>
      </div>
    </div>
  )
}
