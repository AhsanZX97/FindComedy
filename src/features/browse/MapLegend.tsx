import type { NightType } from '../../types/comedyNight'
import { TYPE_LABELS } from '../../utils/nightTypes'

// Static class names so Tailwind can see them; mirrors TYPE_COLORS in utils/nightTypes.
const DOT_CLASSES: Record<NightType, string> = {
  'open-mic': 'bg-amber-500',
  showcase: 'bg-violet-500',
  pro: 'bg-pink-500',
  mixed: 'bg-zinc-500',
}

interface MapLegendProps {
  types: NightType[]
  activeType: NightType | null
  onToggle: (type: NightType) => void
}

export default function MapLegend({ types, activeType, onToggle }: MapLegendProps) {
  if (types.length === 0) return null

  return (
    <div className="absolute bottom-6 left-3 z-[999] flex max-w-[calc(100%-1.5rem)] flex-wrap gap-0.5 rounded-2xl bg-white/95 p-1 shadow-sm ring-1 ring-gray-200 backdrop-blur dark:bg-zinc-900/95 dark:ring-zinc-800">
      {types.map((type) => (
        <button
          key={type}
          type="button"
          onClick={() => onToggle(type)}
          aria-pressed={activeType === type}
          aria-label={`Show ${TYPE_LABELS[type]} on map`}
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
            activeType === type
              ? 'bg-gray-200 text-gray-900 dark:bg-zinc-700 dark:text-white'
              : 'text-gray-600 hover:bg-gray-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
          }`}
        >
          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT_CLASSES[type]}`} />
          {TYPE_LABELS[type]}
        </button>
      ))}
    </div>
  )
}
