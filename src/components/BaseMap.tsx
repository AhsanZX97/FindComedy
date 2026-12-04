import { useEffect, useState } from 'react'
import { TileLayer, useMap } from 'react-leaflet'
import type { Layer, Map as LeafletMap } from 'leaflet'
import { useTheme } from '../context/ThemeContext'
import { createVectorLayer } from '../services/vectorBasemap'

// MapLibre sticks at a default 400x300 canvas if it starts inside a hidden element, as the
// mobile map does, so nothing is loaded until the map has a real size.
function useHasSize(map: LeafletMap): boolean {
  const [hasSize, setHasSize] = useState(false)

  useEffect(() => {
    function check() {
      const { x, y } = map.getSize()
      if (x > 0 && y > 0) setHasSize(true)
    }
    check()
    map.on('resize', check)
    return () => { map.off('resize', check) }
  }, [map])

  return hasSize
}

export default function BaseMap() {
  const map = useMap()
  const hasSize = useHasSize(map)
  const { theme } = useTheme()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!hasSize) return
    let cancelled = false
    let layer: Layer | null = null

    createVectorLayer(theme)
      .then((created) => {
        if (cancelled) return
        created.addTo(map)
        layer = created
      })
      .catch((error: unknown) => {
        if (cancelled) return
        console.error('Vector basemap unavailable, using OpenStreetMap tiles', error)
        setFailed(true)
      })

    return () => {
      cancelled = true
      layer?.remove()
    }
  }, [map, theme, hasSize])

  if (!failed) return null

  return (
    <TileLayer
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    />
  )
}
