'use client'

import {
  Vibrate,
  MousePointer2,
  Megaphone,
  Palette,
  Hourglass,
  Skull,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RarityBadge } from '@/components/taunt/rarity-badge'
import { ACTION_CARDS, RARITY_META, formatCurrency, type ActionCard } from '@/lib/taunt'
import { cn } from '@/lib/utils'

const ICONS: Record<string, LucideIcon> = {
  Vibrate,
  MousePointer2,
  Megaphone,
  Palette,
  Hourglass,
  Skull,
}

export function ActionStore() {
  function buy(card: ActionCard) {
    toast.success(`${card.name} deployed`, {
      description: `${formatCurrency(card.price)} charged. Firing on stream now.`,
    })
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {ACTION_CARDS.map((card) => {
        const Icon = ICONS[card.icon] ?? Zap
        const meta = RARITY_META[card.rarity]
        return (
          <Card
            key={card.id}
            className={cn(
              'group relative overflow-hidden border-border bg-card/60 transition-all hover:-translate-y-1',
              meta.glow,
            )}
          >
            {/* Rarity top strip */}
            <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: meta.color }} />

            <CardContent className="flex flex-col gap-4 pt-2">
              <div className="flex items-start justify-between">
                <span
                  className="flex size-12 items-center justify-center rounded-lg ring-1 transition-transform group-hover:scale-110"
                  style={{
                    color: meta.color,
                    backgroundColor: 'color-mix(in oklch, ' + 'transparent 88%, ' + meta.color + ')',
                    boxShadow: `inset 0 0 0 1px ${meta.color}55`,
                  }}
                >
                  <Icon className="size-6" />
                </span>
                <RarityBadge rarity={card.rarity} />
              </div>

              <div className="flex flex-col gap-1.5">
                <h3 className="text-base font-bold">{card.name}</h3>
                <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
                  {card.description}
                </p>
              </div>

              <div className="flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                <span className="rounded bg-muted px-1.5 py-0.5">{card.effect}</span>
                <span>
                  {card.stock === 'unlimited' ? '∞ stock' : `${card.stock} left`}
                </span>
              </div>
            </CardContent>

            <CardFooter className="mt-2 gap-2">
              <span className="font-mono text-lg font-bold text-neon">{formatCurrency(card.price)}</span>
              <Button size="sm" className="ml-auto" onClick={() => buy(card)}>
                <Zap data-icon="inline-start" />
                Deploy
              </Button>
            </CardFooter>
          </Card>
        )
      })}
    </div>
  )
}
