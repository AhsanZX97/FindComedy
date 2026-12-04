import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import FitBounds from '../FitBounds'
import type { ComedyNight } from '../../../types/comedyNight'

const map = vi.hoisted(() => ({
  size: { x: 800, y: 600 },
  resize: new Set<() => void>(),
  getSize: () => map.size,
  fitBounds: vi.fn(),
  setView: vi.fn(),
  on: (_: string, fn: () => void) => map.resize.add(fn),
  off: (_: string, fn: () => void) => map.resize.delete(fn),
}))

// Boundary: Leaflet needs a real layout, which jsdom does not have.
vi.mock('react-leaflet', () => ({ useMap: () => map }))

const night = (id: string, lat: number, lng: number) =>
  ({ id, venue: { location: { lat, lng } } }) as ComedyNight

const nights = [night('a', 51.5, -0.2), night('b', 51.6, 0.1)]

function resizeTo(x: number, y: number) {
  map.size = { x, y }
  map.resize.forEach((fn) => fn())
}

describe('FitBounds', () => {
  beforeEach(() => {
    map.size = { x: 800, y: 600 }
    map.resize.clear()
    map.fitBounds.mockClear()
    map.setView.mockClear()
  })

  it('opens on central London when nothing is filtered out', () => {
    render(<FitBounds nights={nights} isFiltered={false} />)
    expect(map.setView).toHaveBeenCalledWith([51.515, -0.11], 12, expect.anything())
    expect(map.fitBounds).not.toHaveBeenCalled()
  })

  it('opens one zoom level further out on a narrow screen', () => {
    map.size = { x: 375, y: 700 }
    render(<FitBounds nights={nights} isFiltered={false} />)
    expect(map.setView).toHaveBeenCalledWith([51.515, -0.11], 11, expect.anything())
  })

  it('returns to central London when filters are cleared', () => {
    const { rerender } = render(<FitBounds nights={[nights[0]]} isFiltered />)
    rerender(<FitBounds nights={nights} isFiltered={false} />)
    expect(map.setView).toHaveBeenCalledTimes(1)
  })

  it('fits the map around filtered nights', () => {
    render(<FitBounds nights={nights} isFiltered />)
    expect(map.fitBounds).toHaveBeenCalledWith([[51.5, -0.2], [51.6, 0.1]], expect.anything())
  })

  it('waits until a hidden map has a size before fitting', () => {
    map.size = { x: 0, y: 0 }
    render(<FitBounds nights={nights} isFiltered />)
    expect(map.fitBounds).not.toHaveBeenCalled()

    resizeTo(375, 700)
    expect(map.fitBounds).toHaveBeenCalledTimes(1)
  })

  it('keeps the visitor’s view when the same nights are resized or re-rendered', () => {
    const { rerender } = render(<FitBounds nights={nights} isFiltered />)
    resizeTo(375, 700)
    rerender(<FitBounds nights={[...nights]} isFiltered />)
    expect(map.fitBounds).toHaveBeenCalledTimes(1)
  })

  it('fits again when the set of nights changes', () => {
    const { rerender } = render(<FitBounds nights={nights} isFiltered />)
    rerender(<FitBounds nights={[nights[0]]} isFiltered />)
    expect(map.fitBounds).toHaveBeenCalledTimes(2)
  })
})
