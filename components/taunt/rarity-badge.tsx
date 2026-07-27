import { RARITY_META, type Rarity } from '@/lib/taunt'
import { cn } from '@/lib/utils'

export function RarityBadge({ rarity, className }: { rarity: Rarity; className?: string }) {
  const meta = RARITY_META[rarity]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.65rem] font-bold tracking-widest uppercase ring-1',
        meta.text,
        meta.bg,
        meta.ring,
        className,
      )}
    >
      <span
        className="size-1.5 rounded-full"
        style={{ backgroundColor: meta.color, boxShadow: `0 0 6px ${meta.color}` }}
      />
      {meta.label}
    </span>
  )
}
