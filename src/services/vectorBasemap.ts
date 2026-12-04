import type { Layer } from 'leaflet'
import type { StyleSpecification } from 'maplibre-gl'
import { recolourDarkStyle } from '../utils/recolourDarkStyle'

export type BasemapTheme = 'light' | 'dark'

const LIGHT_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron'
const DARK_STYLE_URL = 'https://tiles.openfreemap.org/styles/dark'

async function loadStyle(theme: BasemapTheme): Promise<string | StyleSpecification> {
  if (theme === 'light') return LIGHT_STYLE_URL
  const response = await fetch(DARK_STYLE_URL)
  if (!response.ok) throw new Error(`Map style request failed (${response.status})`)
  return recolourDarkStyle((await response.json()) as StyleSpecification)
}

const ATTRIBUTION =
  '<a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://openmaptiles.org">OpenMapTiles</a> ' +
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

// MapLibre is large, so it is only downloaded once a map is actually on screen.
// The worker is served as a same-origin file so the CSP never needs `blob:` workers.
export async function createVectorLayer(theme: BasemapTheme): Promise<Layer> {
  const [style, { default: maplibregl }, { default: workerUrl }, { maplibreGL }] = await Promise.all([
    loadStyle(theme),
    import('maplibre-gl'),
    import('maplibre-gl/dist/maplibre-gl-csp-worker.js?url'),
    import('@maplibre/maplibre-gl-leaflet'),
    import('maplibre-gl/dist/maplibre-gl.css'),
  ])
  maplibregl.setWorkerUrl(workerUrl)
  const options = { style, attributionControl: { customAttribution: ATTRIBUTION } }
  return maplibreGL(options)
}
