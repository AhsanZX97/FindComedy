import type { NightType } from '../types/comedyNight'

// Map dot fills. Keep in step with the badge classes below.
export const TYPE_COLORS: Record<NightType, string> = {
  'open-mic': '#f59e0b',
  showcase: '#8b5cf6',
  pro: '#ec4899',
  mixed: '#71717a',
}

export const TYPE_BADGE_STYLES: Record<NightType, string> = {
  'open-mic': 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
  showcase: 'bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-950 dark:text-violet-300 dark:border-violet-800',
  pro: 'bg-pink-50 text-pink-700 border border-pink-200 dark:bg-pink-950 dark:text-pink-300 dark:border-pink-800',
  mixed: 'bg-gray-100 text-gray-600 border border-gray-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-600',
}

export const TYPE_LABELS: Record<NightType, string> = {
  'open-mic': 'Open Mic',
  showcase: 'Showcase',
  pro: 'Pro Night',
  mixed: 'Mixed Bill',
}
