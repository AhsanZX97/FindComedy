import { describe, it, expect } from 'vitest'
import { guideLeadImage, guideNightEntries } from '../guideBlocks'
import { emptyGuide } from '../guideDraft'
import seedNights from '../../data/nights'

const night = { ...seedNights[0], images: undefined }

describe('guideNightEntries', () => {
  it('returns fixed venues followed by night blocks', () => {
    const guide = {
      ...emptyGuide(),
      venues: [{ nightId: 'a', editorialNote: 'A' }],
      blocks: [
        { type: 'text' as const, body: 'x' },
        { type: 'night' as const, nightId: 'b', editorialNote: 'B' },
      ],
    }
    expect(guideNightEntries(guide).map((v) => v.nightId)).toEqual(['a', 'b'])
  })
})

describe('guideLeadImage', () => {
  const image = { type: 'image' as const, url: '/body.jpg' }

  it('prefers the cover image', () => {
    expect(guideLeadImage({ ...emptyGuide(), coverImage: { url: '/cover.jpg' }, blocks: [image] }, [])).toBe('/cover.jpg')
  })

  it('falls back to a night photo, then an in-article image', () => {
    const withNight = {
      ...emptyGuide(),
      blocks: [image, { type: 'night' as const, nightId: night.id, editorialNote: '' }],
    }
    expect(guideLeadImage(withNight, [{ ...night, images: ['/night.jpg'] }])).toBe('/night.jpg')
    expect(guideLeadImage(withNight, [night])).toBe('/body.jpg')
  })

  it('is undefined for a text-only post', () => {
    expect(guideLeadImage(emptyGuide(), [])).toBeUndefined()
  })
})
