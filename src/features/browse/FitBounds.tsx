import { useEffect, useRef } from 'react'
import { useMap } from 'react-leaflet'
import type { ComedyNight } from '../../types/comedyNight'

const CENTRAL_LONDON: [number, number] = [51.515, -0.11]

interface FitBoundsProps {
  nights: ComedyNight[]
  isFiltered: boolean
}

// Frames the map once per distinct set of nights: central London for the full list, so the
// busy part is readable, or around the results so that no filtered match is off screen.
export default function FitBounds({ nights, isFiltered }: FitBoundsProps) {
  const map = useMap()
  const fittedKey = useRef('')

  useEffect(() => {
    const key = nights.map((n) => n.id).sort().join(',')

    function fit() {
      const { x, y } = map.getSize()
      // On mobile the map starts hidden with no size; fitting then lands on the wrong spot.
      if (x === 0 || y === 0 || nights.length === 0 || fittedKey.current === key) return
      if (isFiltered) {
        const lats = nights.map((n) => n.venue.location.lat)
        const lngs = nights.map((n) => n.venue.location.lng)
        map.fitBounds(
          [[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]],
          { padding: [40, 40], maxZoom: 14 },
        )
      } else {
        map.setView(CENTRAL_LONDON, x < 500 ? 11 : 12, { animate: false })
      }
      fittedKey.current = key
    }

    fit()
    map.on('resize', fit)
    return () => { map.off('resize', fit) }
  }, [map, nights, isFiltered])

  return null
}
