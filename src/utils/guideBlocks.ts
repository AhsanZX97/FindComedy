import type { ComedyNight } from '../types/comedyNight'
import type { GuideArticle, GuideVenueEntry } from '../types/guide'

/** Every night a guide features, whether from the fixed layout or placed in the body. */
export function guideNightEntries({ venues, blocks = [] }: GuideArticle): GuideVenueEntry[] {
  return [...venues, ...blocks.flatMap((block) => (block.type === 'night' ? [block] : []))]
}

/** The picture that stands for a guide on cards and social shares. */
export function guideLeadImage(guide: GuideArticle, nights: ComedyNight[]): string | undefined {
  if (guide.coverImage) return guide.coverImage.url
  const [first] = guideNightEntries(guide)
  const night = first && nights.find((n) => n.id === first.nightId)
  const nightImage = night ? (night.images?.[0] ?? first.image?.url) : undefined
  if (nightImage) return nightImage
  return guide.blocks?.flatMap((block) => (block.type === 'image' ? [block.url] : []))[0]
}
