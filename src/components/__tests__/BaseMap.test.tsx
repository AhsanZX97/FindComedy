import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import BaseMap from '../BaseMap'

const theme = vi.hoisted(() => ({ current: 'light' }))
const createVectorLayer = vi.hoisted(() => vi.fn())
const map = vi.hoisted(() => ({
  size: { x: 800, y: 600 },
  resize: new Set<() => void>(),
  getSize: () => map.size,
  on: (_: string, fn: () => void) => map.resize.add(fn),
  off: (_: string, fn: () => void) => map.resize.delete(fn),
}))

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
    map.size = { x: 800, y: 600 }
    map.resize.clear()
    createVectorLayer.mockReset()
  })

  it('adds the light basemap in light mode', async () => {
    const layer = makeLayer()
    createVectorLayer.mockResolvedValue(layer)
    render(<BaseMap />)
    await waitFor(() => expect(layer.addTo).toHaveBeenCalledWith(map))
    expect(createVectorLayer).toHaveBeenCalledWith('light')
  })

  it('waits for a hidden map to get a size before loading the basemap', async () => {
    const layer = makeLayer()
    createVectorLayer.mockResolvedValue(layer)
    map.size = { x: 0, y: 0 }
    render(<BaseMap />)
    expect(createVectorLayer).not.toHaveBeenCalled()

    map.size = { x: 375, y: 700 }
    act(() => map.resize.forEach((fn) => fn()))

    await waitFor(() => expect(layer.addTo).toHaveBeenCalledWith(map))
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
