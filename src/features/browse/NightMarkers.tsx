import { useState } from 'react'
import { CircleMarker, Marker, useMap, useMapEvents } from 'react-leaflet'
import { divIcon, latLngBounds, type DivIcon } from 'leaflet'
import type { ComedyNight } from '../../types/comedyNight'
import { clusterPoints } from '../../utils/clusterPoints'
import { TYPE_COLORS } from '../../utils/nightTypes'

const CLUSTER_RADIUS_PX = 34
// From this zoom every venue gets its own dot, so no night stays hidden in a cluster.
const UNCLUSTERED_ZOOM = 15
// Marks the selected or hovered night. Distinct from every type colour.
const HIGHLIGHT = '#38bdf8'

const iconCache = new Map<string, DivIcon>()

// Icons are reused so that hovering a card only rebuilds the marker that changes.
function clusterIcon(count: number, highlighted: boolean) {
  const key = `${count}-${highlighted}`
  const cached = iconCache.get(key)
  if (cached) return cached

  const ring = highlighted ? 'scale-125 ring-sky-400' : 'ring-amber-500/30'
  const icon = divIcon({
    className: '',
    iconSize: [32, 32],
    html: `<div class="grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-amber-500 text-xs font-bold text-zinc-950 ring-4 ${ring}">${count}</div>`,
  })
  iconCache.set(key, icon)
  return icon
}

interface NightMarkersProps {
  nights: ComedyNight[]
  selectedId: string | null
  hoveredId: string | null
  onSelect: (id: string) => void
}

export default function NightMarkers({ nights, selectedId, hoveredId, onSelect }: NightMarkersProps) {
  const map = useMap()
  const [zoom, setZoom] = useState(() => map.getZoom())
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) })

  const clusters = clusterPoints(
    nights,
    (n) => map.project([n.venue.location.lat, n.venue.location.lng], zoom),
    zoom < UNCLUSTERED_ZOOM ? CLUSTER_RADIUS_PX : 0,
    (n) => n.id === selectedId,
  )

  return clusters.map((cluster) => {
    const [night] = cluster

    if (cluster.length > 1) {
      const bounds = latLngBounds(cluster.map((n) => [n.venue.location.lat, n.venue.location.lng]))
      const label = `${cluster.length} nights, zoom in`
      return (
        <Marker
          key={`cluster-${night.id}-${cluster.length}`}
          position={bounds.getCenter()}
          icon={clusterIcon(cluster.length, cluster.some((n) => n.id === hoveredId))}
          title={label}
          eventHandlers={{
            click: () => map.fitBounds(bounds, { padding: [60, 60], maxZoom: UNCLUSTERED_ZOOM }),
          }}
        />
      )
    }

    const isActive = night.id === selectedId || night.id === hoveredId
    return (
      <CircleMarker
        key={night.id}
        center={[night.venue.location.lat, night.venue.location.lng]}
        radius={isActive ? 12 : 8}
        pathOptions={{
          className: 'night-map-marker',
          fillColor: TYPE_COLORS[night.type],
          fillOpacity: 1,
          color: isActive ? HIGHLIGHT : '#ffffff',
          weight: isActive ? 4 : 2.5,
        }}
        eventHandlers={{ click: () => onSelect(night.id) }}
      />
    )
  })
}
