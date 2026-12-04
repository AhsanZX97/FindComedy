import { describe, it, expect } from 'vitest'
import {
  cleanGuide,
  emptyGuide,
  guideToRow,
  guideWarnings,
  mergeGuides,
  rowToGuide,
  splitParagraphs,
  validateGuide,
} from '../guideDraft'
import type { GuideArticle } from '../../types/guide'

function guide(overrides: Partial<GuideArticle> = {}): GuideArticle {
  return {
    ...emptyGuide(),
    slug: 'free-comedy-brent',
    title: 'Free Comedy in Brent',
    hook: 'Two free nights.',
    intro: 'Comedy costs nothing here.',
    publishedDate: '2026-12-04',
    venues: [{ nightId: 'a', editorialNote: 'Good room.' }],
    ...overrides,
  }
}

describe('validateGuide', () => {
  it('accepts a complete guide for publishing', () => {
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

  it('requires hook, intro and date to publish', () => {
    expect(validateGuide(guide({ hook: ' ', intro: '', publishedDate: '' }), 'published', [])).toHaveLength(3)
  })

  it('requires at least one night or section to publish', () => {
    expect(validateGuide(guide({ venues: [] }), 'published', [])).toHaveLength(1)
    const prose = guide({ venues: [], sections: [{ heading: 'Tips', body: 'Arrive early.' }] })
    expect(validateGuide(prose, 'published', [])).toEqual([])
  })

  it('requires a note on each night and rejects the same night twice', () => {
    const venues = [{ nightId: 'a', editorialNote: '' }, { nightId: 'a', editorialNote: 'x' }]
    expect(validateGuide(guide({ venues }), 'published', [])).toHaveLength(2)
  })

  it('requires a credit and https credit link for a photo', () => {
    const venues = [
      { nightId: 'a', editorialNote: 'x', image: { url: '/p.jpg', credit: '', creditUrl: 'instagram.com/x' } },
    ]
    expect(validateGuide(guide({ venues }), 'published', [])).toHaveLength(2)
  })
})

describe('guideWarnings', () => {
  it('flags em dashes and nights without a price', () => {
    expect(guideWarnings(guide({ intro: 'Free — really.' }))).toHaveLength(2)
  })

  it('is silent when copy is clean and priced', () => {
    const venues = [{ nightId: 'a', editorialNote: 'Good room.', priceNote: 'Free' }]
    expect(guideWarnings(guide({ venues }))).toEqual([])
  })
})

describe('cleanGuide', () => {
  it('trims text and drops empty optional fields and sections', () => {
    const cleaned = cleanGuide(
      guide({
        title: '  Padded  ',
        closingNote: '  ',
        sections: [{ heading: '', body: '  ' }],
        venues: [{ nightId: 'a', editorialNote: ' x ', priceNote: '', image: { url: '', credit: '', creditUrl: '' } }],
      }),
    )
    expect(cleaned.title).toBe('Padded')
    expect(cleaned.closingNote).toBeUndefined()
    expect(cleaned.sections).toEqual([])
    expect(cleaned.venues[0]).toEqual({ nightId: 'a', editorialNote: 'x' })
  })
})

describe('row mapping', () => {
  it('round-trips a guide through its database row', () => {
    const article = guide({ metaTitle: 'T', metaDescription: 'D', areaSlug: 'brent', city: 'Brent', sections: [] })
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

describe('splitParagraphs', () => {
  it('splits on blank lines', () => {
    expect(splitParagraphs('One.\n\n  Two.\n\n\n')).toEqual(['One.', 'Two.'])
  })
})
