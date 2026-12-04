import { describe, it, expect } from 'vitest'
import { moveItem, removeItem, replaceItem } from '../listEdits'

describe('listEdits', () => {
  it('replaces, removes and moves without mutating the input', () => {
    const list = ['a', 'b', 'c']
    expect(replaceItem(list, 1, 'x')).toEqual(['a', 'x', 'c'])
    expect(removeItem(list, 0)).toEqual(['b', 'c'])
    expect(moveItem(list, 2, 0)).toEqual(['c', 'a', 'b'])
    expect(list).toEqual(['a', 'b', 'c'])
  })

  it('ignores a move past either end', () => {
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b'])
    expect(moveItem(['a', 'b'], 1, 2)).toEqual(['a', 'b'])
  })
})
