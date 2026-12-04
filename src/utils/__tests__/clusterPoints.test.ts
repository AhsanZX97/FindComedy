import { describe, it, expect } from 'vitest'
import { clusterPoints } from '../clusterPoints'

const at = (x: number, y: number) => ({ x, y })
const identity = (p: { x: number; y: number }) => p

describe('clusterPoints', () => {
  it('returns no clusters for no items', () => {
    expect(clusterPoints([], identity, 30)).toEqual([])
  })

  it('groups items closer than the radius', () => {
    const [a, b, c] = [at(0, 0), at(10, 10), at(100, 100)]
    expect(clusterPoints([a, b, c], identity, 30)).toEqual([[a, b], [c]])
  })

  it('keeps items exactly one radius apart separate', () => {
    expect(clusterPoints([at(0, 0), at(30, 0)], identity, 30)).toHaveLength(2)
  })

  it('does not chain a cluster beyond the radius of its first item', () => {
    const [a, b, c] = [at(0, 0), at(20, 0), at(40, 0)]
    expect(clusterPoints([a, b, c], identity, 30)).toEqual([[a, b], [c]])
  })

  it('never merges an item marked as standalone', () => {
    const [a, b, c] = [at(0, 0), at(1, 1), at(2, 2)]
    expect(clusterPoints([a, b, c], identity, 30, (p) => p === a)).toEqual([[a], [b, c]])
  })
})
