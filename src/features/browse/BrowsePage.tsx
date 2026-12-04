import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useNights } from '../../hooks/useNights'
import { filterNights, sortByTime } from '../../utils/filterNights'
import NightCard from '../../components/NightCard'
import FilterBar from './FilterBar'
import HomeSeoContent from './HomeSeoContent'
import Header from '../../components/Header'
import NightsMap from './NightsMap'
import { TYPE_BADGE_STYLES, TYPE_LABELS } from '../../utils/nightTypes'
import type { ComedyNight, NightType, Weekday } from '../../types/comedyNight'
import { useBrowseFilters } from './useBrowseFilters'
import { nightSlug } from '../../utils/slug'
import { useSeo, SITE_URL } from '../../hooks/useSeo'
import { buildHomeJsonLd, HOME_TITLE, HOME_DESCRIPTION } from '../../utils/homeSeo'
import { normalizeToBorough } from '../../utils/londonBoroughs'

function todayWeekday(): Weekday {
  return new Date().getDay() as Weekday
}

const WEEKDAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function formatTodayDate(): string {
  return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
}

function CardSkeleton() {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-white dark:bg-zinc-900 p-4 ring-1 ring-gray-200 dark:ring-zinc-800 animate-pulse">
      <div className="flex gap-1.5">
        <div className="h-5 w-20 rounded-full bg-gray-200 dark:bg-zinc-800" />
        <div className="h-5 w-16 rounded-full bg-gray-200 dark:bg-zinc-800" />
      </div>
      <div className="h-6 w-3/4 rounded bg-gray-200 dark:bg-zinc-800" />
      <div className="flex flex-col gap-1">
        <div className="h-4 w-1/2 rounded bg-gray-200 dark:bg-zinc-800" />
        <div className="h-3 w-1/3 rounded bg-gray-100 dark:bg-zinc-700" />
      </div>
      <div className="h-4 w-2/5 rounded bg-gray-200 dark:bg-zinc-800" />
      <div className="flex justify-between">
        <div className="h-3 w-16 rounded bg-gray-100 dark:bg-zinc-700" />
        <div className="h-3 w-12 rounded bg-gray-100 dark:bg-zinc-700" />
      </div>
    </div>
  )
}

interface BottomCardProps {
  nightId: string | null
  nights: ComedyNight[]
  onClose: () => void
}

function BottomCard({ nightId, nights, onClose }: BottomCardProps) {
  const night = nights.find((n) => n.id === nightId)
  if (!night) return null
  return (
    <div className="fixed bottom-0 left-0 right-0 z-[1001] bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 rounded-t-2xl shadow-xl p-5 flex flex-col gap-3 animate-[slideUp_150ms_ease-out]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full w-fit ${TYPE_BADGE_STYLES[night.type]}`}>
            {TYPE_LABELS[night.type]}
          </span>
          <h2 className="text-lg font-display font-bold text-gray-900 dark:text-zinc-50 leading-tight">{night.name}</h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400">{night.venue.name} · {night.venue.area}</p>
        </div>
        <button onClick={onClose} aria-label="Close" className="text-gray-400 dark:text-zinc-500 hover:text-gray-700 dark:hover:text-zinc-200 text-xl shrink-0 leading-none mt-1">×</button>
      </div>
      <div className="flex items-center justify-end">
        <Link
          to={`/night/${nightSlug(night)}`}
          className="px-4 py-1.5 rounded-lg bg-amber-500 text-black text-sm font-semibold hover:bg-amber-400 transition-colors"
        >
          View night →
        </Link>
      </div>
    </div>
  )
}

export default function BrowsePage() {
  const [filters, setFilters] = useBrowseFilters()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list')

  const nightsState = useNights()
  const listRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const availableAreas = useMemo(() => {
    if (nightsState.status !== 'ready') return []
    const boroughs = new Set<string>()
    for (const night of nightsState.data) {
      if (night.status === 'active') {
        boroughs.add(normalizeToBorough(night.venue.area) ?? night.venue.area)
      }
    }
    return [...boroughs].sort()
  }, [nightsState])

  const legendTypes = useMemo(() => {
    if (nightsState.status !== 'ready') return []
    const present = new Set(nightsState.data.filter((n) => n.status === 'active').map((n) => n.type))
    return (Object.keys(TYPE_LABELS) as NightType[]).filter((type) => present.has(type))
  }, [nightsState])

  const filtered = useMemo(() => {
    if (nightsState.status !== 'ready') return []
    const results = filterNights(nightsState.data, filters)
    return filters.weekdays.length > 0 ? sortByTime(results) : results
  }, [nightsState, filters])

  const isFiltered =
    nightsState.status === 'ready' &&
    filtered.length < nightsState.data.filter((n) => n.status === 'active').length

  const selectedNight = filtered.find((n) => n.id === selectedId) ?? null
  const effectiveSelectedId = selectedNight ? selectedId : null

  const isTonight =
    filters.weekdays.length === 1 && filters.weekdays[0] === todayWeekday()

  useSeo({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: '/',
    jsonLd: buildHomeJsonLd(SITE_URL),
  })

  function handleMarkerSelect(id: string) {
    setSelectedId(id)
    const el = cardRefs.current[id]
    if (el) {
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }

  function pageTitle(): string {
    const days = filters.weekdays
    if (days.length === 0) return 'Open mic & live comedy nights in London'
    if (days.length === 1) {
      return isTonight ? "What's on tonight" : `${WEEKDAY_LONG[days[0]]} nights`
    }
    return days.map((d) => WEEKDAY_LONG[d]).join(' & ') + ' nights'
  }

  const countLine = nightsState.status === 'ready'
    ? `${filtered.length} ${filtered.length === 1 ? 'night' : 'nights'}${isTonight ? ` · ${formatTodayDate()}` : ''}`
    : null

  return (
    <div className="h-dvh flex flex-col bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-white overflow-hidden">
      <Header />

      {/* Split view — desktop: map left (3fr) + list right (2fr); mobile: single panel */}
      <div className="flex-1 min-h-0 md:grid md:grid-cols-[3fr_2fr]">

        {/* MAP PANEL */}
        <div className={`relative h-full ${mobileView === 'map' ? 'block' : 'hidden md:block'}`}>
          {nightsState.status === 'loading' && (
            <div className="h-full bg-gray-200 dark:bg-zinc-900 animate-pulse" />
          )}
          {nightsState.status === 'ready' && (
            <NightsMap
              nights={filtered}
              isFiltered={isFiltered}
              selectedId={effectiveSelectedId}
              onSelect={handleMarkerSelect}
              onDeselect={() => setSelectedId(null)}
              invalidateTrigger={mobileView}
              hoveredId={hoveredId}
              legendTypes={legendTypes}
              activeType={filters.type}
              onToggleType={(type) => {
                setFilters({ ...filters, type: filters.type === type ? null : type })
                setSelectedId(null)
              }}
            />
          )}

          {/* Mobile: back to list button */}
          <div className="absolute top-3 right-3 z-[1000] flex gap-2 md:hidden">
            <button
              onClick={() => setMobileView('list')}
              className="px-3 py-1.5 rounded-full bg-white/95 dark:bg-zinc-900/95 text-sm font-medium text-gray-700 dark:text-zinc-300 ring-1 ring-gray-300 dark:ring-zinc-700 shadow"
            >
              ← List
            </button>
          </div>

          {/* Mobile bottom card on map */}
          <div className="md:hidden">
            <BottomCard
              nightId={effectiveSelectedId}
              nights={filtered}
              onClose={() => setSelectedId(null)}
            />
          </div>
        </div>

        {/* LIST PANEL */}
        <div
          ref={listRef}
          className={`flex flex-col h-full overflow-y-auto bg-white dark:bg-zinc-950 border-l border-gray-200 dark:border-zinc-800 ${mobileView === 'list' ? 'block' : 'hidden md:flex'}`}
        >
          {/* Filters + title */}
          <div className="sticky top-0 z-20 bg-white/95 dark:bg-zinc-950/95 backdrop-blur border-b border-gray-200 dark:border-zinc-800 px-4 pt-4 pb-3 flex flex-col gap-3">
            <div>
              <h1 className="text-lg font-display font-bold leading-tight text-gray-900 dark:text-white">{pageTitle()}</h1>
              {countLine && <p className="text-xs text-gray-500 dark:text-zinc-400 mt-0.5">{countLine}</p>}
            </div>
            <FilterBar filters={filters} onChange={(f) => { setFilters(f); setSelectedId(null) }} availableAreas={availableAreas} />
          </div>

          {/* Cards */}
          <div className="flex-1 px-4 py-4">
            {nightsState.status === 'loading' && (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}
              </div>
            )}

            {nightsState.status === 'error' && (
              <div className="rounded-2xl bg-white dark:bg-zinc-900 p-8 text-center ring-1 ring-gray-200 dark:ring-zinc-800">
                <p className="text-gray-500 dark:text-zinc-400">{nightsState.message}</p>
              </div>
            )}

            {nightsState.status === 'ready' && filtered.length === 0 && (
              <div className="rounded-2xl bg-white dark:bg-zinc-900 p-10 text-center ring-1 ring-gray-200 dark:ring-zinc-800 flex flex-col gap-2">
                <p className="text-gray-700 dark:text-zinc-300 font-medium">No nights match your filters.</p>
                <p className="text-gray-400 dark:text-zinc-500 text-sm">Try adjusting or clearing the filters above.</p>
              </div>
            )}

            {nightsState.status === 'ready' && filtered.length > 0 && (
              <div className="flex flex-col gap-2">
                {filtered.map((night) => (
                  <div
                    key={night.id}
                    ref={(el) => { cardRefs.current[night.id] = el }}
                    onMouseEnter={() => setHoveredId(night.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(night.id)}
                    onBlur={() => setHoveredId(null)}
                    className={`rounded-2xl transition-all ${
                      effectiveSelectedId === night.id
                        ? 'ring-2 ring-amber-400'
                        : 'ring-0'
                    }`}
                  >
                    <NightCard
                      night={night}
                      onCardClick={() => handleMarkerSelect(night.id)}
                      footerAction={
                        <Link
                          to={`/night/${nightSlug(night)}`}
                          className="text-xs font-medium text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 hover:underline transition-colors"
                        >
                          View full night →
                        </Link>
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {nightsState.status === 'ready' && <HomeSeoContent />}
          </div>
        </div>
      </div>

      {/* Mobile: floating Map toggle pill */}
      {mobileView === 'list' && (
        <button
          onClick={() => setMobileView('map')}
          className="md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-[1000] px-5 py-2.5 rounded-full bg-gray-900 dark:bg-zinc-200 text-sm font-semibold text-white dark:text-zinc-900 shadow-lg"
        >
          Map
        </button>
      )}
    </div>
  )
}
