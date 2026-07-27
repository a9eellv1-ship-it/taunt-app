export type Rarity = 'common' | 'rare' | 'epic' | 'legendary'
export type BountyStatus = 'pending' | 'live' | 'funding' | 'completed'

export type Bounty = {
  id: string
  title: string
  description: string
  amount: number
  funded: number
  goal: number
  backers: number
  rarity: Rarity
  status: BountyStatus
  submittedBy: string
  submittedAt: string
  avatarSeed: string
}

export type ActionCard = {
  id: string
  name: string
  description: string
  price: number
  rarity: Rarity
  icon: string
  stock: number | 'unlimited'
  effect: string
}

export type Earning = {
  day: string
  amount: number
}

export const RARITY_META: Record<
  Rarity,
  { label: string; color: string; text: string; ring: string; glow: string; bg: string }
> = {
  common: {
    label: 'Common',
    color: 'var(--rarity-common)',
    text: 'text-rarity-common',
    ring: 'ring-rarity-common/40',
    glow: '',
    bg: 'bg-rarity-common/10',
  },
  rare: {
    label: 'Rare',
    color: 'var(--rarity-rare)',
    text: 'text-rarity-rare',
    ring: 'ring-rarity-rare/50',
    glow: 'shadow-[0_0_24px_-4px_var(--rarity-rare)]',
    bg: 'bg-rarity-rare/10',
  },
  epic: {
    label: 'Epic',
    color: 'var(--rarity-epic)',
    text: 'text-rarity-epic',
    ring: 'ring-rarity-epic/60',
    glow: 'shadow-[0_0_28px_-4px_var(--rarity-epic)]',
    bg: 'bg-rarity-epic/10',
  },
  legendary: {
    label: 'Legendary',
    color: 'var(--rarity-legendary)',
    text: 'text-rarity-legendary',
    ring: 'ring-rarity-legendary/70',
    glow: 'shadow-[0_0_34px_-2px_var(--rarity-legendary)]',
    bg: 'bg-rarity-legendary/10',
  },
}

export const PENDING_BOUNTIES: Bounty[] = [
  {
    id: 'bnt-8842',
    title: 'Win a ranked match using only a pistol',
    description: 'No rifles, no snipers. Pistol only for the entire round. GG or refund.',
    amount: 250,
    funded: 250,
    goal: 250,
    backers: 14,
    rarity: 'epic',
    status: 'pending',
    submittedBy: 'v0id_runner',
    submittedAt: '12s ago',
    avatarSeed: 'voidrunner',
  },
  {
    id: 'bnt-8843',
    title: 'Speak in a robot voice for 10 minutes',
    description: 'Full text-to-speech energy. No breaking character or the bounty is void.',
    amount: 45,
    funded: 45,
    goal: 45,
    backers: 6,
    rarity: 'common',
    status: 'pending',
    submittedBy: 'kirogamer',
    submittedAt: '34s ago',
    avatarSeed: 'kiro',
  },
  {
    id: 'bnt-8844',
    title: 'Clutch a 1v4 and shout the sponsor name',
    description: 'Pull off a 1v4 this session and yell the sponsor tagline on the win.',
    amount: 500,
    funded: 500,
    goal: 500,
    backers: 41,
    rarity: 'legendary',
    status: 'pending',
    submittedBy: 'neon_wolf',
    submittedAt: '1m ago',
    avatarSeed: 'neonwolf',
  },
  {
    id: 'bnt-8845',
    title: 'Play the next map blindfolded (audio only)',
    description: 'Screen covered, headphones on. Survive one full round by sound alone.',
    amount: 180,
    funded: 180,
    goal: 180,
    backers: 22,
    rarity: 'rare',
    status: 'pending',
    submittedBy: 'aria_lux',
    submittedAt: '2m ago',
    avatarSeed: 'arialux',
  },
  {
    id: 'bnt-8846',
    title: 'Do 20 pushups after every death',
    description: 'Camera on. Every death = 20 pushups before you respawn. No skips.',
    amount: 90,
    funded: 90,
    goal: 90,
    backers: 11,
    rarity: 'common',
    status: 'pending',
    submittedBy: 'byte_bandit',
    submittedAt: '3m ago',
    avatarSeed: 'bytebandit',
  },
]

export const FUNDING_BOUNTIES: Bounty[] = [
  {
    id: 'bnt-9001',
    title: 'Beat the final boss with a dance pad controller',
    description: 'Community goal: fund it and watch the chaos unfold on stream tonight.',
    amount: 1200,
    funded: 840,
    goal: 1200,
    backers: 96,
    rarity: 'legendary',
    status: 'funding',
    submittedBy: 'chat_collective',
    submittedAt: '4h left',
    avatarSeed: 'collective',
  },
  {
    id: 'bnt-9002',
    title: 'Full playthrough in reverse controls',
    description: 'Left is right, up is down. One hour of pure disorientation.',
    amount: 600,
    funded: 315,
    goal: 600,
    backers: 52,
    rarity: 'epic',
    status: 'funding',
    submittedBy: 'glitch_queen',
    submittedAt: '9h left',
    avatarSeed: 'glitchqueen',
  },
  {
    id: 'bnt-9003',
    title: 'Speedrun the tutorial while singing',
    description: 'Every menu narrated in song. Fund the meme into reality.',
    amount: 300,
    funded: 210,
    goal: 300,
    backers: 38,
    rarity: 'rare',
    status: 'funding',
    submittedBy: 'lo_fi_liam',
    submittedAt: '1d left',
    avatarSeed: 'lofiliam',
  },
  {
    id: 'bnt-9004',
    title: 'Only communicate through the emote wheel',
    description: 'No voice, no text. Emotes only for an entire competitive match.',
    amount: 420,
    funded: 96,
    goal: 420,
    backers: 19,
    rarity: 'epic',
    status: 'funding',
    submittedBy: 'mute_mode',
    submittedAt: '2d left',
    avatarSeed: 'mutemode',
  },
]

export const ACTION_CARDS: ActionCard[] = [
  {
    id: 'card-01',
    name: 'Screen Shake',
    description: 'Rattle the streamer\u2019s screen for 15 seconds of pure disorientation.',
    price: 5,
    rarity: 'common',
    icon: 'Vibrate',
    stock: 'unlimited',
    effect: 'overlay',
  },
  {
    id: 'card-02',
    name: 'Invert Mouse',
    description: 'Flip vertical aim for one full round. Watch the misery.',
    price: 12,
    rarity: 'rare',
    icon: 'MousePointer2',
    stock: 'unlimited',
    effect: 'gameplay',
  },
  {
    id: 'card-03',
    name: 'Air Horn Blast',
    description: 'Trigger a deafening air horn at the worst possible moment.',
    price: 8,
    rarity: 'common',
    icon: 'Megaphone',
    stock: 42,
    effect: 'audio',
  },
  {
    id: 'card-04',
    name: 'Rainbow Vision',
    description: 'Drench the entire stream in a psychedelic color filter for 30s.',
    price: 20,
    rarity: 'epic',
    icon: 'Palette',
    stock: 18,
    effect: 'overlay',
  },
  {
    id: 'card-05',
    name: 'Slow Motion',
    description: 'Force cinematic 0.5x game speed. Every second counts.',
    price: 35,
    rarity: 'epic',
    icon: 'Hourglass',
    stock: 9,
    effect: 'gameplay',
  },
  {
    id: 'card-06',
    name: 'Boss Rush',
    description: 'Summon a surprise boss wave. The ultimate curveball.',
    price: 75,
    rarity: 'legendary',
    icon: 'Skull',
    stock: 3,
    effect: 'gameplay',
  },
]

export const EARNINGS: Earning[] = [
  { day: 'Mon', amount: 320 },
  { day: 'Tue', amount: 510 },
  { day: 'Wed', amount: 440 },
  { day: 'Thu', amount: 690 },
  { day: 'Fri', amount: 1180 },
  { day: 'Sat', amount: 1620 },
  { day: 'Sun', amount: 1340 },
]

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

export function avatarUrl(seed: string): string {
  return `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${seed}&backgroundColor=1a1625`
}
