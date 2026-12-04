import { useEffect, useState } from 'react'
import { TileLayer, useMap } from 'react-leaflet'
import type { Layer } from 'leaflet'
import { useTheme } from '../context/ThemeContext'
import { createVectorLayer } from '../services/vectorBasemap'

export default function BaseMap() {
  const map = useMap()
  const { theme } = useTheme()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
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
  }, [map, theme])

  if (!failed) return null

  return (
    <TileLayer
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    />
  )
}
