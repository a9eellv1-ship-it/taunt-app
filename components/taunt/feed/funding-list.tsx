'use client'

import { useState } from 'react'
import { Users, Flame, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RarityBadge } from '@/components/taunt/rarity-badge'
import { FUNDING_BOUNTIES, RARITY_META, formatCurrency, avatarUrl, type Bounty } from '@/lib/taunt'

export function FundingList() {
  const [bounties, setBounties] = useState<Bounty[]>(FUNDING_BOUNTIES)

  function boost(id: string) {
    setBounties((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, funded: Math.min(b.goal, b.funded + 25), backers: b.backers + 1 }
          : b,
      ),
    )
    toast.success('+$25 pledged', { description: 'You boosted this bounty toward its goal.' })
  }

  return (
    <div className="flex flex-col gap-4">
      {bounties.map((b) => {
        const pct = Math.round((b.funded / b.goal) * 100)
        const meta = RARITY_META[b.rarity]
        const funded = b.funded >= b.goal
        return (
          <Card key={b.id} className="overflow-hidden border-border bg-card/60 transition-colors hover:border-primary/40">
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <img
                  src={avatarUrl(b.avatarSeed) || '/placeholder.svg'}
                  alt={`${b.submittedBy} avatar`}
                  className="size-10 shrink-0 rounded-md ring-1 ring-border"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <RarityBadge rarity={b.rarity} />
                    <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
                      <Flame className="size-3 text-primary" /> {b.submittedAt}
                    </span>
                  </div>
                  <p className="text-pretty text-sm font-semibold leading-snug">{b.title}</p>
                  <p className="text-pretty text-xs leading-relaxed text-muted-foreground">{b.description}</p>
                </div>
              </div>

              {/* Progress */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="font-bold text-neon">{formatCurrency(b.funded)}</span>
                  <span className="text-muted-foreground">of {formatCurrency(b.goal)}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: meta.color,
                      boxShadow: `0 0 12px ${meta.color}`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Users className="size-3.5" /> {b.backers} backers
                  </span>
                  <span className="font-mono font-semibold text-foreground">{pct}%</span>
                </div>
              </div>

              <Button
                variant={funded ? 'secondary' : 'default'}
                className="w-full"
                disabled={funded}
                onClick={() => boost(b.id)}
              >
                {funded ? (
                  'Fully funded'
                ) : (
                  <>
                    <Plus data-icon="inline-start" />
                    Boost +$25
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
