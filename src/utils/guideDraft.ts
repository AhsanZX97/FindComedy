import type { GuideArticle, GuideBlock, GuideImage, GuideStatus, GuideVenueEntry, StoredGuide } from '../types/guide'
import { guideNightEntries } from './guideBlocks'

export interface GuideRow {
  id: string
  slug: string
  status: GuideStatus
  published_date: string | null
  data: Partial<Omit<GuideArticle, 'slug' | 'publishedDate'>>
}

export function emptyGuide(): GuideArticle {
  return {
    slug: '',
    city: '',
    title: '',
    hook: '',
    metaTitle: '',
    metaDescription: '',
    publishedDate: '',
    intro: '',
    venues: [],
    blocks: [],
  }
}

const optional = (value: string | undefined): string | undefined => value?.trim() || undefined

function cleanVenue({ nightId, editorialNote, priceNote, caveat, image }: GuideVenueEntry): GuideVenueEntry {
  const venue: GuideVenueEntry = { nightId, editorialNote: editorialNote.trim() }
  if (optional(priceNote)) venue.priceNote = optional(priceNote)
  if (optional(caveat)) venue.caveat = optional(caveat)
  if (image?.url) {
    venue.image = { url: image.url, credit: image.credit.trim(), creditUrl: image.creditUrl.trim() }
  }
  return venue
}

function cleanImage({ url, alt, credit, creditUrl }: GuideImage): GuideImage {
  const image: GuideImage = { url }
  if (optional(alt)) image.alt = optional(alt)
  if (optional(credit)) image.credit = optional(credit)
  if (optional(creditUrl)) image.creditUrl = optional(creditUrl)
  return image
}

/** A block with nothing in it is dropped rather than published. */
function cleanBlock(block: GuideBlock): GuideBlock[] {
  switch (block.type) {
    case 'text': {
      const body = block.body.trim()
      return body ? [{ type: 'text', body }] : []
    }
    case 'image': {
      if (!block.url) return []
      const caption = optional(block.caption)
      return [{ type: 'image', ...cleanImage(block), ...(caption && { caption }) }]
    }
    case 'night':
      return [{ type: 'night', ...cleanVenue(block) }]
  }
}

export function cleanGuide(guide: GuideArticle): GuideArticle {
  return {
    ...guide,
    slug: guide.slug.trim(),
    title: guide.title.trim(),
    hook: guide.hook.trim(),
    metaTitle: guide.metaTitle.trim(),
    metaDescription: guide.metaDescription.trim(),
    intro: guide.intro.trim(),
    closingNote: optional(guide.closingNote),
    coverImage: guide.coverImage?.url ? cleanImage(guide.coverImage) : undefined,
    venues: guide.venues.map(cleanVenue),
    blocks: (guide.blocks ?? []).flatMap(cleanBlock),
  }
}

const isHttps = (url: string): boolean => url.startsWith('https://')

/** Blocking problems. A draft only needs to be findable; publishing needs the full set. */
export function validateGuide(input: GuideArticle, status: GuideStatus, takenSlugs: string[]): string[] {
  const guide = cleanGuide(input)
  const errors: string[] = []
  if (!guide.title) errors.push('Add a title.')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(guide.slug)) {
    errors.push('The URL slug needs lowercase letters, numbers and single hyphens.')
  } else if (takenSlugs.includes(guide.slug)) {
    errors.push('Another article already uses this URL slug.')
  }
  if (status === 'draft') return errors

  if (!guide.hook) errors.push('Add an excerpt.')
  if (!guide.publishedDate) errors.push('Pick a publish date.')
  const nights = guideNightEntries(guide)
  if (!guide.intro && !guide.blocks?.length && nights.length === 0) errors.push('Write something in the body.')
  if (new Set(nights.map((v) => v.nightId)).size !== nights.length) {
    errors.push('The same night is listed twice.')
  }
  nights.forEach((venue, i) => {
    if (!venue.image) return
    // Night photos are borrowed from the night's own pages, so they must be credited.
    if (!venue.image.credit) errors.push(`Night ${i + 1}: credit the photo.`)
    if (!isHttps(venue.image.creditUrl)) errors.push(`Night ${i + 1}: the credit link must start with https://.`)
  })
  const images = [guide.coverImage, ...(guide.blocks ?? []).filter((b) => b.type === 'image')]
  if (images.some((image) => image?.creditUrl && !isHttps(image.creditUrl))) {
    errors.push('Image credit links must start with https://.')
  }
  return errors
}

/** Non-blocking nudges that keep posts consistent with the existing ones. */
export function guideWarnings(guide: GuideArticle): string[] {
  const warnings: string[] = []
  if (JSON.stringify(guide).includes('—')) warnings.push('The copy contains an em dash.')
  guideNightEntries(guide).forEach((venue, i) => {
    if (!venue.priceNote?.trim()) warnings.push(`Night ${i + 1} has no price note.`)
  })
  const images = [guide.coverImage, ...(guide.blocks ?? []).filter((b) => b.type === 'image')]
  if (images.some((image) => image?.url && !image.alt?.trim())) {
    warnings.push('An image has no description for screen readers.')
  }
  return warnings
}

export function guideToRow(input: GuideArticle, status: GuideStatus): Omit<GuideRow, 'id'> {
  const { slug, publishedDate, ...data } = cleanGuide(input)
  return { slug, status, published_date: publishedDate || null, data }
}

export function rowToGuide({ id, slug, status, published_date, data }: GuideRow): StoredGuide {
  const merged = { ...emptyGuide(), ...data, slug, publishedDate: published_date ?? '' }
  return {
    id,
    status,
    article: {
      ...merged,
      metaTitle: merged.metaTitle || `${merged.title} | FindComedy`,
      metaDescription: merged.metaDescription || merged.hook,
    },
  }
}

/** Newest first. A bundled guide wins a slug clash, so a database row can't shadow one. */
export function mergeGuides(bundled: GuideArticle[], stored: GuideArticle[]): GuideArticle[] {
  const taken = new Set(bundled.map((g) => g.slug))
  return [...bundled, ...stored.filter((g) => !taken.has(g.slug))].sort((a, b) =>
    b.publishedDate.localeCompare(a.publishedDate),
  )
}
