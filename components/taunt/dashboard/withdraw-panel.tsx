'use client'

import { useState } from 'react'
import { Wallet, ArrowDownToLine, Landmark } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldLabel } from '@/components/ui/field'
import { formatCurrency } from '@/lib/taunt'

const AVAILABLE = 8420
const PRESETS = [100, 500, 1000]

export function WithdrawPanel() {
  const [amount, setAmount] = useState('500')

  function withdraw() {
    const value = Number(amount)
    if (!value || value <= 0) {
      toast.error('Enter a valid amount')
      return
    }
    if (value > AVAILABLE) {
      toast.error('Amount exceeds available balance')
      return
    }
    toast.success('Withdrawal initiated', {
      description: `${formatCurrency(value)} on its way to your linked bank.`,
    })
  }

  return (
    <Card className="relative overflow-hidden border-primary/30 bg-card/60 glow-primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="size-5 text-primary" />
          Withdraw
        </CardTitle>
        <CardDescription>Cash out your verified bounty earnings.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="rounded-lg border border-border bg-background/50 p-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Available balance</p>
          <p className="font-mono text-3xl font-bold text-neon text-glow-neon">
            {formatCurrency(AVAILABLE)}
          </p>
        </div>

        <Field>
          <FieldLabel htmlFor="withdraw-amount">Amount</FieldLabel>
          <Input
            id="withdraw-amount"
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}
            className="font-mono"
          />
        </Field>

        <div className="flex gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p}
              variant="outline"
              size="sm"
              className="flex-1 font-mono"
              onClick={() => setAmount(String(p))}
            >
              {formatCurrency(p)}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-md border border-border bg-background/40 px-3 py-2 text-xs text-muted-foreground">
          <Landmark className="size-4 text-primary" />
          Linked: Chase •••• 4821
        </div>

        <Button className="w-full" onClick={withdraw}>
          <ArrowDownToLine data-icon="inline-start" />
          Withdraw {amount ? formatCurrency(Number(amount)) : ''}
        </Button>
      </CardContent>
    </Card>
  )
}
