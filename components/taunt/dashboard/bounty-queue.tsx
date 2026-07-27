'use client'

import { useState } from 'react'
import { Check, X, Coins, Users, Inbox } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { RarityBadge } from '@/components/taunt/rarity-badge'
import { PENDING_BOUNTIES, formatCurrency, avatarUrl, type Bounty } from '@/lib/taunt'

export function BountyQueue() {
  const [queue, setQueue] = useState<Bounty[]>(PENDING_BOUNTIES)

  function resolve(bounty: Bounty, action: 'approve' | 'reject') {
    setQueue((prev) => prev.filter((b) => b.id !== bounty.id))
    if (action === 'approve') {
      toast.success('Bounty approved', {
        description: `${bounty.title} — ${formatCurrency(bounty.amount)} added to queue.`,
      })
    } else {
      toast.error('Bounty rejected', {
        description: `${bounty.title} — backers refunded.`,
      })
    }
  }

  return (
    <Card className="border-border bg-card/60">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col gap-1">
            <CardTitle className="flex items-center gap-2">
              Active Bounty Queue
              <Badge variant="secondary" className="font-mono">
                {queue.length}
              </Badge>
            </CardTitle>
            <CardDescription>Approve or reject incoming challenges in real time.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {queue.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border py-14 text-center">
            <Inbox className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Queue cleared. GG.</p>
            <Button variant="outline" size="sm" onClick={() => setQueue(PENDING_BOUNTIES)}>
              Reload demo queue
            </Button>
          </div>
        ) : (
          <ScrollArea className="h-[460px] pr-3">
            <div className="flex flex-col gap-3">
              {queue.map((bounty) => (
                <div
                  key={bounty.id}
                  className="group relative rounded-lg border border-border bg-background/50 p-4 transition-colors hover:border-primary/40"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={avatarUrl(bounty.avatarSeed) || '/placeholder.svg'}
                      alt={`${bounty.submittedBy} avatar`}
                      className="size-10 shrink-0 rounded-md ring-1 ring-border"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <RarityBadge rarity={bounty.rarity} />
                        <span className="font-mono text-xs text-muted-foreground">
                          @{bounty.submittedBy} · {bounty.submittedAt}
                        </span>
                      </div>
                      <p className="text-pretty text-sm font-semibold leading-snug text-foreground">
                        {bounty.title}
                      </p>
                      <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
                        {bounty.description}
                      </p>
                      <div className="flex items-center gap-4 pt-1 font-mono text-xs">
                        <span className="flex items-center gap-1 font-bold text-neon">
                          <Coins className="size-3.5" />
                          {formatCurrency(bounty.amount)}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Users className="size-3.5" />
                          {bounty.backers} backers
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 bg-neon text-neon-foreground hover:bg-neon/85"
                      onClick={() => resolve(bounty, 'approve')}
                    >
                      <Check data-icon="inline-start" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="flex-1"
                      onClick={() => resolve(bounty, 'reject')}
                    >
                      <X data-icon="inline-start" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
