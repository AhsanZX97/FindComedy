import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, useMap, useMapEvents } from 'react-leaflet'
import type { ComedyNight, NightType } from '../../types/comedyNight'
import { formatSchedule } from '../../utils/formatSchedule'
import { nightSlug } from '../../utils/slug'
import { useTheme } from '../../context/ThemeContext'
import CalendarIcon from '../../components/CalendarIcon'
import BaseMap from '../../components/BaseMap'
import NightMarkers from './NightMarkers'
import MapLegend from './MapLegend'
import { TYPE_BADGE_STYLES, TYPE_LABELS } from '../../utils/nightTypes'

function isLondonCoord(lat: number, lng: number): boolean {
  return lat > 51.28 && lat < 51.7 && lng > -0.51 && lng < 0.33
}

function InvalidateSize({ trigger }: { trigger: unknown }) {
  const map = useMap()
  useEffect(() => { map.invalidateSize() }, [map, trigger])
  return null
}

function FitBounds({ nights }: { nights: ComedyNight[] }) {
  const map = useMap()
  const key = useMemo(() => nights.map((n) => n.id).sort().join(','), [nights])
  useEffect(() => {
    if (nights.length === 0) return
    const lats = nights.map((n) => n.venue.location.lat)
    const lngs = nights.map((n) => n.venue.location.lng)
    map.fitBounds(
      [[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]],
      { padding: [40, 40], maxZoom: 14 },
    )
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}

function PanToSelected({ night }: { night: ComedyNight | null }) {
  const map = useMap()
  useEffect(() => {
    if (!night) return
    map.panTo([night.venue.location.lat, night.venue.location.lng])
  }, [map, night])
  return null
}

interface PopupTrackerProps {
  night: ComedyNight | null
  onPositionChange: (pos: { x: number; y: number } | null) => void
  onMapClick: () => void
}

function PopupTracker({ night, onPositionChange, onMapClick }: PopupTrackerProps) {
  const map = useMapEvents({
    move: () => update(),
    zoom: () => update(),
    click: (e) => {
      // Marker clicks bubble to the map — ignore them here so selection isn't
      // immediately cleared by the map-level handler firing on the same click.
      const target = e.originalEvent.target as Element
      if (target.classList.contains('leaflet-interactive')) return
      onMapClick()
    },
  })

  function update() {
    if (!night) { onPositionChange(null); return }
    const pt = map.latLngToContainerPoint([night.venue.location.lat, night.venue.location.lng])
    onPositionChange({ x: pt.x, y: pt.y })
  }

  useEffect(() => { update() }, [night]) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}

interface MarkerPopupProps {
  night: ComedyNight
  pos: { x: number; y: number }
  onClose: () => void
  isDark: boolean
}

function MarkerPopup({ night, pos, onClose, isDark }: MarkerPopupProps) {
  const schedule = formatSchedule(night)

  const arrowBorderColor = isDark ? '#3f3f46' : '#e5e7eb'
  const arrowFillColor = isDark ? '#18181b' : 'white'

  return (
    <div
      className="absolute z-[1002] pointer-events-auto"
      style={{
        left: pos.x,
        top: pos.y,
        transform: 'translate(-50%, calc(-100% - 14px))',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Card */}
      <div className="w-56 bg-white dark:bg-zinc-900 ring-1 ring-gray-200 dark:ring-zinc-700 rounded-xl shadow-lg flex flex-col gap-2 p-3">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${TYPE_BADGE_STYLES[night.type]}`}>
            {TYPE_LABELS[night.type]}
          </span>
          <button
            onClick={onClose}
            aria-label="Close popup"
            className="text-gray-500 dark:text-zinc-400 hover:text-gray-700 dark:hover:text-zinc-200 text-lg leading-none shrink-0 -mt-0.5 transition-colors"
          >
            ×
          </button>
        </div>

        {/* Name — readable ink, matching the listing cards */}
        <p className="text-sm font-display font-bold text-gray-900 dark:text-zinc-50 leading-tight">{night.name}</p>

        {/* Schedule — the scarce amber "when", matching the listing cards */}
        {schedule && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <CalendarIcon className="h-3 w-3 shrink-0" />
            <span>{schedule}</span>
          </p>
        )}

        {/* Venue */}
        <p className="text-xs text-gray-500 dark:text-zinc-400 leading-snug">{night.venue.name} · {night.venue.area}</p>

        {/* CTA */}
        <Link
          to={`/night/${nightSlug(night)}`}
          className="mt-0.5 block text-center text-xs font-semibold py-1.5 rounded-lg bg-amber-500 text-zinc-950 hover:bg-amber-400 transition-colors"
        >
          View full night →
        </Link>
      </div>

      {/* Downward arrow — border layer */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-0 translate-y-full"
        style={{
          width: 0,
          height: 0,
          borderLeft: '8px solid transparent',
          borderRight: '8px solid transparent',
          borderTop: `9px solid ${arrowBorderColor}`,
        }}
      />
      {/* Downward arrow — fill layer */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-0"
        style={{
          width: 0,
          height: 0,
          transform: 'translateX(-50%) translateY(calc(100% - 1px))',
          borderLeft: '7px solid transparent',
          borderRight: '7px solid transparent',
          borderTop: `8px solid ${arrowFillColor}`,
        }}
      />
    </div>
  )
}

interface NightsMapProps {
  nights: ComedyNight[]
  selectedId: string | null
  onSelect: (id: string) => void
  onDeselect: () => void
  invalidateTrigger?: unknown
  hoveredId: string | null
  legendTypes: NightType[]
  activeType: NightType | null
  onToggleType: (type: NightType) => void
}

export default function NightsMap({
  nights,
  selectedId,
  onSelect,
  onDeselect,
  invalidateTrigger,
  hoveredId,
  legendTypes,
  activeType,
  onToggleType,
}: NightsMapProps) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [popupPos, setPopupPos] = useState<{ x: number; y: number } | null>(null)

  const validNights = nights.filter((n) =>
    isLondonCoord(n.venue.location.lat, n.venue.location.lng),
  )

  const selectedNight = validNights.find((n) => n.id === selectedId) ?? null

  useEffect(() => {
    if (!selectedNight) setPopupPos(null)
  }, [selectedNight])

  return (
    <div className="isolate h-full w-full relative">
      <MapContainer
        center={[51.505, -0.09]}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
      >
        <BaseMap />

        <NightMarkers nights={validNights} selectedId={selectedId} hoveredId={hoveredId} onSelect={onSelect} />

        <PopupTracker
          night={selectedNight}
          onPositionChange={setPopupPos}
          onMapClick={onDeselect}
        />
        <PanToSelected night={selectedNight} />
        <InvalidateSize trigger={invalidateTrigger} />
        <FitBounds nights={validNights} />
      </MapContainer>

      <MapLegend types={legendTypes} activeType={activeType} onToggle={onToggleType} />

      {/* Map popup */}
      {selectedNight && popupPos && (
        <MarkerPopup
          night={selectedNight}
          pos={popupPos}
          onClose={onDeselect}
          isDark={isDark}
        />
      )}
    </div>
  )
}
