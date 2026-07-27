'use client'

import { useCallback, useEffect, useState } from 'react'
import { Check, X, SkipForward, Coins, Users, Zap, Timer, Gauge } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/taunt/kbd'
import { RarityBadge } from '@/components/taunt/rarity-badge'
import { PENDING_BOUNTIES, formatCurrency, avatarUrl, type Bounty } from '@/lib/taunt'
import { cn } from '@/lib/utils'

type Decision = 'approve' | 'reject' | 'skip'

// Build a larger review deck by cloning the demo bounties.
const DECK: Bounty[] = [...PENDING_BOUNTIES, ...PENDING_BOUNTIES].map((b, i) => ({
  ...b,
  id: `${b.id}-${i}`,
}))

export function ModStation() {
  const [index, setIndex] = useState(0)
  const [stats, setStats] = useState({ approved: 0, rejected: 0, skipped: 0 })
  const [flash, setFlash] = useState<Decision | null>(null)

  const current = DECK[index]
  const done = index >= DECK.length

  const decide = useCallback(
    (decision: Decision) => {
      if (index >= DECK.length) return
      const bounty = DECK[index]
      setFlash(decision)
      setTimeout(() => setFlash(null), 180)
      setStats((s) => ({
        approved: s.approved + (decision === 'approve' ? 1 : 0),
        rejected: s.rejected + (decision === 'reject' ? 1 : 0),
        skipped: s.skipped + (decision === 'skip' ? 1 : 0),
      }))
      if (decision === 'approve') {
        toast.success(`Verified: ${bounty.title.slice(0, 32)}…`)
      } else if (decision === 'reject') {
        toast.error(`Rejected: ${bounty.title.slice(0, 32)}…`)
      }
      setIndex((i) => i + 1)
    },
    [index],
  )

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat) return
      const key = e.key.toLowerCase()
      if (key === 'a') {
        e.preventDefault()
        decide('approve')
      } else if (key === 'r') {
        e.preventDefault()
        decide('reject')
      } else if (key === ' ' || key === 'arrowright') {
        e.preventDefault()
        decide('skip')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [decide])

  const reviewed = stats.approved + stats.rejected + stats.skipped

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Main review card */}
      <div className="lg:col-span-2">
        <Card
          className={cn(
            'relative min-h-[440px] overflow-hidden border-border bg-card/60 transition-all duration-150',
            flash === 'approve' && 'border-neon glow-neon',
            flash === 'reject' && 'border-destructive shadow-[0_0_28px_-4px_var(--destructive)]',
          )}
        >
          <CardContent className="flex min-h-[440px] flex-col">
            {done ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-neon/15 text-neon">
                  <Check className="size-7" />
                </span>
                <div>
                  <p className="text-xl font-bold">Queue cleared</p>
                  <p className="text-sm text-muted-foreground">
                    You reviewed {reviewed} bounties this shift.
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIndex(0)
                    setStats({ approved: 0, rejected: 0, skipped: 0 })
                  }}
                >
                  Restart shift
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">
                    #{current.id}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {index + 1} / {DECK.length}
                  </span>
                </div>

                <div className="flex flex-1 flex-col items-center justify-center gap-5 py-6 text-center">
                  <div className="flex items-center gap-3">
                    <img
                      src={avatarUrl(current.avatarSeed) || '/placeholder.svg'}
                      alt={`${current.submittedBy} avatar`}
                      className="size-11 rounded-md ring-1 ring-border"
                    />
                    <div className="text-left">
                      <p className="font-mono text-sm text-foreground">@{current.submittedBy}</p>
                      <p className="font-mono text-xs text-muted-foreground">{current.submittedAt}</p>
                    </div>
                  </div>

                  <RarityBadge rarity={current.rarity} />

                  <h2 className="text-balance text-2xl font-bold leading-tight sm:text-3xl">
                    {current.title}
                  </h2>
                  <p className="max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
                    {current.description}
                  </p>

                  <div className="flex items-center gap-6 font-mono text-sm">
                    <span className="flex items-center gap-1.5 font-bold text-neon">
                      <Coins className="size-4" />
                      {formatCurrency(current.amount)}
                    </span>
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="size-4" />
                      {current.backers}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <Button
                    variant="destructive"
                    className="h-14 flex-col gap-1"
                    onClick={() => decide('reject')}
                  >
                    <span className="flex items-center gap-1.5 font-semibold">
                      <X className="size-4" /> Reject
                    </span>
                    <Kbd>R</Kbd>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-14 flex-col gap-1"
                    onClick={() => decide('skip')}
                  >
                    <span className="flex items-center gap-1.5 font-semibold">
                      <SkipForward className="size-4" /> Skip
                    </span>
                    <Kbd>Space</Kbd>
                  </Button>
                  <Button
                    className="h-14 flex-col gap-1 bg-neon text-neon-foreground hover:bg-neon/85"
                    onClick={() => decide('approve')}
                  >
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Check className="size-4" /> Approve
                    </span>
                    <Kbd className="border-neon-foreground/30 text-neon-foreground">A</Kbd>
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Sidebar: session stats + shortcuts */}
      <div className="flex flex-col gap-6">
        <Card className="border-border bg-card/60">
          <CardContent className="flex flex-col gap-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Gauge className="size-4 text-primary" />
              Shift Stats
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <Stat label="Approved" value={stats.approved} tone="neon" />
              <Stat label="Rejected" value={stats.rejected} tone="destructive" />
              <Stat label="Skipped" value={stats.skipped} tone="muted" />
            </div>
            <div className="flex items-center justify-between rounded-md border border-border bg-background/40 px-3 py-2 text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Timer className="size-3.5" /> Avg. decision
              </span>
              <span className="font-mono font-bold text-neon">1.2s</span>
            </div>
            <div className="flex items-center justify-between rounded-md border border-border bg-background/40 px-3 py-2 text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Zap className="size-3.5" /> Latency
              </span>
              <span className="font-mono font-bold text-neon">28ms</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card/60">
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm font-semibold">Keyboard Shortcuts</p>
            <ShortcutRow keys={['A']} label="Approve bounty" />
            <ShortcutRow keys={['R']} label="Reject bounty" />
            <ShortcutRow keys={['Space']} label="Skip / next" />
            <p className="pt-1 text-xs text-muted-foreground">
              Keys work anywhere on this page for zero-mouse moderation.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone: 'neon' | 'destructive' | 'muted'
}) {
  return (
    <div className="rounded-md border border-border bg-background/40 py-3">
      <p
        className={cn(
          'font-mono text-2xl font-bold',
          tone === 'neon' && 'text-neon',
          tone === 'destructive' && 'text-destructive',
          tone === 'muted' && 'text-muted-foreground',
        )}
      >
        {value}
      </p>
      <p className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">{label}</p>
    </div>
  )
}

function ShortcutRow({ keys, label }: { keys: string[]; label: string }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-border bg-background/40 px-3 py-2">
      <span className="text-sm text-foreground">{label}</span>
      <span className="flex gap-1">
        {keys.map((k) => (
          <Kbd key={k}>{k}</Kbd>
        ))}
      </span>
    </div>
  )
}
