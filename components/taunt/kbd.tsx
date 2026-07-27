import { cn } from '@/lib/utils'

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        'inline-flex min-w-6 items-center justify-center rounded border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[0.65rem] font-semibold text-muted-foreground',
        className,
      )}
    >
      {children}
    </kbd>
  )
}
