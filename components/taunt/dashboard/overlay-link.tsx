'use client'

import { useState } from 'react'
import { Copy, Check, MonitorPlay, ExternalLink, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

function makeToken() {
  return Math.random().toString(36).slice(2, 10)
}

export function OverlayLink() {
  const [token, setToken] = useState('tnt_a1b2c3d4')
  const [copied, setCopied] = useState(false)
  const [alerts, setAlerts] = useState(true)
  const [progress, setProgress] = useState(true)

  const overlayUrl = `https://taunt.gg/overlay?key=${token}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(overlayUrl)
    } catch {
      // ignore clipboard failures in restricted contexts
    }
    setCopied(true)
    toast.success('Overlay URL copied', { description: 'Paste it into an OBS Browser Source.' })
    setTimeout(() => setCopied(false), 1800)
  }

  function regenerate() {
    setToken(`tnt_${makeToken()}`)
    toast('New overlay key generated', { description: 'Old links are now invalid.' })
  }

  return (
    <Card className="border-border bg-card/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MonitorPlay className="size-5 text-neon" />
          OBS Overlay Link
        </CardTitle>
        <CardDescription>Drop this URL into an OBS Browser Source (1920×1080, transparent).</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background/60 p-2">
          <code className="flex-1 truncate px-2 font-mono text-xs text-foreground">{overlayUrl}</code>
          <Button size="icon-sm" variant="secondary" onClick={copy} aria-label="Copy overlay URL">
            {copied ? <Check className="text-neon" /> : <Copy />}
          </Button>
        </div>

        <div className="flex flex-col gap-3 rounded-lg border border-border bg-background/40 p-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="alerts-toggle" className="text-sm">Action card alerts</Label>
            <Switch id="alerts-toggle" checked={alerts} onCheckedChange={setAlerts} />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="progress-toggle" className="text-sm">Bounty progress HUD</Label>
            <Switch id="progress-toggle" checked={progress} onCheckedChange={setProgress} />
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={regenerate}>
            <RefreshCw data-icon="inline-start" />
            Regenerate
          </Button>
          <Button variant="secondary" className="flex-1" nativeButton={false} render={<a href="/overlay" target="_blank" rel="noreferrer" />}>
            <ExternalLink data-icon="inline-start" />
            Preview
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
