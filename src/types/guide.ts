export interface GuideVenueEntry {
  /** ComedyNight.id — the guide entry is resolved from FindComedy's own listing, not editorial facts. */
  nightId: string
  /** Why this night made the list — the guide's added editorial value on top of the raw listing. */
  editorialNote: string
  /** Researched separately from FindComedy's own data, since ComedyNight has no price field. */
  priceNote?: string
  /** Set when a fact about the listing couldn't be fully verified against the venue itself. */
  caveat?: string
  /** A show photo/poster sourced from the night's own social page — self-hosted, not hotlinked. */
  image?: {
    url: string
    credit: string
    creditUrl: string
  }
}

/** A cover or in-article picture uploaded from the editor. */
export interface GuideImage {
  url: string
  alt?: string
  credit?: string
  creditUrl?: string
}

/** The body of an article, in reading order. Listed nights are optional and sit anywhere. */
export type GuideBlock =
  /** Prose with light formatting; see utils/richText. */
  | { type: 'text'; body: string }
  | ({ type: 'image'; caption?: string } & GuideImage)
  | ({ type: 'night' } & GuideVenueEntry)

export interface GuideArticle {
  slug: string
  /** Empty for a guide that isn't about one borough. */
  city: string
  /** Slug of the matching /comedy/:areaSlug borough page, for a link back to live listings. */
  areaSlug?: string
  title: string
  /** Short one-line teaser shown on the guides index card. */
  hook: string
  metaTitle: string
  metaDescription: string
  publishedDate: string
  coverImage?: GuideImage
  /** Fixed-layout guides bundled in the code use intro, venues and closingNote. */
  intro: string
  venues: GuideVenueEntry[]
  closingNote?: string
  /** Posts written in the editor use blocks. */
  blocks?: GuideBlock[]
}

export type GuideStatus = 'draft' | 'published'

/** A guide created in the admin editor (as opposed to one bundled in src/data/guides.ts). */
export interface StoredGuide {
  id: string
  status: GuideStatus
  article: GuideArticle
}
