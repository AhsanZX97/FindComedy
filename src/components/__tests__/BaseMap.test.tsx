import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import BaseMap from '../BaseMap'

const theme = vi.hoisted(() => ({ current: 'light' }))
const createVectorLayer = vi.hoisted(() => vi.fn())
const map = vi.hoisted(() => ({}))

vi.mock('../../context/ThemeContext', () => ({ useTheme: () => ({ theme: theme.current }) }))
// Boundaries: MapLibre needs WebGL and Leaflet needs a real layout, neither exists in jsdom.
vi.mock('../../services/vectorBasemap', () => ({ createVectorLayer }))
vi.mock('react-leaflet', () => ({
  useMap: () => map,
  TileLayer: ({ url }: { url: string }) => <div data-testid="raster">{url}</div>,
}))

const makeLayer = () => ({ addTo: vi.fn(), remove: vi.fn() })

describe('BaseMap', () => {
  beforeEach(() => {
    theme.current = 'light'
    createVectorLayer.mockReset()
  })

  it('adds the light basemap in light mode', async () => {
    const layer = makeLayer()
    createVectorLayer.mockResolvedValue(layer)
    render(<BaseMap />)
    await waitFor(() => expect(layer.addTo).toHaveBeenCalledWith(map))
    expect(createVectorLayer).toHaveBeenCalledWith('light')
  })

  it('swaps to the dark basemap and removes the old layer when the theme changes', async () => {
    const light = makeLayer()
    const dark = makeLayer()
    createVectorLayer.mockResolvedValueOnce(light).mockResolvedValueOnce(dark)
    const { rerender } = render(<BaseMap />)
    await waitFor(() => expect(light.addTo).toHaveBeenCalled())

    theme.current = 'dark'
    rerender(<BaseMap />)

    await waitFor(() => expect(dark.addTo).toHaveBeenCalled())
    expect(light.remove).toHaveBeenCalled()
    expect(createVectorLayer).toHaveBeenLastCalledWith('dark')
  })

  it('falls back to OpenStreetMap tiles when the vector map cannot start', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const layer = makeLayer()
    layer.addTo.mockImplementation(() => {
      throw new Error('WebGL unavailable')
    })
    createVectorLayer.mockResolvedValue(layer)
    render(<BaseMap />)
    expect(await screen.findByTestId('raster')).toHaveTextContent('tile.openstreetmap.org')
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })
})
