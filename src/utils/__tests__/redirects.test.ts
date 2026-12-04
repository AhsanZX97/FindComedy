import { describe, it, expect } from 'vitest'
import vercel from '../../../vercel.json'

/** Matches a path the way Vercel's `:name(pattern)` sources do. */
function destinationFor(path: string): string | undefined {
  for (const { source, destination } of vercel.redirects) {
    const pattern = source.replace(/:(\w+)\(([^)]+)\)/g, '(?<$1>$2)')
    const match = new RegExp(`^${pattern}$`).exec(path)
    if (match) return destination.replace(/:(\w+)/g, (_, name: string) => match.groups?.[name] ?? '')
  }
  return undefined
}

describe('old /guides addresses', () => {
  it('permanently redirects to /articles', () => {
    expect(vercel.redirects.every((redirect) => redirect.permanent)).toBe(true)
    expect(destinationFor('/guides')).toBe('/articles')
    expect(destinationFor('/guides/free-comedy-open-mics-lambeth')).toBe('/articles/free-comedy-open-mics-lambeth')
  })

  it('leaves the photos stored under /guides alone', () => {
    expect(destinationFor('/guides/low-stakes-lambeth.jpg')).toBeUndefined()
  })
})
