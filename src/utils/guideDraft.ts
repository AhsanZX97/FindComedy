import type { GuideArticle, GuideStatus, GuideVenueEntry, StoredGuide } from '../types/guide'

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
    sections: [],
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
    venues: guide.venues.map(cleanVenue),
    sections: (guide.sections ?? [])
      .map((s) => ({ heading: s.heading.trim(), body: s.body.trim() }))
      .filter((s) => s.heading || s.body),
  }
}

/** Blocking problems. A draft only needs to be findable; publishing needs the full set. */
export function validateGuide(input: GuideArticle, status: GuideStatus, takenSlugs: string[]): string[] {
  const guide = cleanGuide(input)
  const errors: string[] = []
  if (!guide.title) errors.push('Add a title.')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(guide.slug)) {
    errors.push('The URL slug needs lowercase letters, numbers and single hyphens.')
  } else if (takenSlugs.includes(guide.slug)) {
    errors.push('Another guide already uses this URL slug.')
  }
  if (status === 'draft') return errors

  if (!guide.hook) errors.push('Add a hook.')
  if (!guide.intro) errors.push('Add an intro.')
  if (!guide.publishedDate) errors.push('Pick a publish date.')
  if (guide.venues.length === 0 && guide.sections?.length === 0) {
    errors.push('Add at least one night or section.')
  }
  if (new Set(guide.venues.map((v) => v.nightId)).size !== guide.venues.length) {
    errors.push('The same night is listed twice.')
  }
  guide.venues.forEach((venue, i) => {
    const label = `Night ${i + 1}`
    if (!venue.editorialNote) errors.push(`${label}: add an editorial note.`)
    if (!venue.image) return
    if (!venue.image.credit) errors.push(`${label}: credit the photo.`)
    if (!venue.image.creditUrl.startsWith('https://')) errors.push(`${label}: the credit link must start with https://.`)
  })
  return errors
}

/** Non-blocking nudges that keep new posts consistent with the existing ones. */
export function guideWarnings(guide: GuideArticle): string[] {
  const warnings: string[] = []
  if (JSON.stringify(guide).includes('—')) warnings.push('The copy contains an em dash.')
  guide.venues.forEach((venue, i) => {
    if (!venue.priceNote?.trim()) warnings.push(`Night ${i + 1} has no price note.`)
  })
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

export function splitParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}
