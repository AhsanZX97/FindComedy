import { useEffect, useRef } from 'react'
import { useMap } from 'react-leaflet'
import type { ComedyNight } from '../../types/comedyNight'

interface FitBoundsProps {
  nights: ComedyNight[]
}

// Frames the map around the nights, once per distinct set of them.
export default function FitBounds({ nights }: FitBoundsProps) {
  const map = useMap()
  const fittedKey = useRef('')

  useEffect(() => {
    const key = nights.map((n) => n.id).sort().join(',')

    function fit() {
      const { x, y } = map.getSize()
      // On mobile the map starts hidden with no size; fitting then lands on the wrong spot.
      if (x === 0 || y === 0 || nights.length === 0 || fittedKey.current === key) return
      const lats = nights.map((n) => n.venue.location.lat)
      const lngs = nights.map((n) => n.venue.location.lng)
      map.fitBounds(
        [[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]],
        { padding: [40, 40], maxZoom: 14 },
      )
      fittedKey.current = key
    }

    fit()
    map.on('resize', fit)
    return () => { map.off('resize', fit) }
  }, [map, nights])

  return null
}
