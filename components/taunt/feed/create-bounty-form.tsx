'use client'

import { useState } from 'react'
import { CreditCard, Wallet, Bitcoin, Sparkles, ShieldCheck, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldLabel, FieldGroup } from '@/components/ui/field'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { RarityBadge } from '@/components/taunt/rarity-badge'
import { formatCurrency, type Rarity } from '@/lib/taunt'
import { cn } from '@/lib/utils'

const METHODS = [
  { id: 'card', label: 'Card', sub: 'Visa · Mastercard · Mada', icon: CreditCard },
  { id: 'paypal', label: 'PayPal', sub: 'Balance or linked bank', icon: Wallet },
  { id: 'crypto', label: 'Crypto', sub: 'USDC · ETH · SOL', icon: Bitcoin },
]

function rarityForAmount(amount: number): Rarity {
  if (amount >= 500) return 'legendary'
  if (amount >= 200) return 'epic'
  if (amount >= 75) return 'rare'
  return 'common'
}

export function CreateBountyForm() {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('100')
  const [method, setMethod] = useState('card')

  const amountNum = Number(amount) || 0
  const rarity = rarityForAmount(amountNum)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      toast.error('Give your bounty a title')
      return
    }
    if (amountNum <= 0) {
      toast.error('Enter a pledge amount')
      return
    }
    toast.success('Bounty funded', {
      description: `${formatCurrency(amountNum)} pledged via ${method}. It\u2019s live in the feed.`,
    })
    setTitle('')
    setAmount('100')
  }

  return (
    <Card className="border-primary/30 bg-card/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="size-5 text-primary" />
          Create a Bounty
        </CardTitle>
        <CardDescription>Crowdfund a challenge and dare your streamer to complete it.</CardDescription>
      </CardHeader>

      <form onSubmit={submit}>
        <CardContent className="flex flex-col gap-6">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="bounty-title">Challenge</FieldLabel>
              <Input
                id="bounty-title"
                placeholder="e.g. Win a round using only a knife"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="bounty-desc">Rules (optional)</FieldLabel>
              <Textarea
                id="bounty-desc"
                rows={2}
                placeholder="Define what counts as a win…"
              />
            </Field>
          </FieldGroup>

          {/* Pledge amount */}
          <Field>
            <FieldLabel htmlFor="bounty-amount">Pledge amount</FieldLabel>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-muted-foreground">
                  $
                </span>
                <Input
                  id="bounty-amount"
                  inputMode="numeric"
                  className="pl-7 font-mono text-lg"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
                />
              </div>
              <div className="flex items-center gap-2 rounded-md border border-border bg-background/50 px-3 py-2">
                <span className="text-xs text-muted-foreground">Unlocks</span>
                <RarityBadge rarity={rarity} />
              </div>
            </div>
          </Field>

          {/* Payment method */}
          <div className="flex flex-col gap-3">
            <span className="text-sm font-medium">Payment method</span>
            <ToggleGroup
              value={[method]}
              onValueChange={(vals: string[]) => {
                if (vals.length > 0) setMethod(vals[vals.length - 1])
              }}
              variant="outline"
              className="grid w-full grid-cols-3 gap-2"
            >
              {METHODS.map(({ id, label, sub, icon: Icon }) => (
                <ToggleGroupItem
                  key={id}
                  value={id}
                  aria-label={label}
                  className={cn(
                    'h-auto flex-col items-start gap-1 p-3 data-[pressed]:border-primary data-[pressed]:bg-primary/10 data-[pressed]:text-foreground',
                  )}
                >
                  <Icon className="size-4" />
                  <span className="text-sm font-semibold">{label}</span>
                  <span className="text-[0.65rem] leading-tight text-muted-foreground">{sub}</span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          {/* Card fields (mock) */}
          {method === 'card' && (
            <div className="flex flex-col gap-4 rounded-lg border border-border bg-background/40 p-4">
              <Field>
                <FieldLabel htmlFor="card-number">Card number</FieldLabel>
                <div className="relative">
                  <Input id="card-number" placeholder="4242 4242 4242 4242" className="pr-16 font-mono" />
                  <div className="absolute right-3 top-1/2 flex -translate-y-1/2 gap-1">
                    <span className="rounded bg-primary/20 px-1.5 py-0.5 font-mono text-[0.6rem] font-bold text-primary">VISA</span>
                    <span className="rounded bg-neon/20 px-1.5 py-0.5 font-mono text-[0.6rem] font-bold text-neon">mada</span>
                  </div>
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <FieldLabel htmlFor="card-exp">Expiry</FieldLabel>
                  <Input id="card-exp" placeholder="MM / YY" className="font-mono" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="card-cvc">CVC</FieldLabel>
                  <Input id="card-cvc" placeholder="•••" className="font-mono" />
                </Field>
              </div>
            </div>
          )}
          {method === 'paypal' && (
            <div className="flex items-center gap-3 rounded-lg border border-border bg-background/40 p-4 text-sm text-muted-foreground">
              <Wallet className="size-5 text-primary" />
              {`You'll be redirected to PayPal to authorize ${formatCurrency(amountNum)}.`}
            </div>
          )}
          {method === 'crypto' && (
            <div className="flex items-center gap-3 rounded-lg border border-border bg-background/40 p-4 text-sm text-muted-foreground">
              <Bitcoin className="size-5 text-neon" />
              Send {formatCurrency(amountNum)} in USDC to the generated wallet address.
            </div>
          )}
        </CardContent>

        <CardFooter className="mt-6 flex-col items-stretch gap-3">
          <Button type="submit" className="w-full">
            <Lock data-icon="inline-start" />
            Fund bounty · {formatCurrency(amountNum)}
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-neon" />
            Escrow-protected. Refunded if the bounty is rejected.
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
