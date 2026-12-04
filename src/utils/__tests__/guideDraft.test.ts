import { describe, it, expect } from 'vitest'
import {
  cleanGuide,
  emptyGuide,
  guideToRow,
  guideWarnings,
  mergeGuides,
  rowToGuide,
  validateGuide,
} from '../guideDraft'
import type { GuideArticle } from '../../types/guide'

function guide(overrides: Partial<GuideArticle> = {}): GuideArticle {
  return {
    ...emptyGuide(),
    slug: 'free-comedy-brent',
    title: 'Free Comedy in Brent',
    hook: 'Two free nights.',
    publishedDate: '2026-12-04',
    blocks: [{ type: 'text', body: 'Comedy costs nothing here.' }],
    ...overrides,
  }
}

describe('validateGuide', () => {
  const night = (nightId: string, editorialNote = '') => ({ type: 'night' as const, nightId, editorialNote })

  it('accepts an ordinary text-only article', () => {
    expect(validateGuide(guide(), 'published', [])).toEqual([])
  })

  it('only requires a title and slug for a draft', () => {
    const draft = { ...emptyGuide(), title: 'Idea', slug: 'idea' }
    expect(validateGuide(draft, 'draft', [])).toEqual([])
    expect(validateGuide(emptyGuide(), 'draft', [])).toHaveLength(2)
  })

  it('rejects a slug that is taken or not URL-safe', () => {
    expect(validateGuide(guide(), 'draft', ['free-comedy-brent'])).toHaveLength(1)
    expect(validateGuide(guide({ slug: 'Free Comedy!' }), 'draft', [])).toHaveLength(1)
  })

  it('requires an excerpt and date to publish', () => {
    expect(validateGuide(guide({ hook: ' ', publishedDate: '' }), 'published', [])).toHaveLength(2)
  })

  it('requires some content to publish', () => {
    expect(validateGuide(guide({ blocks: [{ type: 'text', body: ' ' }] }), 'published', [])).toHaveLength(1)
    expect(validateGuide(guide({ blocks: [night('a')] }), 'published', [])).toEqual([])
  })

  it('rejects the same night twice', () => {
    expect(validateGuide(guide({ blocks: [night('a'), night('a')] }), 'published', [])).toHaveLength(1)
  })

  it('requires a credit and https credit link for a night photo', () => {
    const photo = { url: '/p.jpg', credit: '', creditUrl: 'instagram.com/x' }
    expect(validateGuide(guide({ blocks: [{ ...night('a'), image: photo }] }), 'published', [])).toHaveLength(2)
  })

  it('treats cover and article image credits as optional but checks the link', () => {
    const bare = { url: '/p.jpg' }
    expect(validateGuide(guide({ coverImage: bare, blocks: [{ type: 'image', ...bare }] }), 'published', [])).toEqual([])
    const linked = { url: '/p.jpg', creditUrl: 'instagram.com/x' }
    expect(validateGuide(guide({ coverImage: linked }), 'published', [])).toHaveLength(1)
  })
})

describe('guideWarnings', () => {
  it('flags em dashes, unpriced nights and images without a description', () => {
    const blocks = [
      { type: 'night' as const, nightId: 'a', editorialNote: 'x' },
      { type: 'image' as const, url: '/p.jpg' },
    ]
    expect(guideWarnings(guide({ title: 'Free — really', blocks }))).toHaveLength(3)
  })

  it('is silent for a clean text article', () => {
    expect(guideWarnings(guide())).toEqual([])
  })
})

describe('cleanGuide', () => {
  it('trims text and drops empty blocks and optional fields', () => {
    const cleaned = cleanGuide(
      guide({
        title: '  Padded  ',
        coverImage: { url: '', alt: 'x' },
        blocks: [
          { type: 'text', body: '  ' },
          { type: 'image', url: '' },
          { type: 'image', url: '/p.jpg', alt: ' ', caption: ' Hi ' },
          { type: 'night', nightId: 'a', editorialNote: ' x ', priceNote: '', image: { url: '', credit: '', creditUrl: '' } },
        ],
      }),
    )
    expect(cleaned.title).toBe('Padded')
    expect(cleaned.coverImage).toBeUndefined()
    expect(cleaned.blocks).toStrictEqual([
      { type: 'image', url: '/p.jpg', caption: 'Hi' },
      { type: 'night', nightId: 'a', editorialNote: 'x' },
    ])
  })
})

describe('row mapping', () => {
  it('round-trips a guide through its database row', () => {
    const article = guide({ metaTitle: 'T', metaDescription: 'D', areaSlug: 'brent', city: 'Brent' })
    const row = guideToRow(article, 'published')
    expect(rowToGuide({ id: '1', ...row })).toEqual({ id: '1', status: 'published', article })
  })

  it('fills in meta tags from the title and hook when left blank', () => {
    const stored = rowToGuide({ id: '1', ...guideToRow(guide(), 'draft') })
    expect(stored.article.metaTitle).toBe('Free Comedy in Brent | FindComedy')
    expect(stored.article.metaDescription).toBe('Two free nights.')
  })

  it('tolerates a sparse row', () => {
    const stored = rowToGuide({ id: '1', slug: 's', status: 'draft', published_date: null, data: {} })
    expect(stored.article.venues).toEqual([])
    expect(stored.article.publishedDate).toBe('')
  })
})

describe('mergeGuides', () => {
  it('sorts newest first and lets the bundled guide win a slug clash', () => {
    const bundled = [guide({ slug: 'a', publishedDate: '2026-01-01', title: 'Bundled' })]
    const stored = [guide({ slug: 'a', title: 'Clash' }), guide({ slug: 'b', publishedDate: '2026-02-01' })]
    expect(mergeGuides(bundled, stored).map((g) => [g.slug, g.title])).toEqual([
      ['b', 'Free Comedy in Brent'],
      ['a', 'Bundled'],
    ])
  })
})
